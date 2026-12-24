import { at, enter, exit, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, reenter, txt, type Scene } from '../kit';

/*
 * Prompt engineering: why vague prompts fail, the parts of a good prompt, examples (few-shot),
 * thinking step by step, structured output, and treating prompts like code you test.
 */

const intro = introScene(
  'Prompt Engineering',
  'asking so the model gets it',
  'Be specific · structure · examples · thinking · formats · testing',
  '✍️ 🎯 🧩 🧪',
  [
    [0.4, 'The same model can give a useless answer or a great one. Often the only difference is the prompt.'],
    [5.5, 'Here is how to write prompts that work, in about four minutes.'],
  ],
);

const vague: Scene = {
  id: 'vague',
  title: 'Vague in, vague out',
  dur: 34,
  actors: [
    chip('v', 60, 90, 1160, '“Write about our product.”', 'bad', { keys: enter(0.3) }),
    para('vr', 60, 170, 1160, '→ 500 generic words, the wrong tone, for nobody in particular.', 26, { tone: 'ghost', keys: enter(4) }),
    code(
      'g',
      60,
      250,
      1160,
      200,
      'Write a 120-word announcement of our new offline mode\nfor existing users of our note-taking app.\nTone: friendly, no hype. End with one line on how to turn it on.',
      { size: 26, keys: enter(11) },
    ),
    para('p', 60, 490, 1160, 'Think of a brilliant new colleague with **zero context**: what would they need to know?', 26, { tone: 'ok', keys: enter(22) }),
  ],
  say: [
    [0.3, 'Start with a vague request: write about our product.'],
    [4, 'You get five hundred generic words, in the wrong tone, aimed at nobody. The model had to guess everything.'],
    [11, 'Now say what you actually want: the topic, who it is for, how long, the tone, and how it should end.'],
    [22, 'A good rule: imagine handing the task to a brilliant new colleague who knows nothing about your project. Write down what they would need.'],
  ],
};

const PARTS = [
  { k: 'Role', v: 'You are a support agent for a bank.', tone: 'a' as const },
  { k: 'Task', v: 'Reply to the customer email below.', tone: 'b' as const },
  { k: 'Context', v: 'Our refund policy: …', tone: 'info' as const },
  { k: 'Rules', v: 'Never promise a date. Under 150 words.', tone: 'warn' as const },
  { k: 'Format', v: 'Greeting, answer, next step.', tone: 'ok' as const },
];

const parts: Scene = {
  id: 'parts',
  title: 'The parts of a good prompt',
  dur: 34,
  actors: PARTS.flatMap((p, k) => [
    chip(`k${k}`, 60, 80 + k * 86, 220, p.k, p.tone, { keys: enter(0.5 + k * 4.5) }),
    para(`v${k}`, 310, 90 + k * 86, 900, p.v, 26, { keys: enter(0.8 + k * 4.5) }),
  ]).concat(para('tip', 60, 512, 1160, 'Long documents first, the question last · wrap each part in <tags>', 24, { tone: 'ghost', keys: enter(23) })),
  say: [
    [0.5, 'Most good prompts have the same parts. A role sets the voice and expertise.'],
    [5, 'The task says exactly what to do.'],
    [9.5, 'Context gives the facts the model cannot know, like your policy or the document to use.'],
    [14, 'Rules set limits: what never to do, and how long.'],
    [18.5, 'And the format says what the answer should look like.'],
    [23, 'Put long documents first and the question last, and wrap each part in clear markers, like tags, so nothing gets mixed up.'],
  ],
};

const shots: Scene = {
  id: 'shots',
  title: 'Show, don’t tell: examples',
  dur: 34,
  actors: [
    code(
      'c',
      60,
      80,
      1160,
      240,
      '“Battery died in a day.”           →  negative · battery\n“Screen is gorgeous.”               →  positive · display\n“Shipping took three weeks.”        →  negative · delivery\n\n“Camera is fine, app keeps crashing.” →  ?',
      { size: 24, keys: [...enter(0.3), at(12, { hl: 4 })] },
    ),
    chip('ans', 60, 350, 1160, '→  mixed · camera, software', 'ok', { keys: enter(16) }),
    para('p', 60, 440, 1160, 'Two to five varied examples fix the format and the labels better than a paragraph of instructions.', 26, { keys: enter(21) }),
  ],
  say: [
    [0.3, 'Often the fastest way to explain what you want is to show it. These three examples are called few-shot prompting.'],
    [12, 'Then give the new case.'],
    [16, 'The model copies the pattern exactly: the same labels, the same layout.'],
    [21, 'Two to five varied examples usually beat a paragraph of instructions. Make them different from each other, so the model does not copy one too closely.'],
  ],
};

