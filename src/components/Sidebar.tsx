import { useState } from "react";
import { LectureData } from "../types";
import { 
  History, 
  FileAudio, 
  FileVideo, 
  Trash2, 
  Sparkles, 
  BookOpen, 
  ChevronRight, 
  Plus, 
  Search,
  RotateCcw,
  Key
} from "lucide-react";

interface SidebarProps {
  lectures: LectureData[];
  activeLectureId: string | null;
  onSelectLecture: (id: string) => void;
  onDeleteLecture: (id: string) => void;
  onResetSamples: () => void;
  onNewLectureClick: () => void;
  apiKey: string;
  onApiKeyChange: (key: string) => void;
}

export default function Sidebar({
  lectures,
  activeLectureId,
  onSelectLecture,
  onDeleteLecture,
  onResetSamples,
  onNewLectureClick,
  apiKey,
  onApiKeyChange,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showKey, setShowKey] = useState(false);

  const filteredLectures = lectures.filter(lecture => 
    lecture.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lecture.topics.some(topic => topic.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (lecture.summary && lecture.summary.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <aside className="w-full lg:w-80 bg-slate-900 border-r border-slate-800 flex flex-col h-full shrink-0">
      {/* Header */}
      <div className="p-5 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-900/30">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-display font-bold text-lg tracking-tight text-white">
              LectureLens
            </span>
            <span className="block text-[10px] font-mono text-indigo-400 font-medium uppercase tracking-widest leading-none mt-0.5">
              AI Analysis Suite
            </span>
          </div>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="p-4 border-b border-slate-800">
        <button
          onClick={onNewLectureClick}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-3 rounded-xl transition duration-200 shadow-lg shadow-indigo-500/10 text-sm active:scale-[0.98] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Analyze New Lecture
        </button>
      </div>

      {/* Search Input */}
      <div className="p-4 border-b border-slate-800">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search lectures or topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 text-sm text-slate-100 placeholder-slate-500 pl-9 pr-4 py-2.5 rounded-lg border border-slate-800 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        <div className="flex items-center justify-between px-3 py-2 text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold">
          <span className="flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" />
            Recent Sessions ({filteredLectures.length})
          </span>
          {lectures.length === 0 && (
            <button
              onClick={onResetSamples}
              title="Load Sample Lectures"
              className="hover:text-white flex items-center gap-1 cursor-pointer transition-colors text-indigo-400"
            >
              <RotateCcw className="w-3 h-3" /> Load Samples
            </button>
          )}
        </div>

        {filteredLectures.length === 0 ? (
          <div className="text-center py-10 px-4 text-slate-400">
            <p className="text-sm">No lectures found.</p>
            {searchQuery && (
              <p className="text-xs text-slate-500 mt-1">Try resetting the filter.</p>
            )}
            {!searchQuery && (
              <button
                onClick={onResetSamples}
                className="mt-3 text-xs bg-slate-800 text-slate-200 hover:bg-slate-750 px-3 py-1.5 rounded-lg border border-slate-700 transition duration-200"
              >
                Reset Sample Lectures
              </button>
            )}
          </div>
        ) : (
          filteredLectures.map((lecture) => {
            const isActive = lecture.id === activeLectureId;
            const isSample = lecture.id.startsWith("sample");
            const isVideo = lecture.fileName.toLowerCase().endsWith(".mp4") || lecture.fileName.toLowerCase().endsWith(".webm");

            return (
              <div
                key={lecture.id}
                onClick={() => onSelectLecture(lecture.id)}
                className={`group relative flex items-center gap-3 p-3 rounded-xl cursor-pointer border transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-600/10 border-indigo-500/30 text-indigo-100"
                    : "bg-transparent border-transparent hover:bg-slate-800 hover:border-slate-700"
                }`}
              >
                {/* File Icon */}
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-400 group-hover:text-indigo-400"
                }`}>
                  {isVideo ? <FileVideo className="w-5 h-5" /> : <FileAudio className="w-5 h-5" />}
                </div>

                {/* File Information */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className={`text-sm font-semibold truncate ${isActive ? "text-white" : "text-slate-200"}`}>
                      {lecture.fileName.replace(/\.[^/.]+$/, "").replace(/_/g, " ")}
                    </p>
                    {isSample && (
                      <span className="text-[9px] font-mono font-bold bg-slate-950/80 text-indigo-400 border border-slate-850 px-1 py-0.5 rounded uppercase">
                        Sample
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-400">
                    <span>{lecture.fileSize}</span>
                    <span>•</span>
                    <span className="truncate">
                      {new Date(lecture.timestamp).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>

                {/* Right Arrow / Action Button */}
                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity duration-150 pl-1 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteLecture(lecture.id);
                    }}
                    title="Delete item"
                    className="p-1 text-slate-500 hover:text-red-400 rounded hover:bg-slate-800 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <ChevronRight className="w-4 h-4 text-indigo-400" />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Quota Indicator Section */}
      <div className="p-4 border-t border-slate-800 space-y-3">
        <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs text-slate-400 font-medium">Free Quota Used</span>
            <span className="text-xs text-indigo-400 font-mono font-bold">{Math.max(0, lectures.filter(l => !l.id.startsWith("sample")).length)}/10</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-500 transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, lectures.filter(l => !l.id.startsWith("sample")).length) * 10)}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">Gemini 3.5 Flash Free Tier</p>
        </div>

        {/* API Settings Section */}
        <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-indigo-400" />
              API Key Config
            </span>
            {apiKey ? (
              <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-mono font-semibold uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Active
              </span>
            ) : (
              <span className="text-[9px] text-slate-500 font-mono uppercase">Shared API</span>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] text-slate-400 font-mono uppercase tracking-wider">
              Your Gemini Key (Optional)
            </label>
            <div className="relative">
              <input
                type={showKey ? "text" : "password"}
                placeholder="AIzaSy..."
                value={apiKey}
                onChange={(e) => onApiKeyChange(e.target.value)}
                className="w-full bg-slate-900 text-xs text-slate-100 placeholder-slate-600 pl-2.5 pr-12 py-2 rounded-lg border border-slate-800 focus:outline-none focus:border-indigo-500/50 transition-colors"
              />
              <div className="absolute right-2.5 top-2 flex items-center">
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  {showKey ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 leading-normal">
            Bypass shared quota. Kept safe in your browser. Get a key at{" "}
            <a 
              href="https://aistudio.google.com/" 
              target="_blank" 
              rel="noreferrer" 
              className="text-indigo-400 hover:underline cursor-pointer font-medium"
            >
              Google AI Studio
            </a>.
          </p>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800 bg-slate-950 text-center text-xs text-slate-500">
        <div className="flex items-center justify-center gap-1">
          <span>Powered by</span>
          <span className="font-semibold text-indigo-400 flex items-center gap-0.5">
            <Sparkles className="w-3 h-3 inline text-amber-400" />
            Gemini AI
          </span>
        </div>
      </div>
    </aside>
  );
}
