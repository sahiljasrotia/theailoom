export type Level = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export interface Step {
  title: string;
  /** Markdown-lite: paragraphs, - lists, 1. lists, ### headings, > callouts, ```code```, | tables |, **bold**, `code`, *italic* */
  body: string;
}

export interface QA {
  q: string;
  a: string;
  level: Level;
}

export interface QuizItem {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface Topic {
  slug: string;
  title: string;
  level: Level;
  minutes: number;
  summary: string;
  tags: string[];
  playground?: string;
  playgroundName?: string;
  steps: Step[];
  questions: QA[];
  quiz: QuizItem[];
}

export interface Module {
  id: string;
  title: string;
  emoji: string;
  color: string;
  blurb: string;
  topics: Topic[];
}
