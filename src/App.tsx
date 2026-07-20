import { useState, useEffect } from "react";
import { LectureData } from "./types";
import { SAMPLE_LECTURES } from "./data";
import Sidebar from "./components/Sidebar";
import UploadSection from "./components/UploadSection";
import StudyDashboard from "./components/StudyDashboard";
import { 
  Menu, 
  X, 
  Sparkles,
  BookOpen,
  HelpCircle,
  FileText
} from "lucide-react";

export default function App() {
  // Primary state
  const [lectures, setLectures] = useState<LectureData[]>([]);
  const [activeLectureId, setActiveLectureId] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(true);
  
  // Custom API key state (loaded from local storage on mount)
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem("lecturelens_api_key") || "";
  });

  const handleApiKeyChange = (key: string) => {
    setApiKey(key);
    if (key.trim()) {
      localStorage.setItem("lecturelens_api_key", key.trim());
    } else {
      localStorage.removeItem("lecturelens_api_key");
    }
  };
  
  // Mobile navigation drawer toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Processing indicators
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load lectures on mount
  useEffect(() => {
    const saved = localStorage.getItem("lecturelens_history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setLectures(parsed);
          setActiveLectureId(parsed[0].id);
          setShowUpload(false);
          return;
        }
      } catch (e) {
        console.error("Failed to parse saved lecture history:", e);
      }
    }
    
    // Default fallback to sample data
    setLectures(SAMPLE_LECTURES);
    setActiveLectureId("sample-1");
    setShowUpload(true);
  }, []);

  // Save to local storage when history updates
  const saveLectures = (updatedLectures: LectureData[]) => {
    setLectures(updatedLectures);
    localStorage.setItem("lecturelens_history", JSON.stringify(updatedLectures));
  };

  const handleSelectLecture = (id: string) => {
    setActiveLectureId(id);
    setShowUpload(false);
    setMobileMenuOpen(false);
    setError(null);
  };

  const handleDeleteLecture = (id: string) => {
    const updated = lectures.filter((l) => l.id !== id);
    saveLectures(updated);
    
    if (activeLectureId === id) {
      if (updated.length > 0) {
        setActiveLectureId(updated[0].id);
      } else {
        setActiveLectureId(null);
        setShowUpload(true);
      }
    }
  };

  const handleResetSamples = () => {
    saveLectures(SAMPLE_LECTURES);
    setActiveLectureId("sample-1");
    setShowUpload(false);
    setError(null);
  };

  const handleNewLectureClick = () => {
    setShowUpload(true);
    setMobileMenuOpen(false);
    setError(null);
  };

  // Upload processing pipeline
  const handleProcessFile = async (file: File) => {
    setIsProcessing(true);
    setError(null);
    setUploadProgress(0);
    setProcessingStep("Starting upload...");

    try {
      // Step-by-step progress tracking with XMLHttpRequest to show actual upload percentage
      const data = await new Promise<any>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        const formData = new FormData();
        formData.append("audio", file);

        xhr.upload.addEventListener("progress", (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(percent);
            if (percent < 100) {
              setProcessingStep(`Uploading lecture recording... ${percent}%`);
            } else {
              setProcessingStep("Upload complete! Gemini is processing and transcribing...");
            }
          }
        });

        xhr.addEventListener("load", () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const responseJson = JSON.parse(xhr.responseText);
              resolve(responseJson);
            } catch (e) {
              reject(new Error("Failed to parse server response as JSON."));
            }
          } else {
            let errorMessage = "Failed to process lecture recording.";
            try {
              const contentType = xhr.getResponseHeader("content-type");
              if (contentType && contentType.includes("application/json")) {
                const errData = JSON.parse(xhr.responseText);
                errorMessage = errData.error || errData.details || errorMessage;
              } else {
                const text = xhr.responseText;
                const strippedText = text.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
                errorMessage = strippedText.slice(0, 200) || text.slice(0, 150) || errorMessage;
              }
            } catch (e) {
              console.error("Error decoding server response:", e);
            }
            reject(new Error(errorMessage));
          }
        });

        xhr.addEventListener("error", () => {
          reject(new Error("Network upload failed. Please verify your connection or check if the file size exceeds the server limit."));
        });

        xhr.addEventListener("abort", () => {
          reject(new Error("Upload aborted."));
        });

        // 15 minutes timeout to ensure extremely large lectures can process without being cut off
        xhr.timeout = 900000;
        xhr.addEventListener("timeout", () => {
          reject(new Error("The processing request timed out. Long-running university lectures can take several minutes. Please try again with a compressed format like MP3/M4A."));
        });

        xhr.open("POST", "/api/process-lecture");
        if (apiKey.trim()) {
          xhr.setRequestHeader("x-gemini-api-key", apiKey.trim());
        }
        xhr.send(formData);
      });

      setUploadProgress(null);
      setProcessingStep("Generating study resources: transcription, summary, and questions...");

      const newLecture: LectureData = {
        id: "lecture-" + Date.now(),
        fileName: file.name,
        fileSize: (file.size / 1024 / 1024).toFixed(2) + " MB",
        timestamp: Date.now(),
        transcript: data.transcript,
        summary: data.summary,
        keyTakeaways: data.keyTakeaways || [],
        topics: data.topics || [],
        qa: data.qa || [],
        flashcards: data.flashcards || [],
        quiz: data.quiz || [],
      };

      const updatedHistory = [newLecture, ...lectures];
      saveLectures(updatedHistory);
      setActiveLectureId(newLecture.id);
      setShowUpload(false);
      console.log("Lecture analyzed successfully!");

    } catch (err: any) {
      console.error(err);
      let userFriendlyError = err.message || "An unexpected error occurred while transcribing and summarizing your lecture.";
      if (
        userFriendlyError.toLowerCase().includes("quota") || 
        userFriendlyError.toLowerCase().includes("limit") || 
        userFriendlyError.toLowerCase().includes("exhausted") ||
        userFriendlyError.includes("429")
      ) {
        userFriendlyError += " 🔑 TIP: The shared Gemini API free-tier quota has been temporarily reached. To bypass this and continue analyzing lectures instantly, paste your own free Gemini key in the 'API Key Config' settings in the sidebar!";
      }
      setError(userFriendlyError);
    } finally {
      setIsProcessing(false);
      setUploadProgress(null);
      setProcessingStep("");
    }
  };

  const activeLecture = lectures.find((l) => l.id === activeLectureId);

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden text-slate-200 select-none">
      
      {/* BACKGROUND DECORATIVE SHADOWS */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/5 blur-3xl rounded-full pointer-events-none z-0 glow-bg"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-slate-500/5 blur-3xl rounded-full pointer-events-none z-0 glow-bg"></div>

      {/* DESKTOP SIDEBAR */}
      <div className="hidden lg:block h-full shrink-0 relative z-10">
        <Sidebar
          lectures={lectures}
          activeLectureId={activeLectureId}
          onSelectLecture={handleSelectLecture}
          onDeleteLecture={handleDeleteLecture}
          onResetSamples={handleResetSamples}
          onNewLectureClick={handleNewLectureClick}
          apiKey={apiKey}
          onApiKeyChange={handleApiKeyChange}
        />
      </div>

      {/* MOBILE DRAWER DRAWER OVERLAY */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 flex">
          <div className="w-80 h-full max-w-[85vw] relative flex flex-col z-50">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg bg-slate-900 border border-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
            <Sidebar
              lectures={lectures}
              activeLectureId={activeLectureId}
              onSelectLecture={handleSelectLecture}
              onDeleteLecture={handleDeleteLecture}
              onResetSamples={handleResetSamples}
              onNewLectureClick={handleNewLectureClick}
              apiKey={apiKey}
              onApiKeyChange={handleApiKeyChange}
            />
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)}></div>
        </div>
      )}

      {/* MAIN VIEW AREA */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        
        {/* MOBILE NAVIGATION BAR */}
        <header className="lg:hidden h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 text-slate-400 hover:text-white rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-indigo-600 flex items-center justify-center shadow">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="font-display font-bold text-base text-white">
              LectureLens
            </span>
          </div>

          <div className="w-9 h-9"></div> {/* Spacer to align title */}
        </header>

        {/* WORKSPACE AREA */}
        <main className="flex-1 overflow-y-auto bg-gradient-to-b from-slate-950 to-slate-900/60">
          {showUpload || !activeLecture ? (
            <UploadSection
              onProcessFile={handleProcessFile}
              onLoadSample={handleResetSamples}
              isProcessing={isProcessing}
              processingStep={processingStep}
              uploadProgress={uploadProgress}
              error={error}
            />
          ) : (
            <StudyDashboard lecture={activeLecture} />
          )}
        </main>

      </div>

    </div>
  );
}