const think: Scene = {
  id: 'think',
  title: 'Room to think',
  dur: 34,
  actors: [
    panel('l', 60, 80, 560, 300, 'Answer straight away', { tone: 'bad', keys: enter(0.3) }),
    para('lt', 90, 150, 500, 'A bat and ball cost $1.10. The bat costs $1 more. The ball?\n\n→ “$0.10” ✗', 24, { keys: enter(0.8) }),
    panel('r', 660, 80, 560, 300, 'Think first', { tone: 'ok', keys: enter(9) }),
    para('rt', 690, 150, 500, 'ball = x, bat = x + 1\n2x + 1 = 1.10 → x = 0.05\n\n→ “$0.05” ✓', 24, { keys: enter(9.5) }),
    para('p', 60, 420, 1160, 'Each token the model writes is extra computation. Reasoning models do this thinking on their own.', 26, { tone: 'ghost', keys: enter(19) }),
  ],
  say: [
    [0.3, 'For a tricky question, an instant answer is often wrong. The bat and ball puzzle fools people and models alike.'],
    [9, 'Ask the model to work it out step by step before answering, and it gets it right.'],
    [19, 'Every token the model writes is extra computation it can use. Reasoning models now do this thinking automatically, so for them, just state the problem clearly.'],
  ],
};

const format: Scene = {
  id: 'format',
  title: 'Answers a program can read',
  dur: 30,
  actors: [
    chip('ask', 60, 90, 1160, 'Return JSON with: name, date, amount.', 'info', { keys: enter(0.3) }),
    arrow('a', 640, 150, 640, 200, { keys: drawIn(4) }),
    code('j', 340, 206, 600, 150, '{ "name": "Ana Silva",\n  "date": "2026-03-14",\n  "amount": 129.50 }', { size: 26, keys: enter(4.5) }),
    para('p', 60, 400, 1160, 'Most APIs can **enforce** a schema, so the output always parses. Use that instead of hoping.', 26, { tone: 'ok', keys: enter(13) }),
  ],
  say: [
    [0.3, 'When a program reads the answer, ask for a fixed format, like JSON with named fields.'],
    [4.5, 'The model fills the fields in, and your code can use them directly.'],
    [13, 'Most model APIs can also enforce a schema, called structured output, so the result always parses. Use that rather than just asking nicely.'],
  ],
};

const test: Scene = {
  id: 'test',
  title: 'Treat prompts like code',
  dur: 32,
  actors: [
    box('p1', 60, 120, 260, 110, 'prompt v1', { tone: 'ghost', size: 26, keys: [...enter(0.3), ...exit(10), ...reenter(10.5)] }),
    arrow('a1', 326, 175, 434, 175, { keys: drawIn(1.5, 0.5) }),
    box('t', 440, 120, 360, 110, '30 test cases', { tone: 'info', sub: 'normal + tricky inputs', size: 26, keys: enter(2) }),
    arrow('a2', 806, 175, 914, 175, { keys: drawIn(5, 0.5) }),
    box('s', 920, 120, 300, 110, 'score: 22/30', { tone: 'warn', size: 26, keys: [...enter(5.5), at(14, { text: 'score: 28/30', tone: 'ok' })] }),
    txt('f', 60, 280, 1160, 'look at the failures → fix the prompt → run again', 26, { keys: enter(9) }),
    para('n', 60, 380, 1160, 'Small wording changes can help one case and break another. Only a test set tells you.', 26, { tone: 'ghost', keys: enter(19) }),
  ],
  say: [
    [0.3, 'For anything that matters, treat a prompt like code. Write a set of test inputs, normal ones and tricky ones.'],
    [5.5, 'Run the prompt on all of them and score the answers.'],
    [9, 'Read the failures, change the prompt, and run the tests again.'],
    [14, 'Now it passes twenty-eight out of thirty.'],
    [19, 'A small change in wording can fix one case and quietly break another. Only a test set tells you which.'],
  ],
};

const recap = recapScene(
  [
    'Be specific: who, what, how long, what tone',
    'Role · task · context · rules · format',
    'Show 2–5 varied examples',
    'Let it think step by step on hard problems',
    'Enforce structured output for programs',
    'Test prompts on real cases, then iterate',
  ],
  [
    'Be specific about who it is for, what you want, how long and what tone.',
    'Give a role, the task, context, rules and a format.',
    'Show a few varied examples.',
    'Let the model think step by step on hard problems.',
    'Enforce structured output when a program reads the answer.',
    'And test your prompts on real cases, then improve them.',
  ],
  'Next: how a vector database stores and searches meaning.',
  4,
);

const spec: ExplainerSpec = {
  slug: 'prompt-engineering',
  title: 'Prompt Engineering',
  subtitle: 'asking so the model gets it',
  scenes: [intro, vague, parts, shots, think, format, test, recap],
};
export default spec;
