import { useMemo, useState } from 'react';
import { Box, Metric, PALETTE, Scenarios, Slider } from './ui';

const DEFAULT_CORPUS = `The model reads tokens. The tokenizer splits text into tokens before the model sees it.
Training a tokenizer means counting pairs of symbols and merging the most frequent pair, again and again.
Lower, lowest, slower, slowest, newer, newest, wider, widest. The lowest token count wins.
Reading, learning, training, tokenizing, merging, counting: the ending "ing" appears often.
The the the. Tokens, tokens, tokens.`;

const SP = '▁'; // marks a leading space, as in SentencePiece

function pretokenize(text: string): string[] {
  return (text.match(/\s?[A-Za-z]+|\s?[0-9]|\s?[^\sA-Za-z0-9]+|\s+(?!\S)|\s+/g) ?? []).map((w) => w.replace(/^ /, SP).replace(/\n/g, '↵'));
}

interface Merge {
  a: string;
  b: string;
  count: number;
}

function train(corpus: string, nMerges: number) {
  const freq = new Map<string, number>();
  for (const w of pretokenize(corpus)) freq.set(w, (freq.get(w) ?? 0) + 1);
  const words = [...freq.entries()].map(([w, f]) => ({ sym: [...w], f }));
  const base = new Set<string>();
  words.forEach((w) => w.sym.forEach((s) => base.add(s)));
  const merges: Merge[] = [];
  for (let m = 0; m < nMerges; m++) {
    const pairs = new Map<string, number>();
    for (const w of words)
      for (let i = 0; i + 1 < w.sym.length; i++) {
        const key = w.sym[i] + '\u0000' + w.sym[i + 1];
        pairs.set(key, (pairs.get(key) ?? 0) + w.f);
      }
    let best: string | null = null;
    let bestN = 1;
    for (const [k, n] of pairs) if (n > bestN || (n === bestN && best !== null && k < best)) [best, bestN] = [k, n];
    if (!best || bestN < 2) break;
    const [a, b] = best.split('\u0000');
    merges.push({ a, b, count: bestN });
    for (const w of words) w.sym = applyMerge(w.sym, a, b);
  }
  const vocab = [...[...base].sort(), ...merges.map((m) => m.a + m.b)];
  return { merges, vocab };
}

function applyMerge(sym: string[], a: string, b: string) {
  const out: string[] = [];
  for (let i = 0; i < sym.length; i++) {
    if (i + 1 < sym.length && sym[i] === a && sym[i + 1] === b) {
      out.push(a + b);
      i++;
    } else out.push(sym[i]);
  }
  return out;
}

function encode(text: string, merges: Merge[]) {
  const toks: string[] = [];
  for (const w of pretokenize(text)) {
    let sym = [...w];
    for (const m of merges) sym = applyMerge(sym, m.a, m.b);
    toks.push(...sym);
  }
  return toks;
}

