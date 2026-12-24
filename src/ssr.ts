import { createContext, useSyncExternalStore } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Prerendering helpers. Every page is rendered to static HTML at build time (scripts/prerender.mjs),
 * then the browser hydrates it. The first browser render must produce the same HTML as the server.
 */

const noSubscribe = () => () => {};

/**
 * false on the server and while the prerendered HTML is being hydrated, true afterwards (and on
 * every later client-side navigation). Use it for anything that depends on the browser: the URL's
 * query string, saved state, randomness.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
}

export interface TranscriptSection {
  title: string;
  lines: string[];
}

/** data a prerendered page carries for its first render (in <script id="ssr-data">) */
export interface SsrData {
  /** the prerendered 404 page: the browser renders it fresh instead of hydrating */
  notFound?: boolean;
  /** the transcript of the video on a /videos/:id page */
  transcript?: { id: string; sections: TranscriptSection[] };
}

export const PrerenderData = createContext<SsrData>({});

export function readSsrData(): SsrData {
  try {
    return JSON.parse(document.getElementById('ssr-data')?.textContent || '{}') as SsrData;
  } catch {
    return {};
  }
}

const NO_PARAMS = new URLSearchParams();

/**
 * The URL's query string, but empty during prerendering and hydration: the prerendered HTML is the
 * same for every query, so the page switches to the query's view right after it hydrates.
 */
export function useClientSearchParams(): ReturnType<typeof useSearchParams> {
  const [params, setParams] = useSearchParams();
  return [useHydrated() ? params : NO_PARAMS, setParams];
}
