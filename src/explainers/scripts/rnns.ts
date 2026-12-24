import { at, enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * RNNs and LSTMs: why order matters, the recurrent loop and hidden state, fading memory (vanishing
 * gradients), LSTM gates, what they were used for, and why transformers replaced them.
 */

const intro = introScene(
  'Networks With Memory',
  'RNNs and LSTMs',
  'Order · hidden state · gates · what came next',
  '🔁 🧠 🚪 ⏩',
  [
    [0.4, 'Language, speech and stock prices all arrive in order. A network that reads them needs some kind of memory.'],
    [6, 'Here is how recurrent networks gave it one, in about four minutes.'],
  ],
  11,
);

const order: Scene = {
  id: 'order',
  title: 'Order matters',
  dur: 26,
  actors: [
    chip('a', 60, 80, 560, '🐕 dog bites man', 'ghost', { keys: enter(0.3) }),
    chip('b', 660, 80, 560, '🧍 man bites dog', 'warn', { keys: enter(3) }),
    para('p', 60, 190, 1160, 'Same words, different meaning. A plain network sees a fixed-size input, with no sense of “before”.', 26, { keys: enter(7) }),
    para('q', 60, 310, 1160, 'Idea: read one item at a time, and carry a **memory** forward.', 26, { tone: 'ok', keys: enter(16) }),
  ],
  say: [
    [0.3, 'Dog bites man.'],
    [3, 'Man bites dog. Same words, very different news.'],
    [7, 'A plain network takes one fixed size input all at once, with no idea of what came before what. And sentences come in every length.'],
    [16, 'The idea of a recurrent network: read one item at a time, and carry a memory forward as you go.'],
  ],
};

const WORDS = ['the', 'cat', 'sat', 'down'];

const loop: Scene = {
  id: 'loop',
  title: 'The recurrent loop',
  dur: 36,
  actors: [
    ...WORDS.flatMap((w, k) => [
      txt(`w${k}`, 60 + k * 300, 290, 220, w, 30, { tone: 'ghost', keys: enter(3 + k * 2.5) }),
      arrow(`u${k}`, 170 + k * 300, 284, 170 + k * 300, 226, { keys: drawIn(3.3 + k * 2.5, 0.3) }),
      box(`h${k}`, 60 + k * 300, 120, 220, 100, `h${k + 1}`, { tone: 'b', keys: enter(3.6 + k * 2.5) }),
    ]),
    ...[0, 1, 2].map((k) => arrow(`r${k}`, 286 + k * 300, 170, 354 + k * 300, 170, { keys: drawIn(5.6 + k * 2.5, 0.3) })),
    para('p', 60, 380, 1160, 'new memory = f(old memory, this word), with the **same weights** at every step.', 26, { keys: enter(14) }),
    para('q', 60, 460, 1160, 'The last memory, h4, sums up the whole sentence.', 24, { tone: 'ghost', keys: enter(24) }),
  ],
  say: [
    [0.3, 'Here is a recurrent neural network, or RNN, reading a sentence.'],
    [3, 'It reads the first word and builds a small memory, called the hidden state.'],
    [5.5, 'At the next word, it combines that memory with the new word to make an updated memory. And so on, word by word.'],
    [14, 'Each new memory is a function of the old memory and the current word. And the same weights are reused at every step, so it can read a sentence of any length.'],
    [24, 'By the end, the last hidden state sums up the whole sentence, ready to classify it or predict the next word.'],
  ],
};

const fade: Scene = {
  id: 'fade',
  title: 'Fading memory',
  dur: 30,
  actors: [
    chip('s', 60, 80, 1160, 'The keys that I left on the kitchen table yesterday ___ missing.', 'ghost', { size: 24, keys: [...enter(0.3), at(6, { glow: true })] }),
    para('n', 60, 180, 1160, 'To pick “are”, it must remember “keys”, ten words back.', 26, { keys: enter(6) }),
    para('v', 60, 270, 1160, 'Squeezed through many steps, the early words fade: the **vanishing gradient** again.', 26, { tone: 'warn', keys: enter(13) }),
    para('p', 60, 380, 1160, 'Plain RNNs remember roughly the last 10 words well.', 24, { tone: 'ghost', keys: enter(22) }),
  ],
  say: [
    [0.3, 'But there is a problem. The keys that I left on the kitchen table yesterday, blank, missing.'],
    [6, 'To fill in the word are, the network must remember keys, about ten words back.'],
    [13, 'Squeezed through step after step, the early words fade. During training, the gradient shrinks at every step back. It is the vanishing gradient problem again, this time across time.'],
    [22, 'In practice, a plain RNN only remembers the last ten or so words well.'],
  ],
};

const GATES = [
  ['🗑️ forget gate', 'what to drop from memory'],
  ['📥 input gate', 'what new information to store'],
  ['📤 output gate', 'what to reveal at this step'],
] as const;

const lstm: Scene = {
  id: 'lstm',
  title: 'LSTM: memory with gates',
  dur: 38,
  actors: [
    panel('c', 60, 70, 1160, 110, 'Cell state: a conveyor belt that carries memory forward', { tone: 'ok', keys: enter(0.3) }),
    ...GATES.flatMap(([g, d], k) => [
      chip(`g${k}`, 60 + k * 400, 220, 360, g, 'info', { size: 24, keys: enter(8 + k * 5) }),
      txt(`d${k}`, 60 + k * 400, 290, 360, d, 22, { tone: 'ghost', keys: enter(8.3 + k * 5) }),
    ]),
    para('p', 60, 380, 1160, 'The gates are small learned networks, so the LSTM learns what to keep for hundreds of steps.', 24, { keys: enter(24) }),
    para('q', 60, 470, 1160, 'The GRU is a simpler version with two gates.', 22, { tone: 'ghost', keys: enter(31) }),
  ],
  say: [
    [0.3, 'The fix, from 1997, is the long short term memory network, or LSTM. It adds a cell state: a conveyor belt that carries memory forward almost untouched.'],
    [8, 'Three gates control the belt. The forget gate decides what to drop.'],
    [13, 'The input gate decides what new information to store.'],
    [18, 'And the output gate decides what to reveal at this step.'],
    [24, 'Each gate is a small learned network, so the LSTM learns for itself what is worth keeping, for hundreds of steps.'],
    [31, 'The GRU is a popular simpler version, with just two gates.'],
  ],
};

const uses: Scene = {
  id: 'uses',
  title: 'What they powered',
  dur: 26,
  actors: [
    chip('u1', 60, 80, 1160, '🌍 translation: Google Translate switched to LSTMs in 2016', 'info', { size: 24, keys: enter(0.3) }),
    chip('u2', 60, 160, 1160, '🎙️ speech recognition in phone assistants', 'info', { size: 24, keys: enter(7) }),
    chip('u3', 60, 240, 1160, '⌨️ next-word suggestions on keyboards', 'info', { size: 24, keys: enter(11) }),
    chip('u4', 60, 320, 1160, '📈 forecasting prices, sensors and demand', 'info', { size: 24, keys: enter(15) }),
  ],
  say: [
    [0.3, 'LSTMs powered a decade of progress. In 2016, Google Translate switched to them, and quality jumped overnight.'],
    [7, 'They ran speech recognition in phone assistants.'],
    [11, 'They suggested the next word on your keyboard.'],
    [15, 'And they are still used to forecast prices, sensor readings and demand.'],
  ],
};

const next: Scene = {
  id: 'next',
  title: 'Why transformers took over',
  dur: 32,
  actors: [
    panel('r', 60, 80, 560, 250, 'RNN', { tone: 'warn', keys: enter(0.3) }),
    para('rt', 90, 150, 500, 'Reads word by word.\nWord 500 waits for 499.\nHard to use many GPUs.', 24, { keys: enter(0.8) }),
    panel('t', 660, 80, 560, 250, 'Transformer', { tone: 'ok', keys: enter(10) }),
    para('tt', 690, 150, 500, 'Reads every word at once.\nAttention links any two words directly.\nScales to huge data.', 24, { keys: enter(10.5) }),
    para('p', 60, 370, 1160, 'Recurrence is back in new forms, like state-space models, for very long inputs.', 24, { tone: 'ghost', keys: enter(23) }),
  ],
  say: [
    [0.3, 'So why do chatbots not use RNNs? Because an RNN must read word by word. Word five hundred has to wait for word four hundred and ninety nine, so it is hard to spread the work across many GPUs.'],
    [10, 'Transformers, from 2017, read every word at once, and attention links any two words directly, however far apart. That let them train on vastly more data.'],
    [23, 'But the idea of a running memory is coming back, in new designs like state space models, which handle very long inputs efficiently.'],
  ],
};

const recap = recapScene(
  [
    'Order matters for text, speech and time series',
    'An RNN reads step by step, carrying a hidden state',
    'Plain RNNs forget: vanishing gradients over time',
    'LSTMs add a cell state and three gates',
    'They powered translation, speech and keyboards',
    'Transformers read everything at once, so they won',
  ],
  [
    'Order matters for text, speech and anything over time.',
    'An RNN reads one step at a time, carrying a hidden state forward.',
    'Plain RNNs forget, because gradients vanish over many steps.',
    'LSTMs add a cell state, with gates that decide what to keep.',
    'They powered translation, speech recognition and keyboard suggestions.',
    'And transformers took over, because they read everything at once.',
  ],
  'Next: how AI can also create images, starting from noise.',
);

const spec: ExplainerSpec = {
  slug: 'rnns',
  title: 'Networks With Memory',
  subtitle: 'RNNs and LSTMs',
  scenes: [intro, order, loop, fade, lstm, uses, next, recap],
};
export default spec;
