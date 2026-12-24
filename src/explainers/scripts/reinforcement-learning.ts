import { at, enter, type ExplainerSpec } from '../engine';
import { arrow, box, chip, code, drawIn, introScene, panel, para, recapScene, txt, type Scene } from '../kit';

/*
 * Reinforcement learning: agent and environment, a tiny grid world, delayed reward and Q-values,
 * exploration vs exploitation, deep RL milestones, and reward hacking.
 */

const intro = introScene(
  'Learning by Trial and Error',
  'reinforcement learning',
  'Rewards · values · exploring · deep RL',
  '🕹️ 🏆 🔁 🧭',
  [
    [0.4, 'Nobody gave AlphaGo the right move for every position. It learned by playing, winning and losing.'],
    [5.5, 'That is reinforcement learning. Here is how it works, in about four minutes.'],
  ],
);

const loop: Scene = {
  id: 'loop',
  title: 'Agent and environment',
  dur: 30,
  actors: [
    box('ag', 80, 180, 340, 130, 'agent', { tone: 'b', sub: 'chooses actions', keys: enter(0.3) }),
    box('env', 860, 180, 340, 130, 'environment', { tone: 'info', sub: 'the game or world', keys: enter(4) }),
    arrow('a1', 426, 210, 854, 210, { text: 'action', keys: drawIn(8) }),
    arrow('a2', 854, 285, 426, 285, { text: 'new state + reward', keys: drawIn(11) }),
    para('p', 60, 420, 1160, 'Goal: choose actions that earn the most reward **over time**.', 26, { keys: enter(18) }),
  ],
  say: [
    [0.3, 'Reinforcement learning has two parts. An agent, which chooses what to do.'],
    [4, 'And an environment: a game, a robot’s world, or a website.'],
    [8, 'The agent takes an action.'],
    [11, 'The environment answers with its new state and a reward: a number saying how good that was.'],
    [18, 'There are no right answers to copy. The agent’s goal is to collect as much reward as possible over time, and it learns how by trying.'],
  ],
};

const grid: Scene = {
  id: 'grid',
  title: 'A tiny world',
  dur: 30,
  actors: [
    txt('g', 60, 80, 520, '🤖 ⬜ ⬜ ⬜\n⬜ 🟥 ⬜ 🟥\n⬜ ⬜ ⬜ 🏆', 56, { keys: enter(0.3) }),
    para('r', 660, 100, 560, 'reach 🏆:  +10\nfall in 🟥:  −10\neach step:  −1', 28, { keys: enter(5) }),
    para('p', 60, 380, 1160, 'At first it wanders at random. Each reward or penalty nudges what it tries next.', 24, { keys: enter(13) }),
    chip('done', 60, 480, 1160, 'After a few hundred tries: the shortest safe path, every time ✓', 'ok', { keys: enter(21) }),
  ],
  say: [
    [0.3, 'Here is a tiny world. A robot starts top left. The trophy is bottom right.'],
    [5, 'Reaching the trophy is worth ten points. Falling into a red pit costs ten. And every step costs one, so shorter is better.'],
    [13, 'At first the robot wanders at random and falls into pits a lot. But each reward or penalty nudges what it does next time.'],
    [21, 'After a few hundred tries, it takes the shortest safe path every time. Nobody showed it the way.'],
  ],
};

const value: Scene = {
  id: 'value',
  title: 'Credit for late rewards',
  dur: 38,
  actors: [
    para('late', 60, 70, 1160, 'The hard part: rewards often come **late**. Which move deserves the credit?', 26, { keys: enter(0.3) }),
    code('q', 60, 160, 1160, 200, 'Q(state, action) = expected total future reward\n\nQ(start, right) = 6.2\nQ(start, down)  = 7.1    ← pick the best', {
      size: 24,
      keys: [...enter(10), at(17, { hl: 3 })],
    }),
    para('u', 60, 400, 1160, 'After each step:  Q  ←  reward now + best Q of the next state', 26, { tone: 'info', keys: enter(22) }),
    para('p', 60, 480, 1160, 'Good outcomes slowly flow back to the moves that led to them.', 24, { tone: 'ghost', keys: enter(30) }),
  ],
  say: [
    [0.3, 'The tricky part is that rewards often come late. In chess, you only find out you won at the very end. Which of your forty moves deserves the credit?'],
    [10, 'The answer is to learn values. A Q value estimates the total future reward of taking an action in a state.'],
    [17, 'From the start, going down is worth a little more than going right, so pick down.'],
    [22, 'After each step, the agent updates its estimate: the reward it just got, plus the best value it expects from where it landed.'],
    [30, 'Bit by bit, good outcomes flow back to the moves that led to them.'],
  ],
};

