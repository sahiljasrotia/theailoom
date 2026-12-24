import { at, enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * How an LLM is trained: pretraining on next-token prediction, what a base model does, supervised
 * fine-tuning, preference tuning (RLHF / DPO), reinforcement learning with verifiable rewards, and
 * cheap fine-tuning with LoRA.
 */

const intro = introScene(
  'How an LLM Is Trained',
  'from raw text to assistant',
  'Pretraining · fine-tuning · RLHF · reasoning · LoRA',
  '📚 🎓 👍 🧮',
  [
    [0.4, 'How does a pile of text become a helpful assistant? It happens in stages. Here they are, in about five minutes.'],
    [5.5, 'First the model reads, then it is taught to answer, then it is tuned towards answers people prefer.'],
  ],
);

const STAGES = [
  { t: 'Pretraining', s: 'trillions of tokens', tone: 'b' as const },
  { t: 'Fine-tuning', s: 'example conversations', tone: 'info' as const },
  { t: 'Preference tuning', s: 'better vs worse', tone: 'a' as const },
  { t: 'RL on tasks', s: 'checkable answers', tone: 'ok' as const },
];

const pipeline: Scene = {
  id: 'pipeline',
  title: 'The four stages',
  dur: 26,
  actors: [
    ...STAGES.map((s, k) => box(`s${k}`, 40 + k * 310, 160, 270, 140, s.t, { tone: s.tone, sub: s.s, size: 26, keys: enter(0.4 + k * 4) })),
    ...[0, 1, 2].map((k) => arrow(`a${k}`, 314 + k * 310, 230, 346 + k * 310, 230, { keys: drawIn(3.5 + k * 4, 0.4) })),
    para('p', 40, 380, 1200, 'Stage one costs the most by far. The later stages are smaller, but they shape how the model behaves.', 26, { tone: 'ghost', keys: enter(18) }),
  ],
  say: [
    [0.4, 'Modern chat models go through four stages. First, pretraining on a huge amount of text.'],
    [4.4, 'Then fine-tuning on example conversations.'],
    [8.4, 'Then preference tuning, which teaches it which answers people like better.'],
    [12.4, 'And, for reasoning models, reinforcement learning on problems with checkable answers.'],
    [18, 'Pretraining costs by far the most. The later stages are smaller, but they shape how the model behaves.'],
  ],
};

const pretrain: Scene = {
  id: 'pretrain',
  title: 'Pretraining: guess the next token',
  dur: 44,
  actors: [
    code('c', 60, 80, 1160, 170, 'The capital of France is  ___\n\nmodel guesses:  Paris 0.62 · a 0.11 · located 0.07 · …\nreal next token:  Paris   →  small loss, small nudge', {
      size: 26,
      keys: [...enter(0.3), at(6, { hl: 2 }), at(11, { hl: 3 })],
    }),
    chip('d1', 60, 300, 360, '📚 books, web, code', 'info', { keys: enter(17) }),
    chip('d2', 460, 300, 360, '🔢 ~15 trillion tokens', 'info', { keys: enter(20) }),
    chip('d3', 860, 300, 360, '🖥️ thousands of GPUs', 'info', { keys: enter(23) }),
    para('p', 60, 400, 1160, 'No labels needed: the text itself is the answer key. To predict well, the model has to pick up grammar, facts and some reasoning.', 26, {
      keys: enter(28),
    }),
  ],
  say: [
    [0.3, 'Pretraining has one task: guess the next token. Show the model, the capital of France is, and hide the rest.'],
    [6, 'It outputs a probability for every token in its vocabulary.'],
    [11, 'Then we reveal the real next token. If the model gave it a low probability, the loss is high, and backpropagation nudges every weight a little.'],
    [17, 'Repeat that on books, web pages and code.'],
    [20, 'Around fifteen trillion tokens for a large modern model.'],
    [23, 'On thousands of GPUs, for weeks or months.'],
    [28, 'No one has to label anything: the text is its own answer key. And to predict text well, the model has to pick up grammar, facts and some reasoning.'],
  ],
};

const base: Scene = {
  id: 'base',
  title: 'The base model',
  dur: 30,
  actors: [
    chip('q', 60, 100, 1160, 'You: What is the capital of France?', 'ghost', { keys: enter(0.3) }),
    box('b', 60, 190, 1160, 120, 'What is the capital of Germany? What is the capital of Italy? …', { tone: 'warn', size: 26, sub: 'base model: continues the pattern', keys: enter(4) }),
    para('p', 60, 370, 1160, 'It has read millions of quiz pages, so a list of questions is a likely continuation. It knows the answer, but it was never taught to **answer**.', 26, {
      keys: enter(12),
    }),
  ],
  say: [
    [0.3, 'The result is a base model. Ask it a question, and something odd happens.'],
    [4, 'It might reply with more questions. It is not answering: it is continuing a document that looks like a quiz.'],
    [12, 'It knows that Paris is the capital, but it was only ever trained to continue text. It has to be taught to be an assistant.'],
  ],
};

const sft: Scene = {
  id: 'sft',
  title: 'Supervised fine-tuning',
  dur: 34,
  actors: [
    code('c', 60, 80, 1160, 200, '<user>  Explain photosynthesis to a 10-year-old.\n<assistant>  Plants make their own food from sunlight…\n\n<user>  Fix this Python error: …\n<assistant>  The list is empty, so index 0 …', {
      size: 24,
      keys: enter(0.3),
    }),
    chip('n', 60, 320, 560, 'tens of thousands of examples', 'info', { keys: enter(8) }),
    chip('w', 660, 320, 560, 'same next-token training', 'b', { keys: enter(13) }),
    para('p', 60, 420, 1160, 'The model learns the format and tone of a helpful answer. It learns very few new facts here.', 26, { tone: 'ok', keys: enter(19) }),
  ],
  say: [
    [0.3, 'So people write example conversations: a user asks something, and an ideal assistant reply follows.'],
    [8, 'Tens of thousands of them, covering explaining, coding, summarising and politely refusing.'],
    [13, 'Training is the same next-token guessing, but only on these conversations. This is called supervised fine-tuning.'],
    [19, 'The model learns the format and tone of a helpful answer. It learns very few new facts here: those came from pretraining.'],
  ],
};

const prefs: Scene = {
  id: 'prefs',
  title: 'Preference tuning',
  dur: 44,
  actors: [
    box('ra', 60, 90, 540, 120, 'Answer A', { tone: 'ok', sub: 'clear, correct, polite', keys: [...enter(0.3), at(5, { badge: '👍' })] }),
    box('rb', 680, 90, 540, 120, 'Answer B', { tone: 'bad', sub: 'rambling, slightly wrong', keys: [...enter(0.3), at(5, { badge: '👎' })] }),
    arrow('a1', 640, 216, 640, 270, { keys: drawIn(9) }),
    box('rm', 360, 276, 560, 90, 'reward model: scores any answer', { tone: 'a', size: 24, keys: enter(9.5) }),
    arrow('a2', 640, 372, 640, 420, { keys: drawIn(16) }),
    box('pp', 260, 426, 760, 90, 'tune the chat model to score higher (PPO)', { tone: 'b', size: 24, keys: enter(16.5) }),
    txt('dpo', 60, 540, 1160, 'Shortcut: DPO learns from the 👍/👎 pairs directly, without a reward model.', 22, { tone: 'ghost', keys: enter(27) }),
  ],
  say: [
    [0.3, 'Next, preferences. The model writes two answers to the same question, and a person picks the better one.'],
    [5, 'This one is clear and correct. That one rambles. Collect many thousands of these choices.'],
    [9, 'A second model, the reward model, learns from them to give any answer a score.'],
    [16, 'Then reinforcement learning, usually an algorithm called PPO, nudges the chat model towards answers with higher scores. This is RLHF: reinforcement learning from human feedback.'],
    [27, 'A popular shortcut called DPO skips the reward model and learns from the pairs directly.'],
  ],
};

const reason: Scene = {
  id: 'reason',
  title: 'Learning to reason',
  dur: 40,
  actors: [
    chip('p', 60, 90, 1160, 'Problem: 17 × 24 = ?', 'ghost', { keys: enter(0.3) }),
    ...[0, 1, 2, 3].map((k) =>
      box(`t${k}`, 60 + k * 295, 180, 270, 130, `attempt ${k + 1}`, {
        tone: k === 1 || k === 3 ? 'ok' : 'bad',
        sub: k === 1 || k === 3 ? '… = 408 ✓' : k === 0 ? '… = 398 ✗' : '… = 418 ✗',
        size: 24,
        keys: enter(4 + k * 0.6),
      }),
    ),
    para('g', 60, 360, 1160, 'Reward the correct attempts, penalise the wrong ones, compared with the group average (GRPO).', 26, { keys: enter(12) }),
    panel('pn', 60, 440, 1160, 130, 'Result', { tone: 'ok', keys: enter(22) }),
    para('pt', 90, 495, 1100, 'Longer, careful “thinking” before answering, which checks its own work, emerges by itself.', 24, { keys: enter(22.5) }),
  ],
  say: [
    [0.3, 'Reasoning models add one more stage. Give the model problems whose answers a program can check, like maths or code with tests.'],
    [4, 'Let it try several times. Some attempts are right, some are wrong.'],
    [12, 'Reward the right ones and penalise the wrong ones, compared with the group average. DeepSeek-R1 used this method, called GRPO.'],
    [22, 'Nobody writes out how to think. But over many rounds, the model learns to reason step by step and check its own work, because that is what earns the reward.'],
  ],
};

const lora: Scene = {
  id: 'lora',
  title: 'Fine-tuning your own model',
  dur: 34,
  actors: [
    box('big', 60, 100, 520, 260, 'frozen model', { tone: 'ghost', sub: 'billions of weights, unchanged', keys: enter(0.3) }),
    txt('plus', 600, 200, 80, '+', 60, { keys: enter(7) }),
    box('ad', 700, 160, 300, 140, 'LoRA adapter', { tone: 'ok', sub: '~0.1% extra weights', keys: enter(7) }),
    chip('u1', 60, 420, 360, '🎯 your tone or format', 'info', { keys: enter(15) }),
    chip('u2', 460, 420, 360, '🏷️ a narrow task', 'info', { keys: enter(17) }),
    chip('u3', 860, 420, 360, '📄 new facts? use RAG', 'warn', { keys: enter(20) }),
  ],
  say: [
    [0.3, 'Can you fine-tune a model yourself? Yes, without retraining all its weights.'],
    [7, 'LoRA freezes the original model and trains a small adapter beside it, often a tenth of a percent of the size. One GPU can be enough.'],
    [15, 'It works well for a house style or format, or for a narrow task like classifying tickets.'],
    [20, 'But to give a model new or changing facts, retrieval, or RAG, is usually cheaper and more reliable than fine-tuning.'],
  ],
};

const recap = recapScene(
  [
    'Pretraining: guess the next token, trillions of times',
    'A base model continues text; it does not answer',
    'Fine-tuning on example chats makes an assistant',
    'Preferences (RLHF, DPO) make it more helpful',
    'RL on checkable tasks teaches reasoning',
    'LoRA: cheap fine-tuning of a small adapter',
  ],
  [
    'Pretraining means guessing the next token, trillions of times.',
    'That gives a base model, which continues text but does not answer.',
    'Fine-tuning on example conversations turns it into an assistant.',
    'Preference tuning with RLHF or DPO makes it more helpful.',
    'Reinforcement learning on checkable problems teaches reasoning.',
    'And LoRA lets you fine-tune cheaply with a small adapter.',
  ],
  'Next: what happens when a trained model meets real-world data.',
  4,
);

const spec: ExplainerSpec = {
  slug: 'llm-training',
  title: 'How an LLM Is Trained',
  subtitle: 'from raw text to assistant',
  scenes: [intro, pipeline, pretrain, base, sft, prefs, reason, lora, recap],
};
export default spec;
