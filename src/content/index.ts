import type { Module, Topic } from './types';
import { foundations } from './foundations';
import { classical } from './classical';
import { deep } from './deep';
import { nlp } from './nlp';
import { llmApps } from './llmApps';
import { advanced } from './advanced';

export const modules: Module[] = [foundations, classical, deep, nlp, llmApps, advanced];

export interface TopicRef extends Topic {
  module: Module;
  index: number;
}

export const allTopics: TopicRef[] = modules.flatMap((m) => m.topics.map((t) => ({ ...t, module: m }))).map((t, index) => ({ ...t, index }));

export const topicBySlug = new Map(allTopics.map((t) => [t.slug, t]));

export const stats = {
  topics: allTopics.length,
  questions: allTopics.reduce((n, t) => n + t.questions.length, 0),
  quiz: allTopics.reduce((n, t) => n + t.quiz.length, 0),
  playgrounds: allTopics.filter((t) => t.playground).length,
  minutes: allTopics.reduce((n, t) => n + t.minutes, 0),
};
