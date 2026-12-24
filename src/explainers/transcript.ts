import type { ExplainerSpec } from './engine';
import type { TranscriptSection } from '../ssr';

/** The narration of a video, chapter by chapter, as plain text (markdown bold removed). */
export function transcriptOf(spec: ExplainerSpec): TranscriptSection[] {
  return spec.scenes.map((s) => ({
    title: s.title,
    lines: s.say.map(([, text]) => text.replace(/\*\*/g, '').replace(/`/g, '')),
  }));
}
