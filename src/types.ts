export interface QAItem {
  q: string;
  a: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyGuide {
  summary: string;
  topics: string[];
  qa: QAItem[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  keyTakeaways: string[];
}

export interface LectureData extends StudyGuide {
  id: string;
  fileName: string;
  fileSize: string;
  timestamp: number;
  transcript: string;
}
