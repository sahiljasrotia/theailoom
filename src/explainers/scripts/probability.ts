import { at, enter, type ExplainerSpec } from '../engine';
import { box, chip, code, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * Probability and statistics for ML: models as uncertainty machines, conditional probability with a
 * spam example, base rates (the medical test), the normal distribution, samples and noise, and where
 * it all shows up inside ML (softmax, cross-entropy, sampling).
 */

const intro = introScene(
  'Probability & Statistics',
  'the maths of uncertainty',
  'Chances · conditions · base rates · bell curves',
  '🎲 📊 🔔 🧮',
  [
    [0.4, 'Every prediction a model makes is really a guess with a confidence attached.'],
    [5, 'Here is the probability and statistics you need to understand machine learning, in about four minutes.'],
  ],
);

const why: Scene = {
  id: 'why',
  title: 'Models deal in chances',
  dur: 26,
  actors: [
    chip('c1', 60, 80, 1160, '🌧️ weather app: 80% chance of rain', 'info', { keys: enter(0.3) }),
    chip('c2', 60, 160, 1160, '📧 spam filter: 0.97 spam', 'info', { keys: enter(4) }),
    chip('c3', 60, 240, 1160, '💬 chatbot: next word “Paris” 92%', 'info', { keys: enter(8) }),
    para('p', 60, 350, 1160, 'Probability: a number from **0** (impossible) to **1** (certain).', 26, { keys: enter(13) }),
    para('s', 60, 430, 1160, 'Statistics: learning those numbers from data.', 26, { tone: 'ghost', keys: enter(19) }),
  ],
  say: [
    [0.3, 'A weather app says eighty percent chance of rain.'],
    [4, 'A spam filter says this email is zero point nine seven spam.'],
    [8, 'A chatbot thinks the next word is Paris, with ninety two percent probability.'],
    [13, 'Probability is a number from zero, impossible, to one, certain.'],
    [19, 'And statistics is how we learn those numbers from data.'],
  ],
};

const cond: Scene = {
  id: 'cond',
  title: 'Conditional probability',
  dur: 34,
  actors: [
    chip('all', 60, 70, 1160, '100 emails: 30 spam, 70 normal', 'ghost', { keys: enter(0.3) }),
    code('t', 60, 160, 1160, 150, '                 contains “free”     doesn’t\nspam (30)              24                6\nnormal (70)             7               63', {
      size: 24,
      keys: [...enter(5), at(12, { hl: 1 })],
    }),
    para('q', 60, 350, 1160, 'Given the email says “free”, how likely is it spam?', 26, { keys: enter(16) }),
    chip('a', 60, 430, 1160, '24 ÷ (24 + 7) ≈ 77%   (up from 30% before we looked)', 'ok', { keys: enter(21) }),
  ],
  say: [
    [0.3, 'Take one hundred emails. Thirty are spam, so before reading anything, the chance of spam is thirty percent.'],
    [5, 'Now count which ones contain the word free.'],
    [12, 'Twenty four spam emails do, and only seven normal ones.'],
    [16, 'So if an email says free, how likely is it to be spam?'],
    [21, 'Twenty four out of thirty one: about seventy seven percent. That is conditional probability: the chance of something, given what you have seen. Evidence updates your belief.'],
  ],
};

const base: Scene = {
  id: 'base',
  title: 'Don’t forget the base rate',
  dur: 38,
  actors: [
    box('test', 60, 80, 1160, 120, 'A test that is 99% accurate', { tone: 'b', sub: 'for a disease 1 in 1,000 people have', keys: enter(0.3) }),
    chip('sick', 60, 240, 560, '1 sick → test says yes', 'bad', { size: 24, keys: enter(8) }),
    chip('fp', 660, 240, 560, '999 healthy → ~10 false yes', 'warn', { size: 24, keys: enter(13) }),
    para('res', 60, 340, 1160, 'You test positive. Chance you are sick: 1 ÷ 11 ≈ **9%**, not 99%.', 26, { keys: enter(20) }),
    para('p', 60, 430, 1160, 'Rare things stay rare: always start from how common something is.', 24, { tone: 'ghost', keys: enter(29) }),
  ],
  say: [
    [0.3, 'Here is a classic trap. A test is ninety nine percent accurate, for a disease that one in a thousand people have.'],
    [8, 'Test a thousand people. The one sick person tests positive.'],
    [13, 'But of the nine hundred and ninety nine healthy people, one percent also test positive. That is about ten false alarms.'],
    [20, 'So if you test positive, the chance you are actually sick is one in eleven. About nine percent, not ninety nine.'],
    [29, 'This is Bayes’ rule in action. Rare things stay rare, so always start from how common something is.'],
  ],
};

const normal: Scene = {
  id: 'normal',
  title: 'The bell curve',
  dur: 34,
  actors: [
    txt('bell', 60, 80, 560, '🔔', 120, { keys: enter(0.3) }),
    para('m', 660, 90, 560, '**mean**: the centre\nheights: 170 cm', 26, { keys: enter(4) }),
    para('sd', 660, 200, 560, '**standard deviation**: the typical spread\nheights: 7 cm', 26, { keys: enter(10) }),
    code('r', 60, 320, 1160, 110, '68% of people: 163 to 177 cm   (within 1 spread)\n95% of people: 156 to 184 cm   (within 2)', { size: 24, keys: enter(17) }),
    para('p', 60, 470, 1160, 'Two numbers describe a whole pile of data.', 24, { tone: 'ghost', keys: enter(26) }),
  ],
  say: [
    [0.3, 'Measure lots of natural things, like people’s heights, and they pile up in a bell shape, called the normal distribution.'],
    [4, 'The mean is the centre. Say, one hundred and seventy centimetres.'],
    [10, 'The standard deviation is the typical spread. Say, seven centimetres.'],
    [17, 'About sixty eight percent of people fall within one spread of the mean, and ninety five percent within two.'],
    [26, 'So just two numbers can describe a whole pile of data. Models use this to spot what is normal and what is unusual.'],
  ],
};

const samples: Scene = {
  id: 'samples',
  title: 'Samples and noise',
  dur: 32,
  actors: [
    panel('s', 60, 80, 560, 260, '50 users', { tone: 'warn', keys: enter(0.3) }),
    para('st', 90, 150, 500, 'new button: 52% clicks\nold button: 48% clicks\n\ncould easily be luck', 24, { keys: enter(0.8) }),
    panel('l', 660, 80, 560, 260, '50,000 users', { tone: 'ok', keys: enter(9) }),
    para('lt', 690, 150, 500, 'new button: 52% clicks\nold button: 48% clicks\n\nalmost certainly real', 24, { keys: enter(9.5) }),
    para('p', 60, 380, 1160, 'Bigger samples mean less noise. Small differences need lots of data to trust.', 26, { keys: enter(19) }),
  ],
  say: [
    [0.3, 'Statistics also tells you when to trust a result. Test a new button with fifty users: fifty two percent click it, against forty eight for the old one. With so few users, that could easily be luck.'],
    [9, 'Get the same result from fifty thousand users, and it is almost certainly real.'],
    [19, 'Bigger samples mean less noise. This is why small differences need lots of data before you trust them, and why models need lots of examples.'],
  ],
};

const inml: Scene = {
  id: 'inml',
  title: 'Where it shows up in ML',
  dur: 32,
  actors: [
    chip('a', 60, 80, 1160, '📤 outputs: softmax turns scores into probabilities', 'info', { size: 24, keys: enter(0.3) }),
    chip('b', 60, 160, 1160, '📉 training: cross-entropy loss punishes confident mistakes', 'info', { size: 24, keys: enter(7) }),
    chip('c', 60, 240, 1160, '🎲 generation: chatbots sample the next word from probabilities', 'info', { size: 24, keys: enter(14) }),
    chip('d', 60, 320, 1160, '🧪 evaluation: is the improvement real, or noise?', 'info', { size: 24, keys: enter(20) }),
    para('p', 60, 430, 1160, 'Machine learning is statistics at a huge scale.', 26, { tone: 'ghost', keys: enter(25) }),
  ],
  say: [
    [0.3, 'You will meet these ideas everywhere. A classifier’s softmax turns raw scores into probabilities that add up to one.'],
    [7, 'Training uses cross entropy loss, which punishes a model hardest when it is confident and wrong.'],
    [14, 'Chatbots generate text by sampling the next word from a probability distribution.'],
    [20, 'And evaluation asks the statistician’s question: is this improvement real, or just noise?'],
    [25, 'In a sense, machine learning is statistics, at a huge scale.'],
  ],
};

const recap = recapScene(
  [
    'Probability: 0 = impossible, 1 = certain',
    'Conditional: evidence updates the odds',
    'Base rates: rare things stay rare',
    'Normal curve: mean and spread',
    'Bigger samples, less noise',
    'Softmax, cross-entropy and sampling all use it',
  ],
  [
    'Probability runs from zero, impossible, to one, certain.',
    'Conditional probability updates the odds when you see evidence.',
    'Always remember the base rate: rare things stay rare.',
    'The normal curve is described by its mean and its spread.',
    'Bigger samples mean less noise.',
    'And softmax, cross entropy and sampling all build on these ideas.',
  ],
  'Next, find out how a machine actually learns.',
);

const spec: ExplainerSpec = {
  slug: 'probability',
  title: 'Probability & Statistics',
  subtitle: 'the maths of uncertainty',
  scenes: [intro, why, cond, base, normal, samples, inml, recap],
};
export default spec;
