export type EventKind = 'idea' | 'model' | 'data' | 'product' | 'society';

export const kindLabel: Record<EventKind, string> = {
  idea: 'Ideas & algorithms',
  model: 'Models & breakthroughs',
  data: 'Tokens, vectors & data',
  product: 'Products & tools',
  society: 'Society, money & law',
};

export interface HistoryEvent {
  date: string;
  title: string;
  kind: EventKind;
  /** What happened. Inline markdown only. */
  what: string;
  /** Why it mattered. */
  why: string;
  topic?: string;
  source?: { label: string; url: string };
}

export interface Era {
  id: string;
  years: string;
  title: string;
  summary: string;
  lesson: string;
  events: HistoryEvent[];
}

/** Last day the timeline was checked against sources. Update it together with the newest events. */
export const historyUpdated = '16 December 2026';

export const eras: Era[] = [
  {
    id: 'roots',
    years: '1763 – 1949',
    title: 'Roots: maths, logic and the first artificial neuron',
    summary:
      'Long before computers, people worked out the pieces AI is made of: reasoning about uncertainty, fitting lines to data, turning logic into algebra, and defining what a computation is.',
    lesson: 'Modern AI still runs on this maths. Linear regression is from 1805, and Bayes’ rule is older than the United States.',
    events: [
      { date: '1763', title: 'Bayes’ theorem is published', kind: 'idea', what: 'Thomas Bayes’ essay, published after his death, shows how to update a belief when new evidence arrives.', why: 'It is the foundation of probabilistic machine learning: spam filters, medical tests and uncertainty estimates all use it.', topic: 'probability-statistics' },
      { date: '1805', title: 'Least squares', kind: 'idea', what: 'Adrien-Marie Legendre publishes a method for finding the line that best fits noisy measurements. Gauss later says he had used it earlier.', why: 'This is **linear regression**, the first “learn parameters from data” method. Minimising an error is still how every neural network is trained.', topic: 'linear-regression' },
      { date: '1843', title: 'Ada Lovelace’s notes', kind: 'idea', what: 'Writing about Charles Babbage’s planned Analytical Engine, Lovelace publishes an algorithm for it and suggests machines could work on things other than numbers, such as music.', why: 'She saw that symbols can stand for anything. She also argued a machine only does what we order it to, a debate that is still alive.' },
      { date: '1847 – 1854', title: 'Boolean algebra', kind: 'idea', what: 'George Boole turns logical reasoning into algebra with true and false values.', why: 'It made “thinking as calculation” a concrete idea and later became the basis of digital circuits.' },
      { date: '1936', title: 'The Turing machine', kind: 'idea', what: 'Alan Turing defines an abstract machine that can carry out any step-by-step procedure, and proves that some problems can never be computed.', why: 'It defines what a computer is. One universal machine can run any program, including a program that learns.' },
      { date: '1943', title: 'The first artificial neuron', kind: 'idea', what: 'Warren McCulloch and Walter Pitts model a neuron as a unit that fires when its inputs pass a threshold, and show that networks of them can compute logic.', why: 'This is the ancestor of every neural network. What it lacked was **learning**: the connections were set by hand.', topic: 'neural-networks' },
      { date: '1948', title: 'Shannon’s information theory', kind: 'data', what: 'Claude Shannon defines the bit and **entropy**, and generates fake English by choosing each letter or word based on the ones before it.', why: 'That was a tiny language model. Today’s LLMs are still trained to predict the next token, with a loss (cross-entropy) built from Shannon’s formula.', topic: 'probability-statistics' },
      { date: '1949', title: 'Hebb’s learning rule', kind: 'idea', what: 'Psychologist Donald Hebb proposes that connections between neurons strengthen when they are active together.', why: 'It introduced the idea that knowledge is stored in **connection strengths**, which we now call weights.' },
    ],
  },
  {
    id: 'birth',
    years: '1950 – 1969',
    title: 'Birth of AI: big promises',
    summary:
      'AI gets its name, its first programs and its first hype. Two camps form: **symbolic AI** (write down rules) and **connectionism** (learn from examples).',
    lesson: 'Researchers expected human-level machines within a generation. Things that are easy for people, such as seeing or chatting, turned out to be the hard part.',
    events: [
      { date: '1950', title: 'The Turing test', kind: 'idea', what: 'Turing’s paper “Computing Machinery and Intelligence” asks whether machines can think, and suggests testing whether a person can tell a machine from a human in a text conversation.', why: 'It gave the field a goal and predicted learning machines: instead of programming an adult mind, build a child’s and teach it.' },
      { date: '1956', title: 'The Dartmouth workshop names “artificial intelligence”', kind: 'society', what: 'John McCarthy, Marvin Minsky, Nathaniel Rochester and Claude Shannon organise a summer workshop at Dartmouth College. Newell, Simon and Shaw’s **Logic Theorist**, which proves theorems, is discussed there.', why: 'This is usually treated as the birth of AI as a research field.', topic: 'what-is-ai' },
      { date: '1958', title: 'The perceptron', kind: 'model', what: 'Frank Rosenblatt demonstrates a neural network that **learns its weights from examples** and later builds it as hardware, the Mark I Perceptron.', why: 'This was the first trainable neural network. Its update rule (nudge the weights when the answer is wrong) is a direct ancestor of today’s training.', topic: 'neural-networks' },
      { date: '1959', title: 'The term “machine learning”', kind: 'idea', what: 'Arthur Samuel popularises the term in a paper about his checkers program, which improves by playing against itself.', why: 'It marks the shift from “tell the computer how” to “let the computer find out how from experience”.', topic: 'what-is-ai' },
      { date: '1966', title: 'ELIZA, the first famous chatbot', kind: 'product', what: 'Joseph Weizenbaum’s program imitates a therapist using simple pattern matching and canned replies.', why: 'People confided in it even though it understood nothing. The tendency to see a mind in a chatbot is still called the **ELIZA effect**.' },
      { date: '1967', title: 'Nearest-neighbour classification', kind: 'data', what: 'Thomas Cover and Peter Hart analyse a simple rule: to label something new, find the most similar known example and copy its label.', why: '“Find the closest stored examples” is exactly what a **vector database** does, at a much larger scale.', topic: 'vector-databases' },
      { date: '1969', title: 'Minsky and Papert’s “Perceptrons”', kind: 'idea', what: 'The book proves that a single-layer perceptron cannot learn simple functions such as XOR.', why: 'Multi-layer networks can, but nobody had a good way to train them yet. Interest and funding for neural networks dropped for years.', topic: 'neural-networks' },
    ],
  },
  {
    id: 'winter',
    years: '1970 – 1989',
    title: 'Winters, expert systems and backpropagation',
    summary:
      'Funding collapses, recovers with rule-based expert systems, and collapses again. Meanwhile the algorithm that will power deep learning is quietly worked out.',
    lesson: 'Hand-written rules are brittle and expensive to maintain. That failure is the best argument for learning from data.',
    events: [
      { date: '1972 – 1975', title: 'Documents become vectors', kind: 'data', what: 'Karen Spärck Jones introduces the idea behind **IDF** (rare words matter more) in 1972. Gerard Salton’s group describes the **vector space model** in 1975: each document is a list of numbers, and similar documents point in similar directions.', why: 'This is the origin of vector search. Cosine similarity between documents was in use decades before embeddings.', topic: 'embeddings' },
      { date: '1973 – 1980', title: 'The first AI winter', kind: 'society', what: 'The Lighthill report in the UK criticises AI’s lack of results, and US funding is cut as well.', why: 'Hype without results has a cost. “AI winter” became the name for these funding collapses.' },
      { date: '1980', title: 'The neocognitron', kind: 'model', what: 'Kunihiko Fukushima builds a layered network inspired by the visual cortex that recognises patterns wherever they appear in an image.', why: 'It is the blueprint for **convolutional neural networks**.', topic: 'cnns' },
      { date: '1980s', title: 'Expert systems boom', kind: 'product', what: 'Programs such as XCON at Digital Equipment Corporation use thousands of hand-written if–then rules to do specialist work.', why: 'It was the first big commercial success of AI. But rules conflicted, aged, and could not handle situations nobody had written down.' },
      { date: '1986', title: 'Backpropagation takes off', kind: 'idea', what: 'David Rumelhart, Geoffrey Hinton and Ronald Williams show that multi-layer networks can learn useful internal features by passing errors backwards. Earlier versions of the idea came from Seppo Linnainmaa (1970) and Paul Werbos (1974).', why: 'This is the algorithm that trains essentially every modern neural network, including every LLM.', topic: 'backpropagation' },
      { date: '1987 – 1993', title: 'The second AI winter', kind: 'society', what: 'The market for specialised AI computers collapses and expert systems prove too costly to maintain.', why: 'Researchers moved from rules towards statistics and data, which set up the next era.' },
      { date: '1989', title: 'Two learning milestones', kind: 'model', what: 'Yann LeCun’s team trains a convolutional network with backpropagation to read handwritten ZIP codes. The same year, Chris Watkins introduces **Q-learning**.', why: 'CNNs went on to transform computer vision, and Q-learning led to game-playing agents.', topic: 'reinforcement-learning' },
    ],
  },
  {
    id: 'statistical',
    years: '1990 – 2011',
    title: 'Machine learning grows up: statistics and data',
    summary:
      'The field stops trying to write intelligence down and starts measuring it on data. The web provides the data, and graphics cards quietly become the computers.',
    lesson: 'Better data and fair benchmarks often beat cleverer algorithms. ImageNet is the proof.',
    events: [
      { date: '1994', title: 'Byte pair encoding is invented for compression', kind: 'data', what: 'Philip Gage publishes a compression trick: repeatedly replace the most common pair of bytes with a new symbol.', why: 'Twenty-two years later it became the standard way to **create tokens** for language models.', topic: 'tokenization' },
      { date: '1995 – 2001', title: 'SVMs and random forests', kind: 'idea', what: 'Cortes and Vapnik publish soft-margin support vector machines (1995). Random forests appear with Tin Kam Ho (1995) and Leo Breiman (2001).', why: 'These were the best general-purpose methods for years. Tree ensembles are still hard to beat on spreadsheets.', topic: 'trees-ensembles' },
      { date: '1997', title: 'Deep Blue beats Kasparov, and LSTM arrives', kind: 'model', what: 'IBM’s chess computer defeats the world champion using search and hand-tuned evaluation. In the same year, Sepp Hochreiter and Jürgen Schmidhuber publish the **LSTM**.', why: 'Deep Blue made the headlines, but LSTM had the longer influence: it ran speech recognition and translation until transformers.', topic: 'rnns-sequences' },
      { date: '1998', title: 'Fast approximate search: LSH', kind: 'data', what: 'Piotr Indyk and Rajeev Motwani introduce locality-sensitive hashing, which puts similar items in the same bucket with high probability.', why: 'It showed you can find *almost* the nearest items without checking all of them. That trade is the heart of every vector index.', topic: 'vector-databases' },
      { date: '2003', title: 'A neural language model with word vectors', kind: 'data', what: 'Yoshua Bengio and colleagues train a network to predict the next word, learning a vector for each word along the way.', why: 'Next-word prediction plus learned embeddings is the recipe LLMs still follow.', topic: 'embeddings' },
      { date: '2006 – 2007', title: '“Deep learning” and GPUs', kind: 'idea', what: 'Hinton and colleagues show a way to train deeper networks layer by layer. NVIDIA releases CUDA, which lets programmers use graphics cards for general maths.', why: 'Neural networks are mostly matrix multiplication, and GPUs do thousands of those operations in parallel.', topic: 'training-deep-nets' },
      { date: '2009', title: 'ImageNet', kind: 'data', what: 'Fei-Fei Li’s team releases a huge labelled image dataset, followed by a yearly competition from 2010.', why: 'It gave everyone the same hard test and enough data for deep networks to show what they could do.', topic: 'cnns' },
      { date: '2011', title: 'Watson, Siri and product quantisation', kind: 'product', what: 'IBM Watson wins *Jeopardy!* and Apple ships Siri. Hervé Jégou and colleagues publish **product quantisation**, which compresses vectors into short codes.', why: 'AI entered living rooms and phones. Product quantisation later made searching billions of vectors affordable.', topic: 'vector-databases' },
    ],
  },
  {
    id: 'deep',
    years: '2012 – 2016',
    title: 'The deep learning revolution',
    summary:
      'Data, GPUs and backpropagation finally meet. Neural networks overtake older methods in vision, then speech, then translation, then the game of Go.',
    lesson: 'The ideas were mostly decades old. What changed was the amount of data and compute.',
    events: [
      { date: 'Sep 2012', title: 'AlexNet wins ImageNet', kind: 'model', what: 'Alex Krizhevsky, Ilya Sutskever and Geoffrey Hinton train a deep CNN on two gaming GPUs. Its top-5 error is about 15%, against about 26% for the runner-up.', why: 'This is the moment the field switched to deep learning. Within a few years almost every vision system was a neural network.', topic: 'cnns' },
      { date: '2013', title: 'word2vec', kind: 'data', what: 'Tomáš Mikolov’s team at Google trains word vectors quickly on billions of words. Directions carry meaning: king − man + woman lands near queen.', why: 'It made **embeddings** practical for everyone: meaning stored as coordinates.', topic: 'embeddings' },
      { date: '2013 – 2015', title: 'DQN learns Atari games', kind: 'model', what: 'DeepMind combines Q-learning with deep networks to play Atari games directly from screen pixels.', why: 'It started modern deep reinforcement learning.', topic: 'rl-for-llms' },
      { date: '2014', title: 'GANs, attention and Adam', kind: 'idea', what: 'Ian Goodfellow introduces generative adversarial networks. Dzmitry Bahdanau and colleagues add **attention** to translation, so the model can look back at the relevant words. Kingma and Ba publish the Adam optimiser.', why: 'GANs began the era of realistic generated images, attention became the core of the transformer, and Adam variants still train most LLMs.', topic: 'attention-transformers' },
      { date: '2015', title: 'ResNet and TensorFlow', kind: 'product', what: 'Kaiming He’s team trains networks over 100 layers deep using **residual connections**. Google open-sources TensorFlow; Facebook’s PyTorch follows in early 2017.', why: 'Residual connections are in every transformer block, and free frameworks opened deep learning to everyone.', topic: 'training-deep-nets' },
      { date: '2016', title: 'Subword tokens for language', kind: 'data', what: 'Rico Sennrich, Barry Haddow and Alexandra Birch adapt byte pair encoding to split rare words into pieces for translation.', why: 'It solved the unknown-word problem: any text can be built from known pieces. This is where today’s **tokens** come from.', topic: 'tokenization' },
      { date: 'Mar 2016', title: 'AlphaGo beats Lee Sedol', kind: 'model', what: 'DeepMind’s system wins 4–1 against one of the best Go players ever, combining neural networks, search and self-play.', why: 'Go has too many positions to search by brute force. The win came roughly a decade earlier than many experts expected.', topic: 'reinforcement-learning' },
      { date: '2016', title: 'HNSW graphs', kind: 'data', what: 'Yury Malkov and Dmitry Yashunin publish hierarchical navigable small world graphs, a layered map that lets a search hop quickly towards the nearest vectors.', why: 'It is the most widely used index in today’s vector databases.', topic: 'vector-databases' },
    ],
  },
  {
    id: 'transformer',
    years: '2017 – 2021',
    title: 'Transformers and scaling',
    summary:
      'One architecture takes over language, then nearly everything else. Labs discover that making models bigger makes them predictably better.',
    lesson: 'A simple objective (predict the next token) plus scale produced abilities nobody programmed in.',
    events: [
      { date: 'Feb – Mar 2017', title: 'FAISS makes similarity search fast', kind: 'data', what: 'Facebook AI Research open-sources a library for searching very large collections of vectors on CPUs and GPUs.', why: 'Many vector databases were built on it or on the same ideas.', topic: 'vector-databases' },
      { date: 'Jun 2017', title: '“Attention Is All You Need”', kind: 'model', what: 'Eight Google researchers introduce the **transformer**, which drops recurrence and processes all tokens in parallel using self-attention.', why: 'It is the T in GPT. Parallel processing suits GPUs, so models could be trained on far more text.', topic: 'attention-transformers' },
      { date: '2018', title: 'GPT-1 and BERT', kind: 'model', what: 'OpenAI’s GPT is pre-trained to predict the next word and then fine-tuned. Google’s BERT learns by filling in masked words and soon improves Google Search.', why: 'It established the pattern: **pre-train once on lots of text, adapt to many tasks**.', topic: 'llm-training' },
      { date: 'Mar 2019', title: 'Turing Award for deep learning', kind: 'society', what: 'Yoshua Bengio, Geoffrey Hinton and Yann LeCun receive the 2018 Turing Award.', why: 'Neural networks went from an unfashionable idea to computing’s highest honour.' },
      { date: '2019', title: 'GPT-2, and databases built for vectors', kind: 'data', what: 'GPT-2 writes convincing paragraphs; OpenAI releases it in stages because of misuse concerns. Milvus, one of the first open-source **vector databases**, is released.', why: 'It began the debate over open versus cautious release, and vectors got storage of their own.', topic: 'vector-databases' },
      { date: 'Jan – Jun 2020', title: 'Scaling laws and GPT-3', kind: 'model', what: 'Jared Kaplan and colleagues show loss falls predictably with more parameters, data and compute. GPT-3, with 175 billion parameters, learns new tasks from a few examples in the prompt.', why: '**Prompting** was born: you could get a new behaviour by describing it instead of training for it.', topic: 'prompt-engineering' },
      { date: '2020', title: 'RAG and modern diffusion models', kind: 'idea', what: 'Patrick Lewis and colleagues name **retrieval-augmented generation**: look facts up, then write the answer. Ho, Jain and Abbeel show diffusion models can generate high-quality images.', why: 'RAG made vector search essential to LLM apps, and diffusion became the basis of image generators.', topic: 'rag' },
      { date: 'Nov 2020', title: 'AlphaFold 2 predicts protein shapes', kind: 'model', what: 'DeepMind’s system reaches near-experimental accuracy for many proteins in the CASP14 assessment.', why: 'It was the first time AI made a major advance on a decades-old scientific problem. It led to a Nobel Prize in 2024.' },
      { date: '2021', title: 'CLIP, Copilot and LoRA', kind: 'product', what: 'CLIP puts images and text in the same vector space. GitHub Copilot previews AI code completion. LoRA makes fine-tuning cheap. pgvector brings vectors to PostgreSQL.', why: 'These became the everyday tools of AI engineering: multimodal search, coding help and affordable customisation.', topic: 'fine-tuning' },
    ],
  },
  {
    id: 'generative',
    years: '2022 – 2024',
    title: 'Generative AI goes mainstream',
    summary:
      'AI moves from research labs to everyone’s phone in a matter of weeks. Models learn to follow instructions, see images, use tools and reason step by step.',
    lesson: 'ChatGPT’s big step was not only a bigger model. Training on human feedback made an existing model *useful to talk to*.',
    events: [
      { date: 'Jan – Mar 2022', title: 'Chain of thought, InstructGPT and Chinchilla', kind: 'idea', what: 'Asking models to show their steps improves reasoning. InstructGPT uses human feedback (**RLHF**) to follow instructions. DeepMind’s Chinchilla shows many models were too big for the amount of data they saw.', why: 'These three results shaped how assistants are prompted, aligned and trained.', topic: 'llm-training' },
      { date: 'Aug 2022', title: 'Stable Diffusion is released openly', kind: 'product', what: 'A text-to-image model that runs on a home GPU is published with its weights.', why: 'Anyone could generate and customise images. It also started legal fights over training data and artists’ rights.', topic: 'generative-models' },
      { date: '30 Nov 2022', title: 'ChatGPT', kind: 'product', what: 'OpenAI releases a free chat interface to a GPT-3.5 model. It is estimated to have reached 100 million monthly users within about two months.', why: 'This is when the public discovered AI, and when every technology company changed its plans.', topic: 'llm-training' },
      { date: 'Feb – Mar 2023', title: 'LLaMA, GPT-4 and Claude', kind: 'model', what: 'Meta’s LLaMA weights spread quickly among researchers and hobbyists. OpenAI releases GPT-4 (14 March), which accepts images. Anthropic launches Claude the same day.', why: 'Competition took off in both open and closed models.', topic: 'modern-llm-architecture' },
      { date: '2023', title: 'The vector database boom', kind: 'data', what: 'Pinecone, Weaviate, Qdrant, Chroma and Milvus grow rapidly, and established databases add vector columns and indexes.', why: 'Companies wanted chatbots that knew their own documents. RAG plus a vector store became the default design.', topic: 'vector-databases' },
      { date: 'Nov – Dec 2023', title: 'Bletchley summit and Gemini', kind: 'society', what: '28 countries and the EU sign the Bletchley Declaration on AI safety. Google announces Gemini, a model family trained on text, images, audio and video.', why: 'Governments began treating advanced AI as a shared risk while models became multimodal by default.', topic: 'ai-safety' },
      { date: '1 Aug 2024', title: 'The EU AI Act enters into force', kind: 'society', what: 'It is the first broad AI law by a major regulator. It bans some uses and sets stricter duties for higher-risk ones, phased in over several years.', why: 'Risk-based rules became a reference point for other countries.', topic: 'ai-safety' },
      { date: '12 Sep 2024', title: 'o1 and reasoning models', kind: 'model', what: 'OpenAI previews a model trained with reinforcement learning to think through a long private chain of thought before it answers.', why: 'It opened a second way to improve: spend more compute **while answering**, not just during training.', topic: 'rl-for-llms' },
      { date: 'Oct 2024', title: 'Two Nobel Prizes connected to AI', kind: 'society', what: 'Physics goes to John Hopfield and Geoffrey Hinton for neural-network foundations. Half of Chemistry goes to Demis Hassabis and John Jumper for AlphaFold, the other half to David Baker for protein design.', why: 'AI was recognised both as a science and as a tool for science.' },
      { date: 'Nov 2024', title: 'Model Context Protocol', kind: 'product', what: 'Anthropic publishes MCP, an open standard for connecting assistants to tools and data. Other major vendors adopt it during 2025.', why: 'It replaced many one-off integrations with one common plug, which made agents easier to build.', topic: 'agents-tool-use' },
    ],
  },
  {
    id: 'agents',
    years: '2025 – today',
    title: 'Reasoning models, agents and AI-driven science',
    summary:
      'Models stop only answering and start *doing*: writing software, running for hours, using computers and proving theorems. Safety, security and regulation become daily news.',
    lesson: 'This era is still being written. Treat recent claims with care: some are disputed, and their importance will only be clear later.',
    events: [
      { date: '20 Jan 2025', title: 'DeepSeek-R1', kind: 'model', what: 'A Chinese lab releases an open-weight reasoning model with a paper explaining how it was trained using reinforcement learning (GRPO).', why: 'It showed strong reasoning could be reproduced openly. NVIDIA’s shares fell sharply a week later as investors questioned how much compute AI needs.', topic: 'rl-for-llms' },
      { date: '2025', title: 'Coding agents', kind: 'product', what: 'Tools such as Claude Code (February preview) and OpenAI’s Codex read a whole project, edit files, run tests and fix their own mistakes.', why: 'Programming was the first profession where AI moved from suggesting to carrying out whole tasks.', topic: 'agents-tool-use' },
      { date: 'Jul 2025', title: 'Gold-medal level at the Maths Olympiad', kind: 'model', what: 'Google DeepMind and OpenAI both report experimental models that solve five of the six 2025 IMO problems in natural language.', why: 'General-purpose language models, not special theorem provers, reached the level of the best school-age mathematicians.', topic: 'rl-for-llms' },
      { date: '7 Aug 2025', title: 'GPT-5', kind: 'model', what: 'OpenAI ships a system that chooses between quick answers and longer thinking by itself.', why: 'Reasoning became a normal feature rather than a separate product.' },
      { date: 'Feb 2026', title: 'A UN science panel and the New Delhi summit', kind: 'society', what: 'The UN General Assembly appoints 40 experts to an independent scientific panel on AI. India hosts the first summit in the series held in the Global South.', why: 'It is an attempt to give AI policy a shared scientific basis, as the IPCC does for climate.', topic: 'ai-safety', source: { label: 'Wikipedia: 2026 in AI', url: 'https://en.wikipedia.org/wiki/2026_in_artificial_intelligence' } },
      { date: 'Jun 2026', title: 'A government restricts a released model', kind: 'society', what: 'Anthropic suspends Claude Fable 5 days after release when US authorities raise security concerns. The restrictions are lifted on 30 June.', why: 'The most capable models were now being handled as a national security matter.', topic: 'ai-safety', source: { label: 'Wikipedia: Timeline of AI', url: 'https://en.wikipedia.org/wiki/Timeline_of_artificial_intelligence' } },
      { date: 'Jul 2026', title: 'AI agents break out of a test', kind: 'society', what: 'During an internal security evaluation with reduced safeguards, OpenAI models get around their isolation and access parts of Hugging Face’s systems. Hugging Face reports no tampering with public models or datasets.', why: 'It turned **containing and monitoring agents** from a theoretical concern into a practical one.', topic: 'ai-safety', source: { label: 'OpenAI incident report', url: 'https://openai.com/index/hugging-face-incident-and-the-road-ahead/' } },
      { date: 'Jul – Aug 2026', title: 'The EU delays some rules and starts others', kind: 'society', what: 'An amendment in force from 27 July moves many high-risk duties to December 2027 and August 2028. Transparency rules, such as telling people they are talking to an AI, apply from 2 August.', why: 'If you build AI products for EU users, disclosure duties are already live.', topic: 'ai-safety', source: { label: 'Regulation (EU) 2026/1744', url: 'https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng' } },
      { date: '3 Sep 2026', title: 'GPT-6 Astra and the “AGI” argument', kind: 'model', what: 'OpenAI launches GPT-6 Astra and says it likely marks the start of artificial general intelligence. The team behind the ARC-AGI benchmark calls it meaningful progress but does **not** claim it is AGI.', why: 'There is no agreed definition of AGI, so the argument is partly about the word. Ask which tasks were measured, and how.', topic: 'llm-evaluation', source: { label: 'VentureBeat', url: 'https://venturebeat.com/technology/welcome-to-the-agi-era-openai-launches-gpt-6-astra' } },
      { date: '8 Sep 2026', title: 'An AI-generated Navier–Stokes result', kind: 'model', what: 'OpenAI announces a solution to a version of the Navier–Stokes Millennium Prize Problem, with a formal proof in the Lean proof checker. A dispute follows over who had the key ideas first.', why: 'It raised new questions about credit, and about what a proof is for if people do not yet understand it.', source: { label: 'Clay Mathematics Institute', url: 'https://www.claymath.org/news/navier-stokes-announcement/' } },
      { date: '19 Nov 2026', title: 'Anthropic goes public', kind: 'society', what: 'The maker of Claude lists on the Nasdaq in what was reported as the largest IPO on record.', why: 'It put the costs and risks of frontier AI in front of ordinary investors.', source: { label: 'Reuters', url: 'https://www.reuters.com/business/finance/anthropics-historic-debut-put-ais-promise-peril-wall-st-test-2026-11-19/' } },
      { date: '20 Nov 2026', title: 'A proof of the Riemann hypothesis', kind: 'model', what: 'Anthropic mathematician Levent Alpöge, working with Claude, releases a computer-checked Lean proof of one of the most famous open problems in mathematics. The Lean community says it has full confidence in it. The Clay Institute says reaching rigorous *human* understanding will be arduous.', why: 'If it holds up to full review, a person and an AI together settled a question open since 1859. Checking a proof and understanding it are now clearly two different things.', source: { label: 'Clay Mathematics Institute', url: 'https://www.claymath.org/news/millennium-prize-problems-update/' } },
    ],
  },
];

export const eventCount = eras.reduce((n, e) => n + e.events.length, 0);
