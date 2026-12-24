import { at, enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * How AI makes images: generating vs recognising, the forward noising process, learning to predict
 * noise, generating by denoising step by step, steering with text (guidance), latent diffusion,
 * and the other generative families.
 */

const intro = introScene(
  'How AI Makes Images',
  'diffusion: art from noise',
  'Add noise · learn to remove it · steer with text · latents',
  '🎨 🌫️ ✨ 🖼️',
  [
    [0.4, 'Type a sentence, and seconds later you get a picture that never existed. How?'],
    [5, 'Most image generators use one surprising trick: they learn to remove noise. About four minutes.'],
  ],
);

const gen: Scene = {
  id: 'gen',
  title: 'Recognising vs creating',
  dur: 30,
  actors: [
    panel('l', 60, 80, 560, 280, 'Recognise', { tone: 'info', keys: enter(0.3) }),
    para('lt', 90, 150, 500, '🖼️ photo  →  “cat, 92%”\n\nMany numbers in, one answer out.', 26, { keys: enter(0.8) }),
    panel('r', 660, 80, 560, 280, 'Create', { tone: 'a', keys: enter(7) }),
    para('rt', 690, 150, 500, '“a cat in a spacesuit”  →  🖼️\n\nOne idea in, a million numbers out.', 26, { keys: enter(7.5) }),
    para('p', 60, 410, 1160, 'Generating is harder: there is no single right answer, and every pixel must fit with every other.', 26, { tone: 'ghost', keys: enter(15) }),
  ],
  say: [
    [0.3, 'The networks we have seen so far recognise things: a photo goes in, a label comes out.'],
    [7, 'A generative model goes the other way: a short description goes in, and a million pixel values come out.'],
    [15, 'That is much harder. There is no single right answer, and every pixel has to fit with all the others.'],
  ],
};

const STEPS = ['🐱', '🐱', '░', '▒', '▓'];
const forward: Scene = {
  id: 'forward',
  title: 'Step 1: destroy images with noise',
  dur: 32,
  actors: [
    ...STEPS.map((e, k) =>
      box(`f${k}`, 40 + k * 250, 140, 200, 140, e, { tone: k === 0 ? 'ok' : 'ghost', size: 60, keys: enter(0.5 + k * 2) }),
    ),
    ...['clean', '10% noise', '40% noise', '80% noise', 'pure noise'].map((l, k) => txt(`fl${k}`, 40 + k * 250, 296, 200, l, 22, { tone: 'ghost', keys: enter(0.5 + k * 2) })),
    ...[0, 1, 2, 3].map((k) => arrow(`fa${k}`, 244 + k * 250, 210, 286 + k * 250, 210, { text: '+ noise', keys: drawIn(2 + k * 2, 0.4) })),
    para('p', 40, 370, 1200, 'Easy and free: you can make millions of these noisy examples from any photo collection.', 26, { keys: enter(14) }),
  ],
  say: [
    [0.5, 'Training starts by destroying images. Take a photo and add a little random noise.'],
    [4, 'Then a bit more, and more, over many small steps.'],
    [9, 'Until nothing is left but static.'],
    [14, 'This part needs no learning at all. From any collection of photos, you can make millions of noisy examples, at every noise level.'],
  ],
};

const learn: Scene = {
  id: 'learn',
  title: 'Step 2: learn to predict the noise',
  dur: 36,
  actors: [
    box('in', 60, 120, 280, 160, '▒', { tone: 'ghost', size: 60, keys: enter(0.3) }),
    txt('inl', 60, 296, 280, 'noisy image + step 40', 22, { tone: 'ghost', keys: enter(0.3) }),
    arrow('a1', 346, 200, 434, 200, { keys: drawIn(3) }),
    box('net', 440, 120, 360, 160, 'denoiser network', { tone: 'b', sub: 'usually a U-Net or transformer', size: 26, keys: enter(3.5) }),
    arrow('a2', 806, 200, 894, 200, { keys: drawIn(8) }),
    box('out', 900, 120, 300, 160, '🌫️', { tone: 'a', size: 60, keys: enter(8.5) }),
    txt('outl', 900, 296, 300, 'its guess of the noise', 22, { tone: 'ghost', keys: enter(8.5) }),
    code('loss', 60, 360, 1140, 90, 'loss = how far the guess is from the noise we actually added', { size: 24, keys: enter(15) }),
    para('p', 60, 490, 1140, 'We know the right answer, because we added the noise ourselves.', 26, { tone: 'ok', keys: enter(22) }),
  ],
  say: [
    [0.3, 'Now the learning. Show a network a noisy image, and tell it how noisy it is.'],
    [3.5, 'Its job: look at the mess,'],
    [8, 'and guess exactly which noise was added.'],
    [15, 'Compare the guess with the real noise. The difference is the loss, and backpropagation improves the network.'],
    [22, 'We always know the right answer, because we added the noise ourselves. Repeat that hundreds of millions of times.'],
  ],
};

const REV = ['▓', '▒', '░', '🐈', '🐈'];
const sample: Scene = {
  id: 'sample',
  title: 'Step 3: create by removing noise',
  dur: 34,
  actors: [
    ...REV.map((e, k) =>
      box(`r${k}`, 40 + k * 250, 140, 200, 140, e, {
        tone: k === 4 ? 'ok' : 'ghost',
        size: 60,
        keys: [...enter(0.5 + k * 2.2), ...(k === 4 ? [at(9.5, { glow: true })] : [])],
      }),
    ),
    ...['random noise', 'step 10', 'step 25', 'step 40', 'new image'].map((l, k) => txt(`rl${k}`, 40 + k * 250, 296, 200, l, 22, { tone: 'ghost', keys: enter(0.5 + k * 2.2) })),
    ...[0, 1, 2, 3].map((k) => arrow(`ra${k}`, 244 + k * 250, 210, 286 + k * 250, 210, { text: '− noise', keys: drawIn(2.2 + k * 2.2, 0.4) })),
    para('p', 40, 370, 1200, 'Different starting noise → a different picture. That is why each run gives a new image.', 26, { keys: enter(17) }),
  ],
  say: [
    [0.5, 'To create an image, start from pure random noise.'],
    [2.7, 'Ask the network what noise it sees, and remove a little of it.'],
    [5, 'Repeat, step by step. Shapes appear, then details.'],
    [9.5, 'After twenty to fifty steps, you have a brand new image that was never in the training data.'],
    [17, 'Start from different noise and you get a different picture. That is why every run gives something new.'],
  ],
};

const text: Scene = {
  id: 'text',
  title: 'Steering with words',
  dur: 40,
  actors: [
    chip('pr', 60, 80, 1160, '“a cat in a spacesuit, watercolour”', 'ghost', { keys: enter(0.3) }),
    arrow('a', 640, 140, 640, 190, { keys: drawIn(3) }),
    box('enc', 340, 196, 600, 90, 'text encoder → meaning vectors', { tone: 'info', size: 24, keys: enter(3.5) }),
    arrow('b', 640, 292, 640, 340, { keys: drawIn(8) }),
    box('den', 340, 346, 600, 90, 'every denoising step reads them', { tone: 'b', size: 24, keys: enter(8.5) }),
    txt('cfg', 60, 480, 1160, 'Guidance: push away from the “no prompt” guess, towards the prompt.', 24, { tone: 'ghost', keys: enter(20) }),
  ],
  say: [
    [0.3, 'So far that makes random images. To get the one you asked for, the prompt is turned into vectors by a text encoder.'],
    [8, 'Every denoising step reads those vectors through attention, so the noise is removed in the direction of a cat in a spacesuit, in watercolour.'],
    [20, 'A trick called guidance makes it follow the prompt more closely. At each step, the model also guesses with no prompt, and pushes further away from that guess.'],
  ],
};

const latent: Scene = {
  id: 'latent',
  title: 'Working in a smaller space',
  dur: 32,
  actors: [
    box('px', 60, 120, 300, 200, '1024 × 1024 pixels', { tone: 'ghost', sub: '3 million numbers', size: 24, keys: enter(0.3) }),
    arrow('e', 366, 220, 474, 220, { text: 'encode', keys: drawIn(4) }),
    box('lt', 480, 160, 200, 120, '128 × 128', { tone: 'b', sub: 'latent', size: 24, keys: enter(4.5) }),
    arrow('d', 686, 220, 794, 220, { text: 'decode', keys: drawIn(14) }),
    box('px2', 800, 120, 300, 200, 'final image', { tone: 'ok', size: 26, keys: enter(14.5) }),
    para('p', 60, 380, 1160, 'Denoising happens in the small latent space: about 48 times fewer numbers, so it is far cheaper.', 26, { keys: enter(9) }),
  ],
  say: [
    [0.3, 'Removing noise from millions of pixels, fifty times over, is slow.'],
    [4, 'So most models first compress images into a much smaller grid, called a latent.'],
    [9, 'All the denoising happens there, on about forty eight times fewer numbers. This is latent diffusion, the idea behind Stable Diffusion.'],
    [14, 'At the end, a decoder turns the finished latent back into full pixels.'],
  ],
};

const family: Scene = {
  id: 'family',
  title: 'Other ways to generate',
  dur: 32,
  actors: [
    chip('g', 60, 90, 1160, 'GANs: a forger and a detective compete (sharp, but unstable to train)', 'a', { size: 24, keys: enter(0.3) }),
    chip('v', 60, 170, 1160, 'VAEs: compress and rebuild (the encoder of latent diffusion)', 'info', { size: 24, keys: enter(8) }),
    chip('d', 60, 250, 1160, 'Diffusion: images, video, audio, even protein shapes', 'ok', { size: 24, keys: enter(14) }),
    chip('t', 60, 330, 1160, 'Autoregressive: one token at a time, like an LLM', 'b', { size: 24, keys: enter(20) }),
  ],
  say: [
    [0.3, 'Diffusion was not first. GANs pit a forger network against a detective network. They make sharp images, but they are hard to train.'],
    [8, 'VAEs learn to compress and rebuild. Their encoder is what makes latents.'],
    [14, 'Diffusion now leads for images, and is also used for video, audio and even protein shapes.'],
    [20, 'And some models generate images like text, one token at a time, the way a language model writes.'],
  ],
};

const recap = recapScene(
  [
    'Creating is harder than recognising',
    'Training: add noise, learn to predict it',
    'Generating: start from noise, remove it step by step',
    'Text vectors and guidance steer each step',
    'Latent diffusion works on a compressed image',
  ],
  [
    'Creating an image is harder than recognising one.',
    'Training adds noise to real images and teaches a network to predict it.',
    'Generating starts from pure noise and removes it, step by step.',
    'The prompt, as vectors, plus guidance, steers every step.',
    'And latent diffusion does it all on a compressed image, to save compute.',
  ],
  'Next: how text becomes numbers a network can read.',
);

const spec: ExplainerSpec = {
  slug: 'diffusion',
  title: 'How AI Makes Images',
  subtitle: 'diffusion: art from noise',
  scenes: [intro, gen, forward, learn, sample, text, latent, family, recap],
};
export default spec;
