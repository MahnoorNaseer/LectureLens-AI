import { useState } from "react";
import { LectureData, Flashcard, QuizQuestion } from "../types";
import { 
  BookOpen, 
  HelpCircle, 
  Bookmark, 
  FileText, 
  FileDown, 
  ChevronDown, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles,
  Award,
  Search,
  BookMarked,
  Printer
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StudyDashboardProps {
  lecture: LectureData;
}

type TabType = "overview" | "flashcards" | "qa" | "quiz" | "transcript";

export default function StudyDashboard({ lecture }: StudyDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  
  // Flashcard practice states
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredCards, setMasteredCards] = useState<Record<number, "mastered" | "review">>({});

  // Quiz practice states
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<{questionIndex: number, selected: number, isCorrect: boolean}[]>([]);

  // Expandable Q&A accordion state
  const [expandedQa, setExpandedQa] = useState<Record<number, boolean>>({ 0: true });

  // Transcript search query
  const [transcriptQuery, setTranscriptQuery] = useState("");

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    // Reset secondary sub-states when switching tabs
    if (tab === "flashcards") {
      setCurrentCardIndex(0);
      setIsFlipped(false);
    }
    if (tab === "quiz") {
      resetQuiz();
    }
  };

  // --- Flashcard handlers ---
  const handleCardMastery = (index: number, status: "mastered" | "review") => {
    setMasteredCards(prev => ({ ...prev, [index]: status }));
    handleNextCard();
  };

  const handleNextCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      if (currentCardIndex < lecture.flashcards.length - 1) {
        setCurrentCardIndex(prev => prev + 1);
      }
    }, 150);
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setTimeout(() => {
      if (currentCardIndex > 0) {
        setCurrentCardIndex(prev => prev - 1);
      }
    }, 150);
  };

  const masteryCount = Object.values(masteredCards).filter(v => v === "mastered").length;

  // --- Quiz handlers ---
  const handleSelectOption = (optionIndex: number) => {
    if (isAnswerSubmitted) return;
    setSelectedOption(optionIndex);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswerSubmitted) return;
    
    const currentQuestion = lecture.quiz[currentQuizIndex];
    const isCorrect = selectedOption === currentQuestion.correctIndex;
    
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }

    setQuizAnswers(prev => [
      ...prev, 
      { questionIndex: currentQuizIndex, selected: selectedOption, isCorrect }
    ]);

    setIsAnswerSubmitted(true);
  };

  const handleNextQuizQuestion = () => {
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    
    if (currentQuizIndex < lecture.quiz.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const resetQuiz = () => {
    setCurrentQuizIndex(0);
    setSelectedOption(null);
    setIsAnswerSubmitted(false);
    setQuizScore(0);
    setQuizFinished(false);
    setQuizAnswers([]);
  };

  // --- Q&A handler ---
  const toggleQa = (index: number) => {
    setExpandedQa(prev => ({ ...prev, [index]: !prev[index] }));
  };

  // --- Export Study Kit ---
  const handleExportMarkdown = () => {
    let content = `# Study Guide: ${lecture.fileName.replace(/\.[^/.]+$/, "").replace(/_/g, " ")}\n`;
    content += `Analyzed via LectureLens on ${new Date(lecture.timestamp).toLocaleDateString()}\n\n`;
    
    content += `## 📝 Summary\n${lecture.summary}\n\n`;
    
    content += `## 🚀 Key Takeaways\n`;
    lecture.keyTakeaways.forEach(takeaway => {
      content += `- ${takeaway}\n`;
    });
    content += `\n`;

    content += `## 🏷️ Main Topics\n`;
    content += lecture.topics.map(t => `\`${t}\``).join(", ") + "\n\n";

    content += `## ❓ Questions & Answers\n`;
    lecture.qa.forEach((item, index) => {
      content += `### Q${index + 1}: ${item.q}\n`;
      content += `**Answer:** ${item.a}\n\n`;
    });

    content += `## 🃏 Study Flashcards\n`;
    lecture.flashcards.forEach(card => {
      content += `**Term:** ${card.front}\n**Explanation:** ${card.back}\n---\n`;
    });

    const blob = new Blob([content], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${lecture.fileName.replace(/\.[^/.]+$/, "")}_StudyGuide.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Filter Transcript Highlights ---
  const highlightText = (text: string, search: string) => {
    if (!search.trim()) return text;
    const regex = new RegExp(`(${search.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, "gi");
    const parts = text.split(regex);
    return (
      <>
        {parts.map((part, i) => 
          regex.test(part) ? (
            <mark key={i} className="bg-yellow-500/30 text-yellow-200 px-0.5 rounded">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-4 space-y-6">
      
      {/* Lecture Title Header Block - Bento Grid Hero Style */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        {/* Background Accent glow */}
        <div className="absolute right-0 top-0 w-48 h-48 bg-indigo-500/5 blur-2xl rounded-full pointer-events-none"></div>

        <div className="space-y-2 min-w-0 relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono font-bold bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-md uppercase tracking-wider">
              Lecture Session
            </span>
            <span className="text-xs text-slate-500 font-mono">
              {lecture.fileSize}
            </span>
          </div>
          <h2 className="font-display font-bold text-2xl md:text-3xl text-white tracking-tight truncate">
            {lecture.fileName.replace(/\.[^/.]+$/, "").replace(/_/g, " ")}
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Analyzed on {new Date(lecture.timestamp).toLocaleString(undefined, { 
              dateStyle: "medium", 
              timeStyle: "short" 
            })}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 relative z-10">
          <button
            onClick={handleExportMarkdown}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4.5 py-2.5 rounded-xl transition duration-200 shadow-lg shadow-indigo-500/10 text-sm active:scale-[0.98] cursor-pointer"
          >
            <FileDown className="w-4 h-4 text-white" />
            Download Study Kit (.md)
          </button>
          <button
            onClick={() => window.print()}
            title="Print study sheet"
            className="p-2.5 bg-slate-850 text-slate-300 hover:text-white rounded-xl border border-slate-700 hover:bg-slate-800 transition duration-200 cursor-pointer active:scale-[0.98]"
          >
            <Printer className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Navigation Tabs bar - Styled Bento Pill Switcher */}
      <div className="flex border-b border-slate-800 overflow-x-auto pb-px gap-1">
        {[
          { id: "overview", label: "Overview & Takeaways", icon: BookOpen },
          { id: "flashcards", label: "Interactive Flashcards", icon: Bookmark },
          { id: "qa", label: "Q&A Explanations", icon: HelpCircle },
          { id: "quiz", label: "Assessment Quiz", icon: Award },
          { id: "transcript", label: "Full Transcript", icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id as TabType)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                isActive
                  ? "border-indigo-500 text-white bg-indigo-600/5 font-bold"
                  : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/50"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-indigo-400" : "text-slate-500"}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Tab Content - Bento layout inside */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          
          {/* OVERVIEW TAB - EXQUISITE ASYMMETRIC BENTO GRID */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 md:grid-cols-12 gap-4"
            >
              {/* Bento Card 1: Executive Summary (spans 8 columns on desktop) */}
              <div className="md:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between shadow-md">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <BookOpen className="w-24 h-24 text-indigo-400" />
                </div>
                <div>
                  <span className="px-2 py-1 bg-indigo-500/20 text-indigo-400 text-[10px] font-bold rounded uppercase tracking-wider font-mono">
                    Executive Summary
                  </span>
                  <h3 className="text-2xl font-bold text-white mt-3 leading-tight font-display">
                    Core Thesis & Structure
                  </h3>
                  <p className="text-slate-300 mt-4 leading-relaxed text-sm md:text-base">
                    {lecture.summary}
                  </p>
                </div>
                
                {/* Topic tags row inside summary card */}
                <div className="flex flex-wrap gap-2 mt-6 relative z-10">
                  {lecture.topics.slice(0, 3).map((topic, idx) => (
                    <span 
                      key={idx}
                      className="px-3 py-1 bg-slate-800 rounded-full text-xs text-slate-300 border border-slate-700 font-medium"
                    >
                      #{topic.replace(/\s+/g, "")}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bento Card 2: Overview Analytics / Stats Panel (spans 4 columns) */}
              <div className="md:col-span-4 bg-indigo-950/15 border border-indigo-900/30 rounded-2xl p-5 flex flex-col justify-between shadow-md">
                <div>
                  <span className="px-2 py-1 bg-indigo-500/10 text-indigo-300 text-[10px] font-bold rounded uppercase tracking-wider font-mono">
                    Overview Analytics
                  </span>
                  <h4 className="text-base font-semibold text-slate-300 mt-3 font-display">Session Metadata</h4>
                  <p className="text-xs text-slate-500 mt-1">Key metrics collected during processing</p>
                </div>

                <div className="flex items-center justify-around py-6 border-y border-indigo-900/20 my-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white">84%</p>
                    <p className="text-[10px] text-indigo-300 font-bold uppercase font-mono">Complexity</p>
                  </div>
                  <div className="w-[1px] h-8 bg-indigo-900/20"></div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white">{lecture.fileSize.replace(" MB", "")}M</p>
                    <p className="text-[10px] text-indigo-300 font-bold uppercase font-mono">Data Size</p>
                  </div>
                  <div className="w-[1px] h-8 bg-indigo-900/20"></div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-white">{lecture.quiz.length}</p>
                    <p className="text-[10px] text-indigo-300 font-bold uppercase font-mono">Assessments</p>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-3 rounded-xl border border-indigo-950/40 text-[11px] text-slate-400 flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full shrink-0"></div>
                  Gemini Study Pack Configured
                </div>
              </div>

              {/* Bento Card 3: Key Takeaways Panel (spans 8 columns) */}
              <div className="md:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500 block mb-4 font-mono">
                  Core Learnings & Takeaways
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {lecture.keyTakeaways.map((takeaway, idx) => (
                    <div 
                      key={idx}
                      className="bg-slate-950/50 border border-slate-850 rounded-xl p-4 flex gap-3 text-sm text-slate-300 hover:border-slate-800 transition-colors"
                    >
                      <div className="w-5 h-5 bg-indigo-600 rounded flex-shrink-0 mt-0.5 flex items-center justify-center text-[10px] font-bold text-white font-mono">
                        {idx + 1}
                      </div>
                      <p className="leading-relaxed">{takeaway}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bento Card 4: Tag Concept Cloud (spans 4 columns) */}
              <div className="md:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-md">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-500 block mb-4 font-mono">
                    Core Concepts Map
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {lecture.topics.map((topic, idx) => (
                      <span 
                        key={idx}
                        className="bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-300 font-semibold px-3 py-1.5 rounded-xl text-xs transition duration-150 cursor-default flex items-center gap-1.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-800/60 text-xs text-slate-500 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>Interactive elements compiled</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* FLASHCARDS TAB - Styled like Bento cards */}
          {activeTab === "flashcards" && (
            <motion.div
              key="flashcards"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6 max-w-xl mx-auto py-4"
            >
              {/* Mastery Stats Bar */}
              <div className="flex items-center justify-between text-xs bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 shadow">
                <span className="text-slate-400 flex items-center gap-1.5 font-mono">
                  <BookMarked className="w-4 h-4 text-indigo-400" />
                  Progress: {currentCardIndex + 1} of {lecture.flashcards.length} Cards
                </span>
                <span className="text-emerald-400 font-semibold font-mono bg-emerald-950/40 border border-emerald-900/30 px-2 py-0.5 rounded">
                  Mastered: {masteryCount} / {lecture.flashcards.length}
                </span>
              </div>

              {/* Interactive Flipping Card - Bento Card Theme Style */}
              <div 
                className="h-64 cursor-pointer [perspective:1000px]"
                onClick={() => setIsFlipped(prev => !prev)}
              >
                <div className={`relative w-full h-full text-center transition-transform duration-500 [transform-style:preserve-3d] ${isFlipped ? "[transform:rotateY(180deg)]" : ""}`}>
                  
                  {/* Front Face: Solid Indigo Block */}
                  <div className="absolute w-full h-full [backface-visibility:hidden] bg-indigo-600 rounded-2xl p-6 flex flex-col shadow-2xl border border-indigo-500">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[10px] font-mono tracking-widest text-indigo-200 uppercase">Flashcard Front</span>
                      <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded text-white font-mono font-bold">
                        {currentCardIndex + 1}/{lecture.flashcards.length}
                      </span>
                    </div>
                    <div className="my-auto">
                      <h4 className="font-display font-bold text-xl md:text-2xl text-white tracking-tight px-4 leading-normal">
                        {lecture.flashcards[currentCardIndex].front}
                      </h4>
                    </div>
                    <span className="text-xs text-indigo-100 font-semibold bg-white/15 px-3 py-1 rounded-full self-center hover:bg-white/25 transition-all">
                      Reveal Answer
                    </span>
                  </div>

                  {/* Back Face: Rich Slate Block */}
                  <div className="absolute w-full h-full [backface-visibility:hidden] [transform:rotateY(180deg)] bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-2xl">
                    <span className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase">Answer & Explanation</span>
                    <div className="my-auto overflow-y-auto max-h-36 px-2">
                      <p className="text-slate-200 text-base leading-relaxed font-semibold">
                        {lecture.flashcards[currentCardIndex].back}
                      </p>
                    </div>
                    <span className="text-xs text-indigo-400 font-semibold bg-indigo-500/10 px-3 py-1 rounded-full self-center">
                      Click Card to Flip Back
                    </span>
                  </div>

                </div>
              </div>

              {/* Progress Bar indicator */}
              <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-slate-850">
                <div 
                  className="bg-indigo-500 h-1.5 transition-all duration-300" 
                  style={{ width: `${((currentCardIndex + 1) / lecture.flashcards.length) * 100}%` }}
                ></div>
              </div>

              {/* Card Mastery Actions */}
              <div className="flex items-center justify-between gap-4">
                <button
                  onClick={handlePrevCard}
                  disabled={currentCardIndex === 0}
                  className="flex items-center gap-1 bg-slate-850 disabled:opacity-30 disabled:pointer-events-none hover:bg-slate-800 text-slate-300 font-semibold text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 transition duration-150 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Previous
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleCardMastery(currentCardIndex, "review")}
                    className={`text-xs font-semibold px-4 py-2.5 rounded-xl border transition duration-150 cursor-pointer ${
                      masteredCards[currentCardIndex] === "review"
                        ? "bg-amber-950/50 text-amber-300 border-amber-800/60"
                        : "bg-slate-850 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200"
                    }`}
                  >
                    Need Study
                  </button>
                  <button
                    onClick={() => handleCardMastery(currentCardIndex, "mastered")}
                    className={`text-xs font-semibold px-4 py-2.5 rounded-xl border transition duration-150 cursor-pointer ${
                      masteredCards[currentCardIndex] === "mastered"
                        ? "bg-emerald-950/50 text-emerald-300 border-emerald-800/60"
                        : "bg-indigo-600 text-white border-transparent hover:bg-indigo-500"
                    }`}
                  >
                    Mastered ✓
                  </button>
                </div>

                <button
                  onClick={handleNextCard}
                  disabled={currentCardIndex === lecture.flashcards.length - 1}
                  className="flex items-center gap-1 bg-slate-850 disabled:opacity-30 disabled:pointer-events-none hover:bg-slate-800 text-slate-300 font-semibold text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 transition duration-150 cursor-pointer"
                >
                  Next <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* Q&A EXPLANATIONS TAB - Sleek nested bento elements */}
          {activeTab === "qa" && (
            <motion.div
              key="qa"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between pb-2">
                <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                  <span className="w-1.5 h-4 bg-indigo-500 rounded-full"></span>
                  Lecture Assessment Q&A
                </h3>
                <span className="text-xs text-slate-500 font-mono">
                  {lecture.qa.length} Key Questions
                </span>
              </div>

              <div className="space-y-3">
                {lecture.qa.map((item, idx) => {
                  const isOpen = !!expandedQa[idx];
                  return (
                    <div 
                      key={idx}
                      className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden transition-all duration-200"
                    >
                      <button
                        onClick={() => toggleQa(idx)}
                        className="w-full text-left p-4.5 flex items-center justify-between gap-4 font-semibold text-white hover:bg-slate-850 transition-colors cursor-pointer"
                      >
                        <span className="flex gap-2.5 text-sm md:text-base leading-snug">
                          <span className="text-indigo-400 font-mono font-bold">Q{idx+1}:</span>
                          {item.q}
                        </span>
                        <ChevronDown className={`w-5 h-5 text-indigo-400 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
                      </button>

                      {isOpen && (
                        <div className="px-4.5 pb-4.5 pt-1 text-sm text-slate-300 border-t border-slate-850 leading-relaxed">
                          <div className="flex gap-2.5 bg-slate-950 p-4.5 rounded-lg border border-slate-850">
                            <span className="text-emerald-400 font-mono font-bold">A:</span>
                            <p>{item.a}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* ASSESSMENT QUIZ TAB - Interactive Bento style testing */}
          {activeTab === "quiz" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="max-w-2xl mx-auto py-2"
            >
              {!quizFinished ? (
                <div className="space-y-6">
                  {/* Header Progress and Score */}
                  <div className="flex items-center justify-between text-xs font-mono text-slate-500">
                    <span>Question {currentQuizIndex + 1} of {lecture.quiz.length}</span>
                    <span>Running Score: {quizScore}</span>
                  </div>

                  {/* Question Box - Bento panel */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-inner">
                    <h4 className="text-base md:text-lg font-bold text-white leading-relaxed">
                      {lecture.quiz[currentQuizIndex].question}
                    </h4>
                  </div>

                  {/* Options List */}
                  <div className="space-y-3">
                    {lecture.quiz[currentQuizIndex].options.map((option, idx) => {
                      const isSelected = selectedOption === idx;
                      let optionStyle = "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900 hover:border-slate-700";
                      
                      if (isSelected) {
                        optionStyle = "bg-indigo-600/10 border-indigo-500 text-indigo-200 font-semibold";
                      }

                      if (isAnswerSubmitted) {
                        const isCorrect = idx === lecture.quiz[currentQuizIndex].correctIndex;
                        if (isCorrect) {
                          optionStyle = "bg-emerald-950/60 border-emerald-500 text-emerald-200 font-semibold";
                        } else if (isSelected) {
                          optionStyle = "bg-red-950/60 border-red-500 text-red-200";
                        } else {
                          optionStyle = "bg-slate-950/30 border-slate-900 text-slate-600 pointer-events-none";
                        }
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => handleSelectOption(idx)}
                          disabled={isAnswerSubmitted}
                          className={`w-full text-left p-4 rounded-xl border text-sm transition-all duration-150 flex items-center justify-between gap-3 ${optionStyle} ${!isAnswerSubmitted ? "cursor-pointer" : "pointer-events-none"}`}
                        >
                          <span className="flex items-center gap-3">
                            <span className={`w-6 h-6 rounded-lg font-mono font-bold flex items-center justify-center shrink-0 ${
                              isSelected 
                                ? "bg-indigo-600 text-white" 
                                : "bg-slate-800 text-slate-400"
                            }`}>
                              {String.fromCharCode(65 + idx)}
                            </span>
                            {option}
                          </span>
                          
                          {isAnswerSubmitted && idx === lecture.quiz[currentQuizIndex].correctIndex && (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                          )}
                          {isAnswerSubmitted && isSelected && idx !== lecture.quiz[currentQuizIndex].correctIndex && (
                            <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation Block - Bento panel */}
                  {isAnswerSubmitted && (
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4.5 space-y-1.5 text-xs md:text-sm text-slate-300">
                      <p className="font-bold text-indigo-400 flex items-center gap-1">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        Explanation
                      </p>
                      <p className="leading-relaxed">
                        {lecture.quiz[currentQuizIndex].explanation}
                      </p>
                    </div>
                  )}

                  {/* Action Bar */}
                  <div className="flex justify-end pt-2">
                    {!isAnswerSubmitted ? (
                      <button
                        onClick={handleSubmitAnswer}
                        disabled={selectedOption === null}
                        className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-35 disabled:pointer-events-none text-white font-semibold text-sm px-6 py-2.5 rounded-lg shadow-md transition cursor-pointer active:scale-[0.98]"
                      >
                        Submit Answer
                      </button>
                    ) : (
                      <button
                        onClick={handleNextQuizQuestion}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm px-6 py-2.5 rounded-lg shadow-md transition cursor-pointer active:scale-[0.98] flex items-center gap-1.5"
                      >
                        {currentQuizIndex < lecture.quiz.length - 1 ? "Next Question" : "View Results"}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                /* Quiz Score Sheet */
                <div className="text-center py-8 space-y-6">
                  <div className="relative w-24 h-24 mx-auto">
                    <div className="absolute inset-0 rounded-full bg-indigo-500/10 border-2 border-indigo-500/30 animate-ping [animation-duration:3s]"></div>
                    <div className="absolute inset-0 rounded-full bg-indigo-600 flex items-center justify-center">
                      <Award className="w-12 h-12 text-white" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-2xl text-white">Quiz Completed!</h3>
                    <p className="text-slate-400 text-sm max-w-sm mx-auto">
                      Congratulations on completing the self-assessment quiz for this lecture.
                    </p>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-sm mx-auto space-y-1.5 font-mono">
                    <p className="text-slate-500 text-xs uppercase tracking-widest font-semibold">Your Final Score</p>
                    <p className="text-white text-5xl font-extrabold">
                      {quizScore} <span className="text-slate-600 text-2xl">/ {lecture.quiz.length}</span>
                    </p>
                    <p className="text-xs text-indigo-400 pt-2 font-semibold">
                      {quizScore === lecture.quiz.length 
                        ? "🏆 Absolute Mastery! Perfect score."
                        : quizScore >= 3 
                        ? "👍 Great job! You understand most concepts."
                        : "📚 Keep reviewing! Go over takeaways and flashcards."}
                    </p>
                  </div>

                  <button
                    onClick={resetQuiz}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold px-5 py-2.5 rounded-lg border border-slate-700 transition duration-200 cursor-pointer"
                  >
                    Retake Practice Quiz
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* TRANSCRIPT TAB */}
          {activeTab === "transcript" && (
            <motion.div
              key="transcript"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {/* Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-lg text-white font-display">Lecture Transcript</h3>
                  <p className="text-xs text-slate-500">Exact speech analysis compiled during upload</p>
                </div>
                
                <div className="relative max-w-xs w-full">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search words in speech..."
                    value={transcriptQuery}
                    onChange={(e) => setTranscriptQuery(e.target.value)}
                    className="w-full bg-slate-950 text-sm text-slate-100 placeholder-slate-500 pl-9 pr-4 py-2 rounded-lg border border-slate-800 focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
              </div>

              {/* Transcript Text Scroll Box */}
              <div className="bg-slate-950 border border-slate-850 rounded-xl p-5 md:p-6 text-sm md:text-base leading-relaxed text-slate-300 max-h-[500px] overflow-y-auto whitespace-pre-line font-sans shadow-inner">
                {highlightText(lecture.transcript, transcriptQuery)}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
}