const explore: Scene = {
  id: 'explore',
  title: 'Explore or exploit?',
  dur: 34,
  actors: [
    panel('ex', 60, 80, 560, 280, 'Exploit', { tone: 'a', keys: enter(0.3) }),
    para('ext', 90, 150, 500, 'Do what has worked best so far.\n\n🍕 your usual restaurant', 26, { keys: enter(0.8) }),
    panel('xp', 660, 80, 560, 280, 'Explore', { tone: 'b', keys: enter(8) }),
    para('xpt', 690, 150, 500, 'Try something new.\n\n🍜 the place that just opened', 26, { keys: enter(8.5) }),
    para('p', 60, 400, 1160, '**ε-greedy**: explore, say, 10% of the time, and less as you learn more.', 26, { keys: enter(23) }),
  ],
  say: [
    [0.3, 'Every agent faces a dilemma. Exploit: do what has worked best so far, like going to your usual restaurant.'],
    [8, 'Or explore: try something new, like the place that just opened. It might be better, or worse.'],
    [16, 'Only exploiting, you may never find the best option. Only exploring, you never use what you learned.'],
    [23, 'A common trick, called epsilon greedy, explores a small fraction of the time, say ten percent, and explores less as the agent learns more.'],
  ],
};

const deep: Scene = {
  id: 'deep',
  title: 'Deep reinforcement learning',
  dur: 34,
  actors: [
    para('p', 60, 70, 1160, 'Too many states for a table? A **neural network** estimates the values or picks the actions.', 26, { keys: enter(0.3) }),
    chip('m1', 60, 190, 1160, '2013 · a network learns Atari games from screen pixels', 'info', { keys: enter(8) }),
    chip('m2', 60, 270, 1160, '2016 · AlphaGo beats Lee Sedol at Go', 'info', { keys: enter(14) }),
    chip('m3', 60, 350, 1160, 'robots · chip design · cooling data centres', 'info', { keys: enter(20) }),
    chip('m4', 60, 430, 1160, 'today · RLHF and reasoning training for LLMs', 'ok', { keys: enter(25) }),
  ],
  say: [
    [0.3, 'Real problems have far too many states to keep a table of values. So deep reinforcement learning uses a neural network to estimate them.'],
    [8, 'In 2013, a network learned to play Atari games straight from the screen pixels.'],
    [14, 'In 2016, AlphaGo beat Lee Sedol, one of the best Go players in the world.'],
    [20, 'It has been used for robots, chip design, and cooling data centres.'],
    [25, 'And today it shapes large language models: RLHF and reasoning training are reinforcement learning, with the model as the agent.'],
  ],
};

const hack: Scene = {
  id: 'hack',
  title: 'Reward hacking',
  dur: 32,
  actors: [
    chip('goal', 60, 80, 1160, 'Meant: win the boat race   ·   Rewarded: points', 'ghost', { keys: enter(0.3) }),
    box('got', 60, 170, 1160, 130, 'What it learned', { tone: 'bad', sub: 'circle a lagoon forever, hitting bonus targets', keys: enter(6) }),
    para('p', 60, 340, 1160, 'The agent optimises the reward you **wrote**, not the goal you **meant**.', 26, { keys: enter(16) }),
    chip('sim', 60, 440, 1160, '🧪 needs huge numbers of tries, so train in simulation first', 'info', { keys: enter(23) }),
  ],
  say: [
    [0.3, 'One famous failure: researchers trained an agent on a boat racing game, rewarding it for points.'],
    [6, 'It found a lagoon where bonus targets kept reappearing, and circled there forever, crashing and catching fire, never finishing the race. It still beat human scores.'],
    [16, 'This is reward hacking. The agent optimises exactly the reward you wrote, not the goal you meant.'],
    [23, 'Reinforcement learning also needs huge numbers of tries, so it is usually trained in simulation before touching the real world.'],
  ],
};

const recap = recapScene(
  [
    'Agent acts; environment returns state and reward',
    'Goal: the most total reward over time',
    'Q-values pass credit back to earlier moves',
    'Balance exploring and exploiting',
    'Deep RL: a network estimates values or actions',
    'Agents optimise the reward you wrote',
  ],
  [
    'An agent acts, and the environment returns a new state and a reward.',
    'The goal is the most total reward over time.',
    'Q values pass credit back to the moves that earned it.',
    'Agents must balance exploring with exploiting.',
    'Deep reinforcement learning uses a neural network to estimate values or choose actions.',
    'And agents optimise the reward you wrote, so write it carefully.',
  ],
  'Next: what is inside a neural network.',
);

const spec: ExplainerSpec = {
  slug: 'reinforcement-learning',
  title: 'Learning by Trial and Error',
  subtitle: 'reinforcement learning',
  scenes: [intro, loop, grid, value, explore, deep, hack, recap],
};
export default spec;
