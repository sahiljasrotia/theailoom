import { useSyncExternalStore } from 'react';

const KEY = 'ailoom-progress-v1';

export interface ProgressState {
  completed: Record<string, true>;
  roadmap: Record<string, true>;
  playgrounds: Record<string, string[]>;
  quizBest: Record<string, number>;
  practice: { answered: number; correct: number };
}

const empty: ProgressState = {
  completed: {},
  roadmap: {},
  playgrounds: {},
  quizBest: {},
  practice: { answered: 0, correct: 0 },
};

function load(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty;
    return { ...empty, ...JSON.parse(raw) };
  } catch {
    return empty;
  }
}

let state: ProgressState = load();
const listeners = new Set<() => void>();

function set(next: ProgressState) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or disabled: keep in memory */
  }
  listeners.forEach((l) => l());
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    // prerendered HTML and its hydration show a fresh visitor; saved progress appears right after
    () => empty,
  );
}

export const progress = {
  toggleComplete(slug: string) {
    const completed = { ...state.completed };
    if (completed[slug]) delete completed[slug];
    else completed[slug] = true;
    set({ ...state, completed });
  },
  toggleRoadmap(id: string) {
    const roadmap = { ...state.roadmap };
    if (roadmap[id]) delete roadmap[id];
    else roadmap[id] = true;
    set({ ...state, roadmap });
  },
  triedScenario(playground: string, scenario: string) {
    const prev = state.playgrounds[playground] ?? [];
    if (prev.includes(scenario)) return;
    set({ ...state, playgrounds: { ...state.playgrounds, [playground]: [...prev, scenario] } });
  },
  recordQuiz(slug: string, score: number) {
    if ((state.quizBest[slug] ?? -1) >= score) return;
    set({ ...state, quizBest: { ...state.quizBest, [slug]: score } });
  },
  recordPractice(correct: boolean) {
    const p = state.practice;
    set({ ...state, practice: { answered: p.answered + 1, correct: p.correct + (correct ? 1 : 0) } });
  },
  reset() {
    set(empty);
  },
};
