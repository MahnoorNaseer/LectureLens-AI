import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { 
  Upload, 
  FileAudio, 
  FileVideo, 
  AlertCircle, 
  Sparkles, 
  HelpCircle,
  Play,
  RotateCw
} from "lucide-react";

interface UploadSectionProps {
  onProcessFile: (file: File) => void;
  onLoadSample: () => void;
  isProcessing: boolean;
  processingStep: string;
  uploadProgress: number | null;
  error: string | null;
}

export default function UploadSection({
  onProcessFile,
  onLoadSample,
  isProcessing,
  processingStep,
  uploadProgress,
  error,
}: UploadSectionProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    const allowedExtensions = [".mp3", ".wav", ".m4a", ".mp4", ".webm"];
    const fileExtension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    
    const isValid = file.type.startsWith("audio/") || 
                    file.type.startsWith("video/") || 
                    allowedExtensions.includes(fileExtension);

    if (!isValid) {
      alert("Invalid file format. Please upload an audio (.mp3, .wav, .m4a) or video (.mp4, .webm) file.");
      return;
    }

    if (file.size > 500 * 1024 * 1024) {
      alert("File is too large. Max file size limit is 500MB.");
      return;
    }

    setSelectedFile(file);
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleClear = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAnalyze = () => {
    if (selectedFile) {
      onProcessFile(selectedFile);
    }
  };

  const isVideo = selectedFile?.name.toLowerCase().endsWith(".mp4") || selectedFile?.name.toLowerCase().endsWith(".webm");

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="text-center mb-8 relative">
        <div className="absolute inset-x-0 -top-12 h-40 bg-indigo-600/10 blur-3xl rounded-full glow-bg"></div>
        <h1 className="font-display font-bold text-4xl text-white tracking-tight leading-tight relative">
          Transform Lectures into <span className="bg-gradient-to-r from-indigo-400 to-indigo-200 bg-clip-text text-transparent">Structured Study Guides</span>
        </h1>
        <p className="text-slate-400 mt-3 text-base max-w-xl mx-auto leading-relaxed relative">
          Upload any lecture recording (audio or video) and let Gemini AI automatically transcribe, summarize, and generate customizable quizzes and flashcards.
        </p>
      </div>

      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 lg:p-8 shadow-2xl relative overflow-hidden">
        
        {/* Upload Box Area */}
        {!isProcessing && (
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={onButtonClick}
            className={`group border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 relative ${
              dragActive
                ? "border-indigo-500 bg-indigo-500/5"
                : selectedFile
                ? "border-emerald-500/50 bg-emerald-500/5"
                : "border-slate-800 bg-slate-950 hover:border-indigo-500/40 hover:bg-slate-900"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              accept=".mp3,.wav,.m4a,.mp4,.webm,audio/*,video/*"
              className="hidden"
            />

            {selectedFile ? (
              <div className="space-y-4" onClick={(e) => e.stopPropagation()}>
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  {isVideo ? <FileVideo className="w-8 h-8 animate-pulse" /> : <FileAudio className="w-8 h-8 animate-pulse" />}
                </div>
                <div>
                  <h3 className="font-display font-semibold text-lg text-white truncate max-w-md mx-auto">
                    {selectedFile.name}
                  </h3>
                  <p className="text-sm font-mono text-emerald-400 mt-1">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • Ready to analyze
                  </p>
                </div>

                {selectedFile.size > 30 * 1024 * 1024 && (
                  <div className="max-w-md mx-auto bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-amber-300 text-xs text-left space-y-1">
                    <p className="font-semibold flex items-center gap-1.5 text-amber-200">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Large File Optimization Tip
                    </p>
                    <p className="leading-relaxed">
                      Files larger than 30 MB are supported by the server but may exceed cloud hosting payload limits (HTTP 413 Payload Too Large). 
                      Since Gemini only needs the vocal content, converting your video to compressed audio (.mp3 or .m4a) keeps even a 1-hour lecture under 25 MB!
                    </p>
                  </div>
                )}
                <div className="flex items-center justify-center gap-3 mt-4">
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-6 py-2.5 rounded-lg transition duration-200 shadow-lg shadow-indigo-500/20 active:scale-[0.98] cursor-pointer"
                  >
                    <Play className="w-4 h-4" /> Start Analysis
                  </button>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm px-4 py-2.5 rounded-lg transition border border-slate-700 active:scale-[0.98] cursor-pointer"
                  >
                    Remove File
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 pointer-events-none">
                <div className="w-16 h-16 mx-auto rounded-full bg-slate-900 flex items-center justify-center text-indigo-400 group-hover:text-indigo-300 group-hover:scale-105 transition-all duration-300">
                  <Upload className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-base text-slate-200 font-semibold">
                    Drag and drop your lecture file here
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5">
                    Supports MP3, WAV, M4A, MP4, WEBM (Max 500MB)
                  </p>
                </div>
                <button
                  type="button"
                  className="bg-slate-800 text-slate-300 text-sm font-semibold px-5 py-2 rounded-lg border border-slate-700 group-hover:bg-slate-700 transition duration-200 pointer-events-none"
                >
                  Choose Lecture File
                </button>
              </div>
            )}
          </div>
        )}

        {/* Loader State */}
        {isProcessing && (
          <div className="py-12 text-center space-y-6">
            <div className="relative w-20 h-20 mx-auto">
              {/* Spinning rings */}
              <div className="absolute inset-0 rounded-full border-4 border-slate-800"></div>
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-500 border-r-indigo-400 animate-spin"></div>
              <div className="absolute inset-2 rounded-full border-4 border-transparent border-b-indigo-400 border-l-indigo-400 animate-spin [animation-duration:1.5s] [animation-direction:reverse]"></div>
              <Sparkles className="absolute inset-0 m-auto w-6 h-6 text-indigo-300 animate-pulse" />
            </div>

            <div className="space-y-4 max-w-md mx-auto">
              <div className="space-y-1">
                <h3 className="font-display font-semibold text-xl text-white">
                  {uploadProgress !== null && uploadProgress < 100 
                    ? "Uploading Lecture Media" 
                    : "Analyzing Lecture with Gemini"}
                </h3>
                <p className="text-xs text-slate-400 leading-normal">
                  {uploadProgress !== null && uploadProgress < 100
                    ? "Streaming your lecture to the secure workspace directory..."
                    : "Gemini is transcribing verbatim speech and drafting comprehensive study material..."}
                </p>
              </div>

              {/* Progress Bar Container */}
              {uploadProgress !== null && (
                <div className="space-y-1.5">
                  <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800/80">
                    <div 
                      className="bg-indigo-500 h-full rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 px-1">
                    <span>UPLOAD PROGRESS</span>
                    <span className="text-indigo-400 font-semibold">{uploadProgress}%</span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-center gap-2 pt-1">
                <RotateCw className="w-4 h-4 text-indigo-400 animate-spin" />
                <p className="text-xs font-mono text-indigo-300 bg-slate-950 border border-slate-800 px-3 py-1 rounded-full">
                  {processingStep}
                </p>
              </div>
            </div>

            <p className="text-slate-500 text-xs max-w-md mx-auto leading-relaxed">
              For 1-hour university lectures, this can take 1–3 minutes depending on network bandwidth. Your upload is fully secure, and files are cleaned up immediately after analysis.
            </p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="mt-6 bg-red-950/20 border border-red-800/40 rounded-xl p-4 flex gap-3 text-red-300 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
            <div className="space-y-1">
              <p className="font-semibold text-red-200">Processing Error</p>
              <p className="leading-relaxed">{error}</p>
              <p className="text-[11px] text-red-400/80 pt-1 leading-normal">
                Tip: If you hit the Gemini free tier daily limit, try using our sample data or try again later.
              </p>
            </div>
          </div>
        )}

        {/* Help Actions / Sample Button */}
        {!isProcessing && (
          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              <span>Want to test immediately? Try our pre-compiled lectures.</span>
            </div>
            <button
              type="button"
              onClick={onLoadSample}
              className="flex items-center gap-1.5 bg-slate-850 hover:bg-slate-800 text-slate-200 font-semibold px-4 py-2 rounded-lg border border-slate-700 transition duration-200 cursor-pointer text-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Explore Sample Lectures
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
