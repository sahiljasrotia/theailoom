export interface Explainer {
  id: string;
  title: string;
  question: string;
  body: string;
  playground?: string;
  playgroundName?: string;
  topics: string[];
}

export const explainers: Explainer[] = [
  {
    id: 'ai',
    title: 'How AI works',
    question: 'What is actually happening when a machine seems intelligent?',
    topics: ['what-is-ai', 'ml-workflow', 'ai-safety'],
    body: `
**The short answer:** almost every AI system today is a very large mathematical function. Numbers go in, numbers come out. What makes it useful is that its settings were **learned from examples** instead of written by a programmer.

### The terms, from widest to narrowest
| Term | Meaning | Example |
|---|---|---|
| **Artificial intelligence** | Any technique that makes machines do things we associate with intelligence | A chess program built from rules |
| **Machine learning** | AI that learns patterns from data | A spam filter |
| **Deep learning** | Machine learning with many-layered neural networks | Face recognition |
| **Generative AI** | Deep learning that creates new text, images or sound | An image generator |
| **Large language model** | Generative AI trained to predict text | ChatGPT, Claude, Gemini |

### Two ways to build intelligence
- **Rules (1950s – 1980s):** a person writes "if the email contains *free money*, mark it as spam". It is clear and checkable, but it breaks as soon as spammers write *fr3e m0ney*.
- **Learning (today):** you show the machine thousands of emails already marked spam or not spam. It works out which patterns matter, including ones nobody thought of.

### The life of an AI system
1. **Collect data**: text, images, clicks, measurements.
2. **Turn it into numbers**: computers cannot use words or pictures directly.
3. **Train**: adjust the model’s internal numbers until its answers are good.
4. **Evaluate**: test it on examples it has never seen.
5. **Use it (inference)**: the numbers are now frozen, and new inputs flow through.
6. **Monitor**: the world changes, so quality has to be checked continuously.

> **What AI does not have by default:** a database of facts it looks things up in, knowledge of today’s news, or a guarantee of being right. A model returns the output its training made likely, which is usually helpful and sometimes confidently wrong.
`,
  },
  {
    id: 'ml',
    title: 'How machine learning works',
    question: 'How can a program learn something nobody told it?',
    topics: ['linear-regression', 'overfitting-regularization', 'unsupervised-learning', 'reinforcement-learning'],
    playground: 'gradient-descent',
    playgroundName: 'Try it: watch a model learn a line',
    body: `
**The short answer:** guess, measure how wrong the guess is, change the settings slightly to be less wrong, and repeat many times.

### The three ingredients
- **Model**: a formula with adjustable numbers called **weights** (or parameters).
- **Loss**: one number that says how wrong the model is. Lower is better.
- **Optimiser**: the rule for changing the weights to reduce the loss, usually **gradient descent**.

### Learning, step by step, with real numbers
We want to learn that the answer is always double the input. The model is \`prediction = w × x\`, it starts knowing nothing (\`w = 0\`), and the examples are (1 → 2) and (2 → 4).

\`\`\`
round   w      predictions   errors       gradient   new w (step size 0.1)
1       0.00   0, 0          -2, -4       -10        0 + 1.0    = 1.00
2       1.00   1, 2          -1, -2       -5         1 + 0.5    = 1.50
3       1.50   1.5, 3        -0.5, -1     -2.5       1.5 + 0.25 = 1.75
...     → w gets closer and closer to 2
\`\`\`

Nobody typed "double it". The rule **emerged** from reducing the error. A large language model is trained by the same loop, with billions of weights instead of one.

### Three ways to learn
| Type | What the machine gets | Example |
|---|---|---|
| **Supervised** | Inputs with correct answers | House details → sale price |
| **Unsupervised** | Inputs only; it finds structure | Grouping similar customers |
| **Reinforcement** | Rewards for its own actions | Learning to play a game |

LLMs use **self-supervised** learning: the next word in the text *is* the correct answer, so no one has to label anything.

### The big danger: memorising
A model can score perfectly by memorising its examples and still fail on anything new. This is **overfitting**. It is why we always test on data the model has not seen.
`,
  },
  {
    id: 'neural',
    title: 'How neural networks and transformers work',
    question: 'What is inside the model?',
    topics: ['neural-networks', 'backpropagation', 'attention-transformers', 'modern-llm-architecture'],
    playground: 'attention',
    playgroundName: 'Try it: see which words look at which',
    body: `
**The short answer:** a neural network is many simple calculators stacked in layers. A transformer adds **attention**, which lets every word look at the other words to work out what it means here.

### One neuron
A neuron multiplies each input by a weight, adds them up with a bias, and passes the sum through a simple curve:

\`\`\`
output = activation(w1 × x1 + w2 × x2 + ... + bias)
\`\`\`

One neuron is very limited. Stack thousands in layers and early layers detect simple patterns (edges), later ones combine them (eyes, faces). Nobody assigns these roles. Training discovers them through **backpropagation**, which works out how much each weight contributed to the error.

### Why attention was needed
Take the sentence: *"The animal did not cross the street because **it** was too tired."* What is "it"? You looked back at "animal". Attention does this with three vectors for each word:

- **Query**: what am I looking for?
- **Key**: what do I offer?
- **Value**: what do I pass on if chosen?

Each query is compared with every key. Good matches get a high weight, and the word’s new representation is a weighted mix of the values. "It" ends up carrying a lot of "animal".

### A transformer, end to end
1. Tokens become vectors, with information about their position.
2. An **attention** layer lets tokens share information.
3. A small neural network processes each token on its own.
4. Steps 2 and 3 repeat, often dozens of times.
5. The last vector becomes a score for every possible next token.

Language models use **masked** attention: a token can only see what came before it. Otherwise predicting the next word would be cheating.
`,
  },
  {
    id: 'tokens',
    title: 'How tokens are created',
    question: 'How does text become something a model can read?',
    topics: ['tokenization'],
    playground: 'tokenizer',
    playgroundName: 'Try it: train a tokenizer yourself',
    body: `
**The short answer:** text is cut into common pieces called **tokens**, and each piece is replaced by its number in a fixed list. The model only ever sees the numbers.

### Why not use whole words or single letters?
| Unit | Problem |
|---|---|
| **Whole words** | Millions of them, and new words or typos have no entry |
| **Single characters** | Tiny list, but text becomes very long and slow to process |
| **Subwords (tokens)** | Common words stay whole, rare words split into known pieces |

### Building the vocabulary (done once, before training)
Most LLMs use **byte pair encoding (BPE)**, a 1994 compression trick:

1. Start with the smallest units: bytes or characters.
2. Count every pair of neighbours in a huge amount of text.
3. Merge the most frequent pair into a new token, and write the merge down.
4. Repeat until the list is the size you want, often 50,000 to 250,000 tokens.

**A worked example** with the words *low, low, low, lower, lowest*:

\`\`\`
start      l o w | l o w | l o w | l o w e r | l o w e s t
merge 1    l+o appears 5 times     → lo w | lo w | lo w | lo w e r | lo w e s t
merge 2    lo+w appears 5 times    → low | low | low | low e r | low e s t
merge 3    low+e appears 2 times   → low | low | low | lowe r | lowe s t
\`\`\`

"low" is now a single token, discovered purely by counting.

### Using it (every time you send a message)
\`\`\`
"Tokens are fun!"
  → split and apply the saved merges:   "Tok" "ens" " are" " fun" "!"
  → look up each piece in the list:     [ 4421, 812, 527, 2523, 0 ]
\`\`\`
The exact pieces and numbers differ between models; these are made up for illustration. Notice that the space usually belongs to the word after it.

After the model has produced its output numbers, the same list is used in reverse to turn them back into text.

### What this explains
- **Price and limits** are counted in tokens. In English, one token is about 4 characters, or ¾ of a word.
- **Other languages can cost more**, because text that was rare in the tokenizer’s data splits into more pieces.
- **Spelling and letter-counting are hard** for a model: it receives numbers for chunks, not letters.
- **Special tokens** such as "end of text" or "start of user message" mark the structure of a chat.

> A token’s number has no meaning. 527 is not "bigger" than 11 in any useful sense. Meaning arrives in the next step, when each number is swapped for a vector.
`,
  },
  {
    id: 'embeddings',
    title: 'How meaning becomes a vector',
    question: 'How can a list of numbers represent an idea?',
    topics: ['embeddings', 'matrix-calculus-svd'],
    playground: 'embeddings',
    playgroundName: 'Try it: explore word vectors',
    body: `
**The short answer:** an **embedding** is a list of numbers that acts like coordinates on a map of meaning. Things with similar meanings are placed close together.

### A tiny map
Real embeddings have hundreds or thousands of dimensions whose meaning is not labelled. Imagine just three, with names:

| | animal | size | danger |
|---|---|---|---|
| **cat** | 0.9 | 0.2 | 0.2 |
| **tiger** | 0.9 | 0.7 | 0.9 |
| **truck** | 0.0 | 0.9 | 0.4 |

Cat and tiger share a strong first number, so they sit closer to each other than cat and truck.

### Where the numbers come from
They start **random** and are learned. If swapping "cat" for "kitten" rarely changes which words come next, training pushes the two vectors together. An old linguistics idea says it well: you know a word by the company it keeps.

### Two kinds you will meet
- **Token embeddings** are the first layer inside an LLM: a big table with one row for each token.
- **Text embeddings** come from a separate embedding model that turns a whole sentence or page into **one** vector. These are what you store in a vector database.

### Measuring closeness
**Cosine similarity** compares the direction of two vectors: 1 means the same direction, 0 means unrelated, −1 means opposite. For vectors of length 1 it is simply "multiply matching numbers and add them up":

\`\`\`
a = [0.6, 0.8]    b = [0.8, 0.6]    c = [0.8, -0.6]
a · b = 0.48 + 0.48 = 0.96     very similar
a · c = 0.48 - 0.48 = 0.00     unrelated
\`\`\`

This is how "How do I get my money back?" can find a page titled "Refund policy" without sharing a single word.

> **Always embed your documents and your questions with the same model.** Vectors from two different models are two different maps, and comparing them gives nonsense.
`,
  },
  {
    id: 'vectordb',
    title: 'How a vector database stores information',
    question: 'What is on the disk, and how is it found again so fast?',
    topics: ['vector-databases', 'rag', 'embeddings'],
    playground: 'vectordb',
    playgroundName: 'Try it: search a vector index',
    body: `
**The short answer:** it stores each item as a **record** (an ID, a vector, and the original data), plus an **index**, which is a map that lets it reach the nearest vectors without checking all of them.

### What one record looks like
\`\`\`
{
  "id": "refund-policy-chunk-3",
  "vector": [0.013, -0.094, 0.051, ... 1,536 numbers],
  "payload": {
    "text": "Refunds are paid within 14 days of ...",
    "source": "refund-policy.pdf",
    "page": 2,
    "department": "support",
    "updated": "2026-11-02"
  }
}
\`\`\`
- The **vector** is used for finding the record.
- The **payload** (or metadata) is what you read, filter by and show to the user. You cannot turn a vector back into the exact text, so **the text must be stored too**.

### Saving a document
1. Extract the text and split it into **chunks** of a few hundred tokens.
2. Send each chunk to an embedding model and get one vector back.
3. Write the record to a log on disk first, so a crash cannot lose it.
4. Store the vector and payload, and add the vector to the index.

### Searching
1. Embed the question with the **same** model.
2. Use the index to collect likely neighbours, keeping only those that match filters such as \`department = support\`.
3. Compute exact similarity for those candidates and return the best few.

### Why a special index?
An ordinary database sorts values, like names in a phone book. You cannot sort points with 1,536 coordinates in one useful order. Checking all of them works for thousands of records but not for a hundred million. So vector indexes accept a small chance of missing a true neighbour in exchange for a huge speed-up. This is **approximate nearest neighbour** (ANN) search.

| Index | How it organises vectors | Like |
|---|---|---|
| **Flat** | No organisation; check everything | Reading every page of a book |
| **IVF** | Groups vectors into clusters, searches only the nearest clusters | Going to the right aisle in a shop |
| **HNSW** | Links each vector to near neighbours, with express layers on top | Motorway, then main road, then street |

### How much space it needs
\`\`\`
1,536 numbers × 4 bytes                  = 6,144 bytes per vector
1 million vectors                        ≈ 6.1 GB
the same with 1 byte per number (int8)   ≈ 1.5 GB
the same with 1 bit per number (binary)  ≈ 0.19 GB
\`\`\`
Compressed vectors are used for the fast first pass, and the original ones for a precise re-check of the best candidates.
`,
  },
  {
    id: 'chat',
    title: 'What happens when you ask a chatbot something',
    question: 'How do all the pieces fit together?',
    topics: ['decoding-sampling', 'rag', 'inference-serving', 'agents-tool-use'],
    playground: 'sampling',
    playgroundName: 'Try it: choose the next token',
    body: `
**The short answer:** your question becomes tokens, tokens become vectors, the vectors pass through the model, and the model picks **one token at a time** until the answer is finished.

Suppose you ask a company assistant: *"How long do refunds take?"*

1. **Retrieve.** The question is embedded, and a vector database returns the closest passages, such as the refund policy. This step is called **RAG**. A plain chatbot without documents skips it.
2. **Build the prompt.** The app joins its instructions, the passages, the earlier conversation and your question into one long text.
3. **Tokenise.** The text becomes a list of numbers.
4. **Embed.** Each number is swapped for a vector.
5. **Process.** The vectors pass through all the transformer layers. Attention connects "refunds" in your question with "14 days" in the passage.
6. **Score.** The model gives every token in its vocabulary a score, and these are turned into probabilities:
\`\`\`
"Refunds take" →   " 14" 71%   " up" 12%   " about" 6%   " between" 4%   ...
\`\`\`
7. **Choose.** One token is picked. **Temperature** controls how adventurous the choice is.
8. **Repeat.** The chosen token is added to the text and the model runs again. That is why answers appear word by word. A **KV cache** keeps earlier work so it is not recalculated.
9. **Stop and decode.** At an end token, the numbers are turned back into text.

### Where the knowledge lives
| Place | What it holds | Can it be updated? |
|---|---|---|
| **Weights** | General patterns learned in training | Only by more training |
| **Prompt (context window)** | This conversation and any pasted text | Yes, with every message |
| **Vector database** | Your documents | Yes, at any time |
| **Tools** | Live information, such as a web search or order system | Always current |

### Why models make things up
At step 6 the model always has *some* most likely token, even when it does not know the answer. A fluent guess looks the same as a fact. Giving it the right passage, asking for sources, and allowing it to say "I don’t know" all reduce this, but do not remove it completely.
`,
  },
];

export const explainerById = new Map(explainers.map((e) => [e.id, e]));