export default function Tokenizer() {
  const [corpus, setCorpus] = useState(DEFAULT_CORPUS);
  const [n, setN] = useState(30);
  const [text, setText] = useState('The lowest tokens are learning to merge.');

  const { merges, vocab } = useMemo(() => train(corpus, 120), [corpus]);
  const used = merges.slice(0, n);
  const ids = useMemo(() => new Map(vocab.slice(0, vocab.length - merges.length + n).map((v, i) => [v, i])), [vocab, merges.length, n]);
  const toks = useMemo(() => encode(text, used), [text, used]);
  const unknown = toks.filter((t) => !ids.has(t)).length;
  const chars = [...text].length;

  const scenarios = [
    { id: 'chars', name: '0 merges = character-level', note: 'With no merges every character is its own token: no unknowns, but sequences are long (about 1 character per token). That is expensive for attention, which is O(n²).', apply: () => { setCorpus(DEFAULT_CORPUS); setN(0); setText('The lowest tokens are learning to merge.'); } },
    { id: 'many', name: 'Train 120 merges', note: 'Frequent words and pieces ("▁the", "ing", "token") become single tokens and the chars-per-token ratio climbs. Real tokenizers do ~50k–200k merges on terabytes of text.', apply: () => { setCorpus(DEFAULT_CORPUS); setN(120); setText('The lowest tokens are learning to merge.'); } },
    { id: 'unseen', name: 'A word never seen in training', note: '"unbelievably" was not in the corpus, yet it still encodes: it falls back to smaller known pieces and single characters. Subword tokenizers never need an [UNK] token for known characters.', apply: () => { setCorpus(DEFAULT_CORPUS); setN(80); setText('Tokenizing is unbelievably interesting.'); } },
    { id: 'numbers', name: 'Numbers split into digits', note: 'This tokenizer splits numbers into single digits (some real tokenizers do too, to help arithmetic). Others group digits inconsistently ("1234" one token, "12345" two), which makes maths harder for the model.', apply: () => { setCorpus(DEFAULT_CORPUS); setN(80); setText('Add 12345 and 678 to get 13023.'); } },
    { id: 'foreign', name: 'Another language: far more tokens', note: 'The tokenizer was trained only on English, so Spanish words split into many small pieces. Same meaning, more tokens: higher cost, slower, less fits in the context window. Characters it never saw (like ñ) are shown in red.', apply: () => { setCorpus(DEFAULT_CORPUS); setN(120); setText('El niño aprende a leer tokens rápidamente.'); } },
    { id: 'space', name: 'Leading spaces matter', note: '"the" at the start of a sentence and "▁the" after a space are **different tokens**. This is why a trailing space at the end of a prompt can subtly change what a model generates next.', apply: () => { setCorpus(DEFAULT_CORPUS); setN(120); setText('the the The THE'); } },
  ];

  return (
    <div className="pg">
      <div className="pg-main">
        <div className="metrics">
          <Metric label="characters" value={chars} />
          <Metric label="tokens" value={toks.length} />
          <Metric label="chars per token" value={(chars / Math.max(1, toks.length)).toFixed(2)} />
          <Metric label="vocabulary size" value={ids.size} />
          <Metric label="unknown chars" value={unknown} tone={unknown ? 'bad' : undefined} />
        </div>
        <label className="ctl">
          <span>Text to encode</span>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} />
        </label>
        <div className="tok-row" style={{ margin: '8px 0 14px' }}>
          {toks.map((t, i) => {
            const id = ids.get(t);
            return (
              <span key={i} className="tok" title={id === undefined ? 'not in vocabulary' : `id ${id}`} style={{ background: id === undefined ? 'var(--bad-soft)' : `${PALETTE[i % PALETTE.length]}26`, border: `1px solid ${id === undefined ? 'var(--bad)' : PALETTE[i % PALETTE.length]}` }}>
                {t}
              </span>
            );
          })}
        </div>
        <div className="muted" style={{ fontSize: '0.8rem', marginBottom: 10 }}>
          IDs: [{toks.map((t) => ids.get(t) ?? '?').join(', ')}]
        </div>
        <label className="ctl">
          <span>Training corpus (edit it and the merges re-train)</span>
          <textarea value={corpus} onChange={(e) => setCorpus(e.target.value)} rows={5} />
        </label>
      </div>
      <div className="pg-side">
        <Box title="Controls">
          <Slider label="merges applied" value={n} min={0} max={merges.length} onChange={setN} />
        </Box>
        <Box title={`Merge list (first ${Math.min(n, 40)} of ${n})`}>
          <ol style={{ margin: 0, paddingLeft: 22, fontFamily: 'var(--mono)', fontSize: '0.78rem', maxHeight: 220, overflowY: 'auto' }}>
            {used.slice(0, 40).map((m, i) => (
              <li key={i}>
                {m.a} + {m.b} → <b>{m.a + m.b}</b> <span className="muted">({m.count}×)</span>
              </li>
            ))}
          </ol>
        </Box>
        <Scenarios pg="tokenizer" items={scenarios} />
      </div>
    </div>
  );
}
