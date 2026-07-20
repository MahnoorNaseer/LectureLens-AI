import express from "express";
import path from "path";
import fs from "fs";
import multer from "multer";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Initialize GoogleGenAI with required aistudio-build User-Agent
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Create uploads directory if it doesn't exist
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500 MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = [".mp3", ".wav", ".m4a", ".mp4", ".webm"];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (
      file.mimetype.startsWith("audio/") ||
      file.mimetype.startsWith("video/") ||
      allowedExtensions.includes(ext)
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only audio and video files (.mp3, .wav, .m4a, .mp4, .webm) are allowed"));
    }
  }
});

// API Routes
app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "LectureLens API running",
    provider: "Google Gemini 3.5"
  });
});

// Configuration from environment variables with safe defaults
// Supported models in Google AI Studio include:
// - "gemini-3.5-flash" (Default: Recommended for fast generation, audio/video analysis)
// - "gemini-1.5-flash" (Supported fallback for legacy/standard accounts)
// - "gemini-2.5-flash" (Next-generation high performance model)
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const POLLING_INTERVAL_MS = parseInt(process.env.POLLING_INTERVAL_MS || "5000", 10);
const POLLING_TIMEOUT_MS = parseInt(process.env.POLLING_TIMEOUT_MS || "300000", 10);

/**
 * Extracts any explicit RetryInfo duration (e.g. from 429 response) returned by Google APIs.
 * Returns the delay in milliseconds, or null if not found.
 */
function getRetryInfoDelay(error: any): number | null {
  if (!error) return null;
  const details = error.details || error.response?.data?.error?.details;
  if (Array.isArray(details)) {
    const retryInfo = details.find(
      (d: any) => d && (d["@type"] === "type.googleapis.com/google.rpc.RetryInfo" || d.type === "RetryInfo")
    );
    if (retryInfo && retryInfo.retryDelay) {
      const match = String(retryInfo.retryDelay).match(/^([\d.]+)\s*s$/i);
      if (match) {
        const seconds = parseFloat(match[1]);
        if (!isNaN(seconds)) {
          return seconds * 1000;
        }
      }
    }
  }
  return null;
}

/**
 * Executes any asynchronous function returning a Promise with production-grade exponential backoff.
 * Automatically retries for 500, 503, network timeouts, and temporary failures.
 * Does not retry for 400, 401, 403, 404, or 429 (unless RetryInfo delay is present).
 */
