import { enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * MLOps: the notebook-to-production gap, versioning and experiment tracking, the automated pipeline,
 * deployment patterns (batch, API, shadow, canary), drift and monitoring, and LLMOps.
 */

const intro = introScene(
  'From Notebook to Production',
  'MLOps',
  'Versioning · pipelines · deploying · monitoring',
  '📓 ⚙️ 🚀 📡',
  [
    [0.4, 'A model that works in a notebook is maybe a tenth of the job.'],
    [4.5, 'MLOps is the rest: getting models into production and keeping them working. Here it is, in about four minutes.'],
  ],
);

const PARTS = ['data pipelines', 'feature checks', 'serving', 'monitoring', 'retraining', 'access & logs'];

const gap: Scene = {
  id: 'gap',
  title: 'The model is the small part',
  dur: 28,
  actors: [
    box('m', 490, 230, 300, 100, 'model code', { tone: 'a', size: 26, keys: enter(0.3) }),
    ...PARTS.map((p, k) =>
      chip(`p${k}`, k < 3 ? 60 + k * 410 : 60 + (k - 3) * 410, k < 3 ? 90 : 380, 340, p, 'ghost', { size: 24, keys: enter(5 + k * 1.2) }),
    ),
    para('p', 60, 480, 1160, 'Most real ML work is everything around the model.', 26, { keys: enter(15) }),
  ],
  say: [
    [0.3, 'Here is the model code: the part you wrote in a notebook.'],
    [5, 'In production, it is surrounded by much more: pipelines that fetch and clean data, checks on that data, a service that answers requests, monitoring, retraining, access control and logging.'],
    [15, 'A famous Google paper made this point: most real machine learning work is everything around the model.'],
  ],
};

const track: Scene = {
  id: 'track',
  title: 'Version everything',
  dur: 32,
  actors: [
    chip('v1', 60, 80, 270, '💻 code', 'info', { keys: enter(0.3) }),
    chip('v2', 357, 80, 270, '🗃️ data', 'info', { keys: enter(2) }),
    chip('v3', 654, 80, 270, '⚙️ settings', 'info', { keys: enter(3.5) }),
    chip('v4', 950, 80, 270, '🧠 model', 'info', { keys: enter(5) }),
    para('q', 60, 180, 1160, '“Which data and settings made the model that is live right now?”', 26, { keys: enter(9) }),
    panel('t', 60, 260, 1160, 200, 'Experiment tracking', { tone: 'ok', keys: enter(16) }),
    para('tt', 90, 330, 1100, 'Every training run logged: inputs, settings, scores, and the model file.\nTools: MLflow, Weights & Biases.', 24, { keys: enter(16.5) }),
  ],
  say: [
    [0.3, 'In normal software you version the code. In machine learning you must version the code, the data, the settings, and the trained model.'],
    [9, 'Because one day someone will ask: which data and which settings made the model that is live right now? You need an answer.'],
    [16, 'Experiment tracking logs every training run: its data, settings, scores and model file. Tools like MLflow and Weights and Biases do this.'],
  ],
};

const STEPS = ['new data', 'validate', 'train', 'evaluate', 'register', 'deploy'];

const pipeline: Scene = {
  id: 'pipeline',
  title: 'An automated pipeline',
  dur: 32,
  actors: [
    ...STEPS.map((s, k) => box(`s${k}`, 40 + k * 205, 120, 175, 90, s, { tone: k === 3 ? 'warn' : 'b', size: 22, keys: enter(0.5 + k * 2) })),
    ...[0, 1, 2, 3, 4].map((k) => arrow(`a${k}`, 217 + k * 205, 165, 243 + k * 205, 165, { keys: drawIn(2.3 + k * 2, 0.3) })),
    txt('g', 655, 225, 175, 'better than live?', 20, { tone: 'warn', keys: enter(14) }),
    para('p', 60, 320, 1160, 'Automated end to end, so retraining is a button press, not a week of work.', 26, { keys: enter(19) }),
    para('q', 60, 410, 1160, 'Bad data is caught at “validate”; worse models are stopped at “evaluate”.', 24, { tone: 'ghost', keys: enter(25) }),
  ],
  say: [
    [0.3, 'The heart of MLOps is a pipeline. New data arrives.'],
    [2.5, 'It is validated: right columns, sensible values, nothing missing.'],
    [4.5, 'The model is trained.'],
    [6.5, 'Then evaluated against the model that is live right now.'],
    [8.5, 'If it is better, it is registered with its version, and deployed.'],
    [14, 'That evaluation step is a gate: only a better model gets through.'],
    [19, 'Because it is all automated, retraining becomes a button press, or a schedule, instead of a week of manual work.'],
    [25, 'Bad data is caught early, and worse models never reach users.'],
  ],
};

const deploy: Scene = {
  id: 'deploy',
  title: 'Deploying safely',
  dur: 34,
  actors: [
    chip('b', 60, 80, 560, '📦 batch: score everything nightly', 'info', { size: 24, keys: enter(0.3) }),
    chip('o', 660, 80, 560, '⚡ online: an API answers live', 'info', { size: 24, keys: enter(5) }),
    chip('sh', 60, 190, 1160, '👻 shadow: the new model runs on real traffic, but its answers are not used', 'ok', { size: 24, keys: enter(11) }),
    chip('ca', 60, 270, 1160, '🐤 canary: send 5% of users to it, then more if all is well', 'ok', { size: 24, keys: enter(18) }),
    chip('rb', 60, 350, 1160, '↩️ rollback: one click back to the last good model', 'ok', { size: 24, keys: enter(25) }),
  ],
  say: [
    [0.3, 'Models are served in two main ways. Batch: score everything once a night, like tomorrow’s product recommendations.'],
    [5, 'Or online: an API that answers each request in milliseconds, like a fraud check at checkout.'],
    [11, 'New models are rolled out carefully. In shadow mode, the new model sees real traffic, but its answers are only logged and compared, never used.'],
    [18, 'A canary release sends a small slice of users, say five percent, to the new model, and widens it if all looks well.'],
    [25, 'And if anything goes wrong, you roll back to the last good model in one step.'],
  ],
};

const drift: Scene = {
  id: 'drift',
  title: 'Models decay',
  dur: 34,
  actors: [
    panel('d', 60, 80, 560, 260, 'Data drift', { tone: 'warn', keys: enter(0.3) }),
    para('dt', 90, 150, 500, 'The inputs change.\n\nA new phone model, a new country, a new kind of customer.', 24, { keys: enter(0.8) }),
    panel('c', 660, 80, 560, 260, 'Concept drift', { tone: 'bad', keys: enter(9) }),
    para('ct', 690, 150, 500, 'What the inputs mean changes.\n\n2020: shopping habits flipped overnight.', 24, { keys: enter(9.5) }),
    para('m', 60, 380, 1160, 'Monitor inputs, outputs and accuracy; alert on change; retrain.', 26, { tone: 'ok', keys: enter(20) }),
  ],
  say: [
    [0.3, 'Unlike normal code, models get worse over time, even if nobody touches them. Data drift: the inputs change. A new phone model, a new country, a new kind of customer.'],
    [9, 'Concept drift: the meaning changes. In 2020, shopping habits flipped almost overnight, and many demand forecasts broke.'],
    [20, 'So you monitor the inputs, the outputs, and real accuracy when the true answers arrive. Alert when they shift, and retrain.'],
  ],
};

const llmops: Scene = {
  id: 'llmops',
  title: 'And for LLM apps',
  dur: 28,
  actors: [
    chip('l1', 60, 80, 1160, '📝 version prompts like code', 'info', { size: 24, keys: enter(0.3) }),
    chip('l2', 60, 160, 1160, '🧪 run the eval set before every release', 'info', { size: 24, keys: enter(5) }),
    chip('l3', 60, 240, 1160, '🔍 trace each request: prompt, retrieved docs, tool calls, answer', 'info', { size: 24, keys: enter(10) }),
    chip('l4', 60, 320, 1160, '💸 track cost and speed per request', 'info', { size: 24, keys: enter(17) }),
  ],
  say: [
    [0.3, 'LLM apps need the same discipline, sometimes called LLMOps. Version your prompts like code.'],
    [5, 'Run your eval set before every release.'],
    [10, 'Trace each request: the prompt, the documents retrieved, the tool calls, and the final answer, so you can debug what went wrong.'],
    [17, 'And track the cost and speed of every request, because both can creep up quietly.'],
  ],
};

const recap = recapScene(
  [
    'The model is a small part of a production system',
    'Version code, data, settings and models',
    'Automate: validate → train → evaluate → deploy',
    'Roll out with shadow and canary; keep rollback ready',
    'Models drift: monitor, alert, retrain',
    'LLM apps: version prompts, run evals, trace requests',
  ],
  [
    'The model is only a small part of a production system.',
    'Version the code, the data, the settings and the models.',
    'Automate the pipeline: validate, train, evaluate, then deploy.',
    'Roll out with shadow and canary releases, and keep rollback ready.',
    'Models drift, so monitor them, alert on change, and retrain.',
    'And for LLM apps: version prompts, run evals, and trace every request.',
  ],
  'Next: how we keep AI safe.',
);

const spec: ExplainerSpec = {
  slug: 'mlops',
  title: 'From Notebook to Production',
  subtitle: 'MLOps',
  scenes: [intro, gap, track, pipeline, deploy, drift, llmops, recap],
};
export default spec;