async function executeWithRetry<T>(
  operationName: string,
  fn: () => Promise<T>,
  metrics: { retryCount: number }
): Promise<T> {
  const BACKOFF_DELAYS = [2000, 5000, 10000, 20000, 30000];
  const maxRetries = BACKOFF_DELAYS.length;
  let attempt = 0;

  while (true) {
    try {
      const result = await fn();
      return result;
    } catch (error: any) {
      attempt++;
      
      const status = error.status || error.statusCode || error.status_code || error.response?.status || error.response?.statusCode;
      const errorCode = error.code;
      const errorMessage = error.message || "";
      
      console.warn(`⚠️ [RETRY-ENGINE] Error encountered in ${operationName} (Attempt ${attempt}/${maxRetries + 1}):`, {
        status,
        code: errorCode,
        message: errorMessage.substring(0, 200),
      });

      let shouldRetry = false;
      let delayMs = BACKOFF_DELAYS[attempt - 1] || 30000;

      // 1. Check for explicit RetryInfo delay
      const retryInfoDelay = getRetryInfoDelay(error);
      if (retryInfoDelay !== null) {
        shouldRetry = true;
        delayMs = retryInfoDelay;
        console.log(`[RETRY-ENGINE] Respecting explicit RetryInfo delay: ${delayMs}ms`);
      } else {
        const statusNum = typeof status === "number" ? status : parseInt(String(status), 10);
        
        if (statusNum === 429) {
          // Do not retry 429 unless we got a RetryInfo above
          shouldRetry = false;
          console.log(`[RETRY-ENGINE] Non-retryable HTTP 429 Quota Exceeded (No RetryInfo delay).`);
        } else if ([400, 401, 403, 404].includes(statusNum)) {
          // Do not retry typical 4xx client errors
          shouldRetry = false;
          console.log(`[RETRY-ENGINE] Non-retryable HTTP ${statusNum} client error.`);
        } else if (
          statusNum === 500 ||
          statusNum === 503 ||
          statusNum === 502 ||
          statusNum === 504 ||
          errorCode === "ETIMEDOUT" ||
          errorCode === "ECONNRESET" ||
          errorCode === "ENOTFOUND" ||
          errorCode === "ECONNREFUSED" ||
          errorMessage.toLowerCase().includes("timeout") ||
          errorMessage.toLowerCase().includes("network") ||
          errorMessage.toLowerCase().includes("fetch failed") ||
          !status
        ) {
          shouldRetry = true;
        } else {
          // Fallback to retry for generic errors
          shouldRetry = true;
        }
      }

      if (shouldRetry && attempt <= maxRetries) {
        metrics.retryCount++;
        console.warn(`🔄 [RETRY-ENGINE] Scheduling retry in ${delayMs}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      } else {
        console.error(`❌ [RETRY-ENGINE] Retries exhausted or non-retryable error for ${operationName}. Re-throwing original error.`);
        throw error;
      }
    }
  }
}

/**
 * Polls the Files API state until ACTIVE, FAILED, or timeout.
 * Integrates directly with retry engine for reliable status requests.
 */
async function pollFileUntilActive(
  requestAi: GoogleGenAI,
  fileName: string,
  metrics: { retryCount: number }
): Promise<any> {
  const startTime = Date.now();
  console.log(`⏳ File processing watch: Polling interval: ${POLLING_INTERVAL_MS}ms, Max timeout: ${POLLING_TIMEOUT_MS}ms`);

  while (true) {
    const elapsed = Date.now() - startTime;
    if (elapsed > POLLING_TIMEOUT_MS) {
      throw new Error(`The video/audio processing on Google Files API timed out after ${(POLLING_TIMEOUT_MS / 1000).toFixed(0)} seconds.`);
    }

    const fileState = await executeWithRetry("FilesAPI.get", () => 
      requestAi.files.get({ name: fileName }),
      metrics
    );

    console.log(`⏳ File processing status: ${fileState.state} (Elapsed: ${(elapsed / 1000).toFixed(1)}s)`);

    if (fileState.state === "ACTIVE") {
      console.log(`✅ File is ready for analysis. Completed processing in ${(elapsed / 1000).toFixed(1)}s.`);
      return fileState;
    }

    if (fileState.state === "FAILED") {
      throw new Error("Gemini Files API failed to process the media file. The file may be corrupt or of an unsupported codec/extension.");
    }

    await new Promise((resolve) => setTimeout(resolve, POLLING_INTERVAL_MS));
  }
}

/**
 * Validates the generated JSON structure against required properties, healing missing arrays/strings
 * and sanitizing Q&As, flashcards, quizzes, and key takeaways to ensure zero client-side crashes.
 */
function validateAndCleanStudyPack(parsed: any): any {
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Parsed study pack is not a valid JSON object.");
  }

  return {
    transcript: typeof parsed.transcript === "string" ? parsed.transcript : "Verbatim transcript was not generated by Gemini.",
    summary: typeof parsed.summary === "string" ? parsed.summary : "Summary is unavailable for this lecture.",
    topics: Array.isArray(parsed.topics) ? parsed.topics.map(String) : [],
    qa: Array.isArray(parsed.qa) ? parsed.qa.map((item: any) => ({
      q: typeof item?.q === "string" ? item.q : (typeof item?.question === "string" ? item.question : "Study Question"),
      a: typeof item?.a === "string" ? item.a : (typeof item?.answer === "string" ? item.answer : "Detail explanation unavailable.")
    })) : [],
    flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards.map((item: any) => ({
      front: typeof item?.front === "string" ? item.front : "Key Term",
      back: typeof item?.back === "string" ? item.back : "Explanation"
    })) : [],
    quiz: Array.isArray(parsed.quiz) ? parsed.quiz.map((item: any) => {
      const options = Array.isArray(item?.options) ? item.options.map(String) : ["Option A", "Option B", "Option C", "Option D"];
      let correctIndex = typeof item?.correctIndex === "number" ? item.correctIndex : 0;
      if (correctIndex < 0 || correctIndex >= options.length) correctIndex = 0;
      return {
        question: typeof item?.question === "string" ? item.question : "Quiz Question",
        options,
        correctIndex,
        explanation: typeof item?.explanation === "string" ? item.explanation : "Correct answer confirmation."
      };
    }) : [],
    keyTakeaways: Array.isArray(parsed.keyTakeaways) ? parsed.keyTakeaways.map(String) : []
  };
}

/**
 * Dynamic error mapping utility for highly structured, client-friendly error outputs.
 */
function mapErrorToResponse(error: any): { status: number; message: string; details: string } {
  const errorMessage = error.message || String(error);
  const status = error.status || error.statusCode || error.response?.status || error.response?.statusCode || 500;
  
  let userMessage = "An unexpected error occurred while transcribing and summarizing your lecture.";
  const logDetail = errorMessage;

  if (
    errorMessage.includes("Quota exceeded") || 
    errorMessage.includes("quota") || 
    errorMessage.includes("limit") || 
    errorMessage.includes("exhausted") || 
    status === 429
  ) {
    userMessage = "The shared Gemini API free-tier quota has been temporarily reached. 🔑 To bypass this and analyze lectures instantly, please paste your own free Gemini API key in the 'API Key Config' settings in the sidebar!";
  } else if (
    errorMessage.includes("API key not valid") || 
    errorMessage.includes("key is invalid") || 
    errorMessage.includes("API_KEY_INVALID") || 
    status === 401
  ) {
    userMessage = "The provided Gemini API key is invalid. Please verify your key in the 'API Key Config' settings.";
  } else if (
    status === 503 || 
    errorMessage.toLowerCase().includes("busy") || 
    errorMessage.toLowerCase().includes("unavailable") || 
    errorMessage.toLowerCase().includes("service unavailable")
  ) {
    userMessage = "The Gemini AI service is currently busy or temporarily unavailable. Please retry in a few moments.";
  } else if (
    errorMessage.toLowerCase().includes("timeout") || 
    errorMessage.toLowerCase().includes("timed out")
  ) {
    userMessage = "The request timed out. Large lectures can take longer to process; please try again or convert video to a compressed audio file to speed up processing.";
  } else if (
    errorMessage.toLowerCase().includes("unsupported") || 
    errorMessage.toLowerCase().includes("only audio and video files") ||
    errorMessage.toLowerCase().includes("mime")
  ) {
    userMessage = "The uploaded file format or media type is not supported. Please convert your file to .mp3 or .mp4 and try again.";
  } else if (errorMessage.toLowerCase().includes("malformed json") || errorMessage.toLowerCase().includes("parse")) {
    userMessage = "Failed to parse the structured study material from Gemini. This is a rare AI response anomaly, please try re-running the lecture!";
  } else if (
    status === 404 ||
    errorMessage.toLowerCase().includes("model configuration error") ||
    errorMessage.toLowerCase().includes("not found") ||
    errorMessage.toLowerCase().includes("unsupported model")
  ) {
    userMessage = errorMessage.includes("Model configuration error") ? errorMessage : `Model configuration error: The requested Gemini model was not found (HTTP 404). Please ensure the model is supported or configure 'GEMINI_MODEL' in environment variables to 'gemini-3.5-flash'.`;
  } else if (errorMessage.toLowerCase().includes("failed to process")) {
    userMessage = "Gemini was unable to process this video/audio file. Please try converting it to a standard .mp3 format.";
  }

  return {
    status: typeof status === "number" && status >= 400 && status < 600 ? status : 500,
    message: userMessage,
    details: logDetail
  };
}

// Process Lecture Endpoint
app.post("/api/process-lecture", upload.single("audio"), async (req, res) => {
  // Ensure file is present
  if (!req.file) {
    return res.status(400).json({ error: "No audio or video file uploaded" });
  }

  const filePath = req.file.path;
  const mimeType = req.file.mimetype;
  let geminiFileRef: any = null;
  const totalRequestStart = Date.now();

  // Initialize metrics object for production monitoring
  const metrics = {
    retryCount: 0,
    fileSize: req.file.size,
    model: GEMINI_MODEL,
    geminiUploadDuration: 0,
    pollingDuration: 0,
    generationDuration: 0,
  };

  // Determine Gemini Client to use (custom key in header or default global key)
  let requestAi = ai;
  const customApiKey = req.headers["x-gemini-api-key"] || req.body.apiKey;
  if (customApiKey && typeof customApiKey === "string" && customApiKey.trim() !== "") {
    console.log("🔑 Using custom client-provided Gemini API key.");
    requestAi = new GoogleGenAI({
      apiKey: customApiKey.trim(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }

  try {
    console.log(`📁 Local file uploaded: ${req.file.originalname} (${(req.file.size / 1024 / 1024).toFixed(2)} MB)`);

    // 1. Upload to Gemini Files API (using retry wrapper)
    console.log("📤 Uploading lecture to Gemini Files API...");
    const uploadStart = Date.now();
    const uploadedFile = await executeWithRetry(
      "FilesAPI.upload",
      () => requestAi.files.upload({
        file: filePath,
        config: {
          mimeType: mimeType,
        }
      }),
      metrics
    );
    geminiFileRef = uploadedFile;
    metrics.geminiUploadDuration = Date.now() - uploadStart;
    console.log(`✅ Uploaded successfully to Gemini. URI: ${uploadedFile.uri}`);

    // 2. Poll the file status until it is ACTIVE (required for audio/video processing)
    console.log("⏳ Waiting for Gemini Files API to finish processing...");
    const pollingStart = Date.now();
    await pollFileUntilActive(requestAi, uploadedFile.name!, metrics);
    metrics.pollingDuration = Date.now() - pollingStart;

    // 3. Generate Complete Study Pack (Verbatim Transcript + Custom Study Guide)
    const uniqueModelsToTry = Array.from(new Set([GEMINI_MODEL, "gemini-3.5-flash", "gemini-1.5-flash", "gemini-2.5-flash"]));
    let studyResponse: any = null;
    const generationStart = Date.now();

    for (let i = 0; i < uniqueModelsToTry.length; i++) {
      const currentModel = uniqueModelsToTry[i];
      console.log(`🤖 Attempting to generate study guide with model: ${currentModel} (Attempt ${i + 1}/${uniqueModelsToTry.length})`);
      metrics.model = currentModel;

      try {
        studyResponse = await executeWithRetry(
          `Models.generateContent(${currentModel})`,
          () => requestAi.models.generateContent({
            model: currentModel,
            contents: [
              {
                fileData: {
                  fileUri: uploadedFile.uri!,
                  mimeType: uploadedFile.mimeType || mimeType,
                }
              },
              "You are an expert academic study assistant. Transcribe this lecture completely verbatim, and analyze it to generate high-quality study materials. Return the results in structured JSON format according to the requested schema. Provide a complete, detailed response."
            ],
            config: {
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  transcript: {
                    type: Type.STRING,
                    description: "Complete verbatim transcription of the lecture's audio. Do not summarize this field; preserve technical terms, correct names, and full sentences.",
                  },
                  summary: {
                    type: Type.STRING,
                    description: "A comprehensive 4-6 sentence summary of the lecture's core concepts, lessons, and major takeaways.",
                  },
                  topics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "5 to 8 major concepts, subjects, or keywords discussed in the lecture.",
                  },
                  qa: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        q: { type: Type.STRING, description: "A high-quality study question based on the lecture material." },
                        a: { type: Type.STRING, description: "A detailed, accurate answer explaining the concept." },
                      },
                      required: ["q", "a"],
                    },
                    description: "At least 5 helpful self-assessment Q&As for students.",
                  },
                  flashcards: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        front: { type: Type.STRING, description: "The core term, question, or formula (short)." },
                        back: { type: Type.STRING, description: "The concise definition, explanation, or answer." },
                      },
                      required: ["front", "back"],
                    },
                    description: "At least 6 high-quality flashcards for learning key terminology.",
                  },
                  quiz: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        question: { type: Type.STRING },
                        options: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING },
                          description: "Exactly 4 multiple-choice options.",
                        },
                        correctIndex: { type: Type.INTEGER, description: "The 0-indexed index of the correct answer." },
                        explanation: { type: Type.STRING, description: "A short explanation of why that option is correct." },
                      },
                      required: ["question", "options", "correctIndex", "explanation"],
                    },
                    description: "Exactly 5 multiple-choice questions for checking student retention.",
                  },
                  keyTakeaways: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3 to 5 key bullet-point takeaways from the lecture.",
                  }
                },
                required: ["transcript", "summary", "topics", "qa", "flashcards", "quiz", "keyTakeaways"],
              },
            }
          }),
          metrics
        );

        console.log(`✅ Generation succeeded with model: ${currentModel}`);
        break;
      } catch (err: any) {
        const status = err.status || err.statusCode || err.response?.status || err.response?.statusCode;
        const errMsg = err.message || "";
        const is404 = status === 404 || errMsg.includes("not found") || errMsg.includes("Model") || errMsg.includes("404");

        if (is404 && i < uniqueModelsToTry.length - 1) {
          console.warn(`⚠️ Model ${currentModel} was not found (HTTP 404). Trying next fallback model...`);
          continue;
        } else if (is404) {
          const errorMsg = `Model configuration error: The configured model '${GEMINI_MODEL}' and all fallback options are unavailable or not supported in this Google AI Studio project. Please specify a valid model name in the GEMINI_MODEL environment variable. Supported model names include: 'gemini-3.5-flash', 'gemini-1.5-flash', 'gemini-2.5-flash'.`;
          const customError = new Error(errorMsg);
          (customError as any).status = 404;
          (customError as any).details = errMsg;
          throw customError;
        } else {
          throw err;
        }
      }
    }

    metrics.generationDuration = Date.now() - generationStart;

    const resultText = studyResponse.text;
    if (!resultText) {
      throw new Error("Gemini returned an empty study guide response.");
    }

    // 4. Validate and Parse structured response safely
    let parsedResult: any;
    try {
      let jsonString = resultText.trim();
      // Safeguard: Strip any markdown blocks if the model wrapped output in backticks
      if (jsonString.startsWith("```json")) {
        jsonString = jsonString.substring(7);
      } else if (jsonString.startsWith("```")) {
        jsonString = jsonString.substring(3);
      }
      if (jsonString.endsWith("```")) {
        jsonString = jsonString.substring(0, jsonString.length - 3);
      }
      jsonString = jsonString.trim();
      parsedResult = JSON.parse(jsonString);
    } catch (parseErr: any) {
      console.error("❌ JSON parsing error on Gemini response:", parseErr);
      console.error("Raw response text was:", resultText);
      throw new Error(`The model response could not be parsed as valid JSON. Details: ${parseErr.message}`);
    }

    // Clean, sanitize, and validate required fields
    const validatedResult = validateAndCleanStudyPack(parsedResult);
    
    const totalDuration = Date.now() - totalRequestStart;
    console.log(`
📊 === LECTURE LENS PRODUCTION METRICS ===
  - Original File Name: ${req.file.originalname}
  - File Size: ${(metrics.fileSize / 1024 / 1024).toFixed(2)} MB
  - Gemini Model Used: ${metrics.model}
  - Gemini Upload Duration: ${metrics.geminiUploadDuration}ms
  - Files API Polling Duration: ${metrics.pollingDuration}ms
  - Content Generation Duration: ${metrics.generationDuration}ms
  - Total Server Processing Time: ${totalDuration}ms
  - Total Gemini API Retries: ${metrics.retryCount}
==========================================
    `);

    res.json({
      success: true,
      ...validatedResult
    });

  } catch (error: any) {
    const totalDuration = Date.now() - totalRequestStart;
    console.error(`❌ [ERROR] Lecture Lens processing failed after ${totalDuration}ms:`, error);
    
    const { status, message, details } = mapErrorToResponse(error);
    
    res.status(status).json({
      error: message,
      details: details
    });
  } finally {
    // 1. Cleanup local temporary uploaded file
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log("🧹 Cleaned up local temporary file.");
      }
    } catch (cleanupError) {
      console.error("⚠️ Failed to delete local temp file:", cleanupError);
    }

    // 2. Cleanup file from Gemini Files API to preserve cloud storage
    if (geminiFileRef) {
      try {
        console.log(`🧹 Deleting file ${geminiFileRef.name} from Gemini Files API...`);
        // Wrap delete API call in basic executeWithRetry to ensure preservation of storage limits
        await executeWithRetry(
          "FilesAPI.delete",
          () => requestAi.files.delete({ name: geminiFileRef.name }),
          { retryCount: 0 }
        );
        console.log("✅ Deleted successfully from Gemini Files API.");
      } catch (geminiCleanupError) {
        console.error("⚠️ Failed to delete file from Gemini Files API:", geminiCleanupError);
      }
    }
  }
});

// Error handling middleware to guarantee JSON responses for all requests
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("💥 Unhandled application error:", err);
  res.status(err.status || err.statusCode || 500).json({
    error: err.message || "An unexpected error occurred.",
    details: err.details || err.toString()
  });
});

// Vite Server Integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("⚡ Bootstrapping Vite dev middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("📦 Serving production static bundle...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 LectureLens server running on http://localhost:${PORT}`);
  });
}

startServer();
