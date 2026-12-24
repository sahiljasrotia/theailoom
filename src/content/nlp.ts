import type { Module } from './types';
import { modernLlm } from './extra/modernLlm';

export const nlp: Module = {
  id: 'nlp',
  title: 'NLP & Transformers',
  emoji: '🔤',
  color: '#f59e0b',
  blurb: 'How text becomes numbers, how attention works, how LLMs are trained at scale, and how they choose each next token.',
  topics: [
    {
      slug: 'tokenization',
      title: 'Tokenization',
      level: 'Intermediate',
      minutes: 15,
      summary: 'How text becomes integer IDs: word vs character vs subword tokenizers, byte-pair encoding step by step, and the surprising bugs tokenization causes in LLMs.',
      tags: ['tokenizer', 'BPE', 'subword', 'vocabulary', 'SentencePiece', 'tiktoken'],
      playground: 'tokenizer',
      playgroundName: 'BPE tokenizer playground',
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** a tokenizer chops text into pieces from a fixed vocabulary and maps each piece to an integer, because models can only consume numbers.

**An analogy.** Think of LEGO. Whole words are custom pieces: perfect fit, but you would need millions of them. Single letters are 1×1 bricks: you can build anything, but every model takes forever to assemble. **Subword tokenizers** are a standard kit of common chunks ("ing", "un", "token") plus single bricks for anything rare.

\`\`\`
"Tokenization is unbelievable!"
→ ["Token", "ization", " is", " unbel", "ievable", "!"]
→ [ 3404,    2065,     318,   15452,   11203,    0 ]
\`\`\`

> In the playground, train a tiny BPE tokenizer on your own text and watch merges appear one by one.
`,
        },
        {
          title: 'Word, character and subword tokenizers',
          body: `
| Approach | Pros | Cons |
|---|---|---|
| **Word** | Meaningful units | Huge vocabulary; unknown words become [UNK]; "run" and "running" unrelated |
| **Character / byte** | Tiny vocab, no unknowns | Very long sequences; the model must learn spelling from scratch |
| **Subword (BPE, WordPiece, Unigram)** | Common words = 1 token, rare words split into known pieces, no unknowns | Splits can be unintuitive |

Modern LLMs use subword tokenizers with vocabularies of roughly **32k–200k** tokens. **Byte-level BPE** (GPT family) starts from 256 raw bytes, so *any* string, including emoji and code, can be encoded.

Rule of thumb for English: **1 token ≈ 4 characters ≈ ¾ of a word**. Other languages and code often need more tokens per word, which means higher cost and shorter effective context.
`,
        },
        {
          title: 'Byte-pair encoding, step by step',
          body: `
**Training** the tokenizer (done once, on a big corpus):
1. Start with a vocabulary of single characters (or bytes).
2. Count every adjacent pair of symbols in the corpus.
3. **Merge** the most frequent pair into a new symbol; add it to the vocabulary.
4. Repeat until the vocabulary reaches the target size.

\`\`\`
corpus: "low low low lower lowest"
start:  l o w   l o w   l o w   l o w e r   l o w e s t
merge 1: (l,o) → "lo"     lo w  lo w  lo w  lo w e r  lo w e s t
merge 2: (lo,w) → "low"   low  low  low  low e r  low e s t
merge 3: (low,e) → "lowe" low  low  low  lowe r  lowe s t
\`\`\`

**Encoding** new text: apply the learned merges in the same order. "lowly" → \`low\` + \`l\` + \`y\`.

**WordPiece** (BERT) picks merges by likelihood gain instead of raw frequency; **Unigram** (SentencePiece) starts big and prunes. **SentencePiece** treats spaces as a symbol (▁), so it works for languages without spaces.
`,
        },
        {
          title: 'Special tokens and chat templates',
          body: `
Tokenizers reserve special tokens:
- \`<|endoftext|>\`, \`<s>\`, \`</s>\`: document or sequence boundaries
- \`[CLS]\`, \`[SEP]\`, \`[MASK]\`, \`[PAD]\`: BERT-style tasks and padding
- Chat models use role markers, such as \`<|im_start|>user … <|im_end|>\`.

A **chat template** is the exact format that turns a list of messages into one token sequence. Using the wrong template for an open-weight model is a classic cause of mysteriously bad outputs.
`,
        },
        {
          title: 'Why tokenization causes weird LLM bugs',
          body: `
Many famous LLM failures are tokenization artefacts:

- **Counting letters** ("how many r's in strawberry?"): the model sees tokens like \`str\` \`awberry\`, not letters.
- **Arithmetic**: numbers split inconsistently ("1234" may be one token, "12345" two), so digit alignment is hard. Some tokenizers split numbers into single digits to help.
- **Leading spaces**: " hello" and "hello" are different tokens; trailing spaces in prompts can hurt completions.
- **Non-English cost**: the same sentence can take 2–3× more tokens in Hindi or Thai than in English: more cost, less context.
- **Glitch tokens**: tokens that were in the tokenizer's training data but almost never in the model's, producing bizarre behaviour.
- **Code**: whitespace-heavy languages waste tokens unless indentation runs are merged.

> Context windows, pricing and rate limits are all measured in **tokens**, not characters or words.
`,
        },
        {
          title: 'Worked example: estimating cost',
          body: `
You summarise 10,000 support tickets averaging 600 words each, producing 100-word summaries.

- Input: 600 words ≈ 800 tokens; output: 100 words ≈ 135 tokens.
- Total: 10,000 × 800 = **8M input tokens**, 10,000 × 135 = **1.35M output tokens**.
- At, say, $3 per million input tokens and $15 per million output: 8 × $3 + 1.35 × $15 ≈ **$44**.

Output tokens usually cost more than input (each one needs a sequential decoding step). Always measure with the actual tokenizer (for example \`tiktoken\` or the model's tokenizer API) rather than guessing.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Text → tokens → integer IDs → embeddings.
- Subword (BPE/WordPiece/Unigram) balances vocab size and sequence length; byte-level BPE never hits unknowns.
- BPE: repeatedly merge the most frequent adjacent pair.
- ~4 chars per token in English; more for other languages and code.
- Tokenization explains letter-counting, arithmetic and whitespace quirks.
- Use the model's **own tokenizer and chat template**.
`,
        },
      ],
      questions: [
        {
          q: 'Why do LLMs use subword tokenization instead of words or characters?',
          level: 'Beginner',
          a: 'Word vocabularies are huge and cannot represent unseen words; character-level sequences are very long, making attention expensive and learning harder. Subwords keep common words as single tokens while composing rare or new words from smaller known pieces, giving a manageable vocabulary with no unknown tokens and reasonable sequence lengths.',
        },
        {
          q: 'Explain how byte-pair encoding builds its vocabulary.',
          level: 'Intermediate',
          a: 'Start from individual characters or bytes. Repeatedly count all adjacent symbol pairs in the training corpus, merge the most frequent pair into a new symbol, and record the merge. Stop at the target vocabulary size. To encode new text, apply the recorded merges in order.',
        },
        {
          q: 'Why are LLMs bad at counting letters in a word?',
          level: 'Intermediate',
          a: 'They never see letters directly: "strawberry" might be two or three subword tokens whose IDs carry no explicit spelling. The model must have memorised each token’s spelling from indirect evidence, which is unreliable. Forcing a character-level view (spelling the word out first, or using code) fixes it.',
        },
        {
          q: 'What are the fairness and cost implications of tokenizers for non-English languages?',
          level: 'Advanced',
          a: 'Tokenizers trained mostly on English split other scripts into many more tokens per word. Users of those languages pay more per request, get less effective context, see higher latency, and may get worse quality because each token carries less information. Mitigations include multilingual tokenizer training with balanced corpora and larger vocabularies.',
        },
      ],
      quiz: [
        {
          q: 'Roughly how many tokens is 1,000 English words?',
          options: ['250', '~1,300', '4,000', '10,000'],
          answer: 1,
          explain: 'About ¾ of a word per token, so ~1.3 tokens per word.',
        },
        {
          q: 'BPE merges which pair at each step?',
          options: ['A random pair', 'The most frequent adjacent pair', 'The longest pair', 'Pairs of whole words only'],
          answer: 1,
          explain: 'Frequency-driven greedy merging.',
        },
        {
          q: 'Byte-level BPE guarantees:',
          options: ['One token per word', 'No unknown tokens: any byte string can be encoded', 'Equal cost in every language', 'Perfect arithmetic'],
          answer: 1,
          explain: 'The base vocabulary contains all 256 byte values.',
        },
        {
          q: 'An open-weight chat model gives strange answers. A common culprit is:',
          options: ['Too much VRAM', 'The wrong chat template', 'Using bf16', 'Short prompts'],
          answer: 1,
          explain: 'The model expects the exact special-token format it was fine-tuned on.',
        },
      ],
    },
    {
      slug: 'embeddings',
      title: 'Embeddings & Vector Similarity',
      level: 'Intermediate',
      minutes: 17,
      summary: 'Represent meaning as points in space: word2vec intuition, contextual embeddings, sentence embeddings, cosine similarity, and vector search with approximate nearest neighbours.',
      tags: ['embeddings', 'word2vec', 'cosine similarity', 'vector database', 'ANN', 'HNSW', 'semantic search'],
      playground: 'embeddings',
      playgroundName: 'Embedding space playground',
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** an embedding is a list of numbers placing a word, sentence, image or user in a space where **similar meaning = nearby points**.

**An analogy.** A map of a city. You cannot describe "what a neighbourhood is like" with one number, but with coordinates, nearby places tend to be similar: cafés cluster in one area, factories in another. Embeddings are coordinates in a "meaning map" with hundreds of dimensions instead of two.

\`\`\`
"king"   → [0.21, −0.40, 0.88, …]   (e.g. 768 numbers)
"queen"  → [0.19, −0.35, 0.91, …]   close to king
"banana" → [−0.70, 0.52, 0.03, …]   far away
\`\`\`

> In the playground, compute similarities between words and try the famous analogy king − man + woman.
`,
        },
        {
          title: 'Where embeddings come from',
          body: `
**One-hot vectors** (a 1 in the slot for the word, 0 elsewhere) are huge and every pair is equally different. Embeddings are dense and **learned**.

- **word2vec (2013)**: train a shallow network to predict a word from its neighbours (CBOW) or neighbours from a word (skip-gram). "You shall know a word by the company it keeps." Words used in similar contexts get similar vectors.
- **GloVe**: factorise word co-occurrence statistics.
- **Embedding layer in any network**: a lookup table \`E[vocab_size × d]\`; row i is token i's vector, learned by backprop with the rest of the model.
- **Contextual embeddings (BERT, GPT)**: the vector for "bank" differs in "river bank" and "bank loan", because each layer mixes in context.
- **Sentence/document embeddings** (Sentence-BERT, modern embedding APIs): trained with **contrastive learning**, pulling matching pairs (question ↔ answer, caption ↔ image) together and pushing others apart.
- **CLIP**: images and text in the *same* space, which enables text-to-image search.
`,
        },
        {
          title: 'Measuring similarity',
          body: `
| Measure | Formula | Notes |
|---|---|---|
| **Cosine similarity** | a·b / (\\|a\\|\\|b\\|) | Angle only; the standard for text embeddings |
| **Dot product** | a·b | Equals cosine if vectors are normalised; faster |
| **Euclidean (L2)** | \\|a − b\\| | Straight-line distance; for normalised vectors it ranks the same as cosine |

Most embedding models output normalised vectors, so dot product = cosine.

**Famous arithmetic:** \`vec(king) − vec(man) + vec(woman) ≈ vec(queen)\`. Directions in the space can encode relationships (gender, tense, capital-of). It is approximate and cherry-picked in demos, but the geometry is real.
`,
        },
        {
          title: 'Vector search at scale',
          body: `
Semantic search: embed every document once; at query time embed the query and find the **nearest neighbours**.

Exact search compares against every vector: O(N·d). Fine for 100k vectors, too slow for a billion. **Approximate nearest neighbour (ANN)** indexes trade a little recall for huge speed-ups:

| Index | Idea |
|---|---|
| **HNSW** | Multi-layer "small world" graph; greedily hop towards the query. Fast, high recall, memory-hungry. The most popular. |
| **IVF** | k-means the vectors into buckets; search only the nearest few buckets |
| **PQ (product quantisation)** | Compress vectors into short codes; massive memory savings |
| **ScaNN, DiskANN** | Optimised variants for scale or SSDs |

**Vector databases** (pgvector, Pinecone, Weaviate, Qdrant, Milvus, Elasticsearch/OpenSearch) wrap ANN with metadata filtering, updates and replication.
`,
        },
        {
          title: 'Uses and pitfalls',
          body: `
**Uses:** semantic search, RAG retrieval (next module), recommendations (user and item embeddings), clustering and deduplication, classification with a small head, anomaly detection.

**Pitfalls:**
- **Different models → incompatible spaces.** Never compare vectors from two embedding models; re-embed everything when you switch.
- **Domain mismatch**: general embeddings can blur legal, medical or code distinctions. Evaluate on your data; consider fine-tuning.
- **Keyword blindness**: embeddings can miss exact IDs, error codes and names. **Hybrid search** (BM25 keyword + vectors) usually wins.
- **Asymmetric queries**: short questions vs long passages; some models need prefixes like "query:" / "passage:".
- **Bias**: embeddings absorb societal biases present in the training text.
`,
        },
        {
          title: 'Worked example: cosine similarity',
          body: `
Toy 3-D embeddings:

\`\`\`
cat   = [0.9, 0.8, 0.1]
dog   = [0.8, 0.9, 0.2]
stock = [0.1, 0.2, 0.95]
\`\`\`

cat · dog = 0.72 + 0.72 + 0.02 = 1.46; |cat| = √(0.81 + 0.64 + 0.01) = 1.208; |dog| = √(0.64 + 0.81 + 0.04) = 1.221
cos(cat, dog) = 1.46 / (1.208 × 1.221) ≈ **0.99**

cat · stock = 0.09 + 0.16 + 0.095 = 0.345; |stock| ≈ 0.976
cos(cat, stock) = 0.345 / (1.208 × 0.976) ≈ **0.29**

So "cat" is far more similar to "dog" than to "stock".
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Embedding = dense learned vector; nearby = similar.
- word2vec (static) → BERT/GPT (contextual) → contrastive sentence embeddings → CLIP (multimodal).
- Use **cosine** (or dot product on normalised vectors).
- ANN indexes: **HNSW**, IVF, PQ. Vector DBs add filtering and ops.
- Do not mix embedding models; use **hybrid search**; evaluate on your domain.
`,
        },
      ],
      questions: [
        {
          q: 'What is an embedding and why is it better than one-hot encoding?',
          level: 'Beginner',
          a: 'An embedding is a dense, learned, low-dimensional vector representation where geometric closeness reflects semantic similarity. One-hot vectors are huge, sparse and treat every pair of items as equally unrelated, so models cannot generalise between similar items; embeddings share statistical strength across related words or items.',
        },
        {
          q: 'How are modern sentence-embedding models trained?',
          level: 'Advanced',
          a: 'Usually with contrastive learning: a transformer encoder (often pooled to one vector) is trained so that embeddings of positive pairs (query–relevant passage, paraphrases, caption–image) have high similarity while other examples in the batch act as negatives (InfoNCE loss). Hard negatives, large batches and multi-stage training (weakly supervised pre-training, then curated fine-tuning) are key.',
        },
        {
          q: 'Explain how HNSW speeds up nearest-neighbour search.',
          level: 'Advanced',
          a: 'HNSW builds a hierarchy of proximity graphs: sparse upper layers with long-range links and dense lower layers with local links. A query starts at the top, greedily moves to the neighbour closest to the query, then descends a layer and repeats. This visits only a tiny fraction of vectors (roughly logarithmic) while achieving high recall, at the cost of memory for the graph links.',
        },
        {
          q: 'Your semantic search misses queries containing exact product codes. Why, and what do you do?',
          level: 'Intermediate',
          a: 'Dense embeddings capture meaning, not exact strings, so arbitrary codes are poorly represented. Add lexical search (BM25) and combine scores (hybrid search, for example reciprocal rank fusion), use metadata filters for structured fields, and consider a re-ranker on the merged candidates.',
        },
      ],
      quiz: [
        {
          q: 'Cosine similarity ignores:',
          options: ['Direction', 'Vector magnitude (length)', 'Dimensions', 'Both'],
          answer: 1,
          explain: 'It measures only the angle between vectors.',
        },
        {
          q: 'You switch embedding models. Existing vectors in your DB should be:',
          options: ['Kept, they are compatible', 'Re-embedded with the new model', 'Normalised', 'Averaged with new ones'],
          answer: 1,
          explain: 'Each model defines its own space; cross-model similarity is meaningless.',
        },
        {
          q: 'Which index is a layered proximity graph?',
          options: ['IVF', 'PQ', 'HNSW', 'B-tree'],
          answer: 2,
          explain: 'Hierarchical Navigable Small World.',
        },
        {
          q: 'In BERT, the embedding of "bank" in "river bank" vs "bank account" is:',
          options: ['Identical', 'Different: embeddings are contextual', 'Undefined', 'Always zero'],
          answer: 1,
          explain: 'Each layer mixes in context through attention.',
        },
      ],
    },
    {
      slug: 'attention-transformers',
      title: 'Attention & the Transformer',
      level: 'Advanced',
      minutes: 25,
      summary: 'Self-attention from first principles (queries, keys, values), multi-head attention, positional encoding, the transformer block, and encoder vs decoder architectures.',
      tags: ['attention', 'self-attention', 'QKV', 'multi-head', 'transformer', 'positional encoding', 'causal mask', 'RoPE'],
      playground: 'attention',
      playgroundName: 'Self-attention playground',
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** self-attention lets every token look at every other token, decide how relevant each one is, and pull in a weighted mix of their information.

**An analogy.** A library lookup.
- Each word writes a **query**: "I'm the word *it*. I'm looking for the noun I refer to."
- Each word also has a **key**, a label on its spine: "I'm *animal*, a noun, the subject".
- And a **value**: the actual content on its pages.
The query is compared with every key (dot product); good matches get high weights; the word reads a weighted blend of the values.

\`\`\`
"The animal didn't cross the street because it was too tired."
attention from "it": animal 0.62, street 0.08, tired 0.11, …
\`\`\`

> In the playground, change the temperature and the causal mask and watch the attention heatmap redistribute.
`,
        },
        {
          title: 'Scaled dot-product attention',
          body: `
Each token's embedding x is projected three ways with learned matrices:

\`\`\`
Q = X·W_Q     (queries)
K = X·W_K     (keys)
V = X·W_V     (values)

Attention(Q, K, V) = softmax( Q·Kᵀ / √d_k ) · V
\`\`\`

Step by step for n tokens:
1. **Scores** = Q·Kᵀ → an n×n matrix: how much token i attends to token j.
2. **Scale** by √d_k. Without it, dot products grow with dimension, softmax becomes nearly one-hot, and gradients vanish.
3. **Mask** (decoders): set scores for future positions to −∞ so token i cannot see tokens after it (**causal mask**).
4. **Softmax** each row → attention weights summing to 1.
5. **Weighted sum** of values → a new, context-aware vector per token.

Cost: the n×n matrix makes attention **O(n²)** in sequence length, the main reason long context is expensive.
`,
        },
        {
          title: 'Multi-head attention',
          body: `
One attention pattern is limiting: a word might need to track its subject, its object, and nearby punctuation simultaneously.

**Multi-head attention** runs h attention operations in parallel, each with its own smaller W_Q, W_K, W_V (dimension d/h), then concatenates the results and projects back:

\`\`\`
head_i = Attention(X·W_Qⁱ, X·W_Kⁱ, X·W_Vⁱ)
MultiHead = Concat(head_1 … head_h) · W_O
\`\`\`

Interpretability research finds heads specialising: previous-token heads, syntax heads, and **induction heads** that copy patterns ("A B … A → B"), which underlie in-context learning.

Efficiency variants: **multi-query (MQA)** and **grouped-query attention (GQA)** share keys and values across heads, which shrinks the KV cache used at inference (Module 6).
`,
        },
        {
          title: 'Positional information',
          body: `
Attention is a weighted *set* operation: shuffle the tokens and the outputs just shuffle too. "Dog bites man" = "man bites dog" without positional information.

| Method | Idea | Used in |
|---|---|---|
| Sinusoidal | Add fixed sine/cosine patterns of different frequencies | Original transformer |
| Learned absolute | Learn one vector per position | GPT-2, BERT |
| **RoPE** (rotary) | Rotate Q and K by position-dependent angles, so their dot product depends on *relative* distance | LLaMA, most modern LLMs |
| ALiBi | Subtract a penalty proportional to distance from scores | Some long-context models |

RoPE plus scaling tricks (position interpolation, YaRN) are how models are extended to longer contexts than they were pre-trained on.
`,
        },
        {
          title: 'The transformer block',
          body: `
A transformer is a stack of identical blocks (12 in BERT-base, 96 in GPT-3, around 80–120 in large modern models):

\`\`\`
x = x + MultiHeadAttention(LayerNorm(x))     # tokens exchange information
x = x + FeedForward(LayerNorm(x))            # each token processed independently
\`\`\`

- **Attention** = communication between tokens.
- **Feed-forward network (MLP)**: two linear layers with GELU/SwiGLU, typically 4× wider than the model dimension. Holds much of the model's "knowledge"; about two-thirds of the parameters.
- **Residual connections + (pre-)LayerNorm** keep deep stacks trainable.
- **Mixture-of-Experts (MoE)** replaces the single FFN with many expert FFNs and a router that sends each token to only 1–2 of them: more parameters at the same compute per token.

Final step for language models: a linear "unembedding" to vocabulary size, then softmax over the next token.
`,
        },
        {
          title: 'Encoder, decoder, encoder–decoder',
          body: `
| Type | Attention | Pre-training | Examples | Best for |
|---|---|---|---|---|
| **Encoder-only** | Bidirectional (sees all tokens) | Masked language modelling | BERT, RoBERTa | Classification, embeddings, NER |
| **Decoder-only** | Causal (sees only the past) | Next-token prediction | GPT, LLaMA, Claude, Gemini | Generation, chat, general-purpose LLMs |
| **Encoder–decoder** | Encoder bidirectional + decoder causal with **cross-attention** to the encoder | Span corruption / seq2seq | T5, BART, Whisper | Translation, summarisation, speech-to-text |

Decoder-only won for general LLMs: one simple objective that scales, and any task can be phrased as "continue this text".
`,
        },
        {
          title: 'Worked example: attention on three tokens',
          body: `
Tokens: "the", "cat", "sat". With d_k = 2:

\`\`\`
Q (for "sat") = [1, 1]
K: the = [0, 1],  cat = [2, 1],  sat = [1, 0]
V: the = [1, 0],  cat = [0, 1],  sat = [1, 1]
\`\`\`

1. Scores: [1·0 + 1·1, 1·2 + 1·1, 1·1 + 1·0] = [1, 3, 1]
2. Scale by √2 ≈ 1.414: [0.71, 2.12, 0.71]
3. Softmax: e^0.71 ≈ 2.03, e^2.12 ≈ 8.33 → total 12.39 → weights **[0.16, 0.67, 0.16]**
4. Output = 0.16·[1,0] + 0.67·[0,1] + 0.16·[1,1] = **[0.33, 0.84]**

"sat" mostly absorbs information from "cat": the verb attends to its subject.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Attention(Q,K,V) = softmax(QKᵀ/√d_k)·V.
- Q = what I'm looking for; K = what I contain; V = what I give.
- √d_k scaling keeps softmax from saturating; the causal mask hides the future.
- Multi-head = several attention patterns in parallel; GQA/MQA shrink the KV cache.
- Positions: sinusoidal, learned, **RoPE** (relative, the modern default).
- Block = x + Attn(LN(x)); x + FFN(LN(x)). FFN holds most parameters; MoE scales it.
- Encoder (BERT) / decoder (GPT) / encoder–decoder (T5). Attention is **O(n²)**.
`,
        },
      ],
      questions: [
        {
          q: 'Explain self-attention as you would to a junior engineer.',
          level: 'Intermediate',
          a: 'Each token produces a query (what it is looking for), a key (what it offers) and a value (its content), all via learned linear projections. A token’s query is dot-multiplied with every key to score relevance, the scores are scaled and softmaxed into weights, and the token’s new representation is the weighted sum of all values. Every token can thus gather information from any other token in one step.',
        },
        {
          q: 'Why divide by √d_k in scaled dot-product attention?',
          level: 'Advanced',
          a: 'If Q and K entries have unit variance, their dot product has variance d_k, so scores grow with dimension. Large scores push softmax into a near one-hot regime where gradients are tiny. Dividing by √d_k keeps the score variance around 1, so the softmax stays in a well-conditioned range.',
        },
        {
          q: 'Why does a decoder-only transformer need a causal mask?',
          level: 'Intermediate',
          a: 'It is trained to predict each next token from the previous ones, all positions in parallel. Without the mask, position i could attend to token i+1, the very answer it must predict, so training would be trivially leaked and the model would fail at generation time, when future tokens do not exist yet.',
        },
        {
          q: 'What is the computational bottleneck of attention for long contexts and how is it addressed?',
          level: 'Expert',
          a: 'Time and memory for the n×n score matrix grow as O(n²), and at inference the KV cache grows linearly with context and dominates memory. Mitigations: FlashAttention (IO-aware tiling avoiding materialising the full matrix; exact, much faster), GQA/MQA to shrink the KV cache, sliding-window or sparse attention, linear-attention and state-space alternatives, KV-cache quantisation, and RoPE scaling to extend context.',
        },
        {
          q: 'Compare encoder-only, decoder-only and encoder–decoder transformers.',
          level: 'Intermediate',
          a: 'Encoder-only (BERT) uses bidirectional attention and is trained with masked-token prediction; excellent for understanding tasks and embeddings, not for generation. Decoder-only (GPT) uses causal attention with next-token prediction and generates naturally; it is the dominant general LLM design. Encoder–decoder (T5, Whisper) encodes the input bidirectionally and decodes with cross-attention; strong for input-to-output transformation like translation and speech recognition.',
        },
      ],
      quiz: [
        {
          q: 'In attention, the n×n score matrix is computed from:',
          options: ['V·Vᵀ', 'Q·Kᵀ', 'K·Vᵀ', 'X·X'],
          answer: 1,
          explain: 'Queries dot keys give relevance scores; values are then mixed by the weights.',
        },
        {
          q: 'Without positional encoding, a transformer treats its input as:',
          options: ['A sequence', 'A set: word order is invisible', 'A graph', 'An image'],
          answer: 1,
          explain: 'Attention is permutation-equivariant.',
        },
        {
          q: 'Which part of a transformer block holds most parameters?',
          options: ['LayerNorm', 'The feed-forward MLP', 'Positional encoding', 'Softmax'],
          answer: 1,
          explain: 'The FFN is typically 4× wider than the model and accounts for about two-thirds of the parameters.',
        },
        {
          q: 'Doubling the context length makes the attention score computation roughly:',
          options: ['Same cost', '2× cost', '4× cost', '8× cost'],
          answer: 2,
          explain: 'O(n²): (2n)² = 4n².',
        },
      ],
    },
    modernLlm,
    {
      slug: 'llm-training',
      title: 'How LLMs Are Trained',
      level: 'Advanced',
      minutes: 22,
      summary: 'Pre-training on trillions of tokens, data curation, scaling laws and Chinchilla, emergent abilities, then instruction tuning and preference alignment: the full pipeline from raw web text to a helpful assistant.',
      tags: ['pre-training', 'scaling laws', 'Chinchilla', 'instruction tuning', 'SFT', 'RLHF', 'data curation', 'distributed training'],
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** an LLM is built in stages: first it reads a huge slice of the internet learning to predict the next token (gaining knowledge and skills), then it is taught to follow instructions and to behave the way people prefer.

**An analogy.**
1. **Pre-training** = a child who has read every book in a giant library. Enormously knowledgeable, but if you ask a question they might just continue your sentence or write another question.
2. **Supervised fine-tuning (SFT)** = an apprenticeship: thousands of examples of "here is a request, here is an excellent response".
3. **Preference tuning (RLHF / DPO)** = coaching from feedback: "this answer is better than that one", refining tone, helpfulness and safety.

\`\`\`
raw text ──► base model ──► SFT model ──► aligned assistant
          (pre-training)   (instructions)   (preferences)
           ~99% of compute
\`\`\`
`,
        },
        {
          title: 'Pre-training: next-token prediction at scale',
          body: `
Objective: for every position in every document, minimise cross-entropy on the actual next token.

\`\`\`
"The capital of France is" → maximise P("Paris")
\`\`\`

Why this simple task teaches so much: to predict the next token well across the whole internet, the model must learn grammar, facts, reasoning patterns, coding conventions and how characters in a story behave. Prediction requires compression; compression requires understanding regularities.

**Scale of modern runs:** 10–30+ trillion tokens; thousands to tens of thousands of GPUs for weeks or months.

**Distributed training** splits the work:
- **Data parallelism**: each GPU has a model copy and a different batch; gradients are averaged. (FSDP/ZeRO shard optimiser states and weights to save memory.)
- **Tensor parallelism**: split individual matrix multiplies across GPUs.
- **Pipeline parallelism**: different layers on different GPUs.
- **Expert parallelism** for MoE models.
`,
        },
        {
          title: 'Data: the real secret sauce',
          body: `
Data quality often matters more than architecture tweaks.

Pipeline for web data:
1. **Collect**: Common Crawl, books, code (GitHub), papers, Wikipedia, forums, multilingual text.
2. **Extract** clean text from HTML.
3. **Filter**: language ID, quality classifiers (does this look like a reference text?), heuristics (too short, boilerplate, spam), toxicity and PII removal.
4. **Deduplicate**: exact and near-duplicate (MinHash). Duplicates waste compute and increase memorisation.
5. **Mix**: choose proportions (web, code, maths, books, multilingual); upsample high-quality sources.
6. **Decontaminate**: remove benchmark test sets so evaluations stay honest.

Increasingly, **synthetic data** (generated by strong models, verified where possible) is used for maths, code and reasoning. Late in training, **annealing** on the highest-quality data gives an extra boost.
`,
        },
        {
          title: 'Scaling laws',
          body: `
Loss falls as a smooth **power law** in model size N, data D, and compute C (≈ 6·N·D FLOPs for training). This made progress predictable: train small models, fit the curve, extrapolate to the big run.

**Kaplan et al. (2020)** suggested growing model size faster than data.
**Chinchilla (Hoffmann et al., 2022)** corrected this: for a fixed compute budget, scale parameters and tokens **equally**, roughly **20 tokens per parameter**. Chinchilla (70B, 1.4T tokens) beat Gopher (280B, 300B tokens) using the same compute.

**In practice today** models are trained far beyond "Chinchilla-optimal" (for example an 8B model on 15T tokens, ~1,900 tokens per parameter) because **inference** cost depends on model size: a smaller model trained longer is cheaper to serve to millions of users.

**Emergent abilities**: some skills seem to appear suddenly at scale (multi-step arithmetic, in-context learning). Some of that "suddenness" is an artefact of all-or-nothing metrics; with smoother metrics improvement is often gradual.
`,
        },
        {
          title: 'Post-training: SFT and preference alignment',
          body: `
**Supervised fine-tuning (SFT / instruction tuning):** train on curated (prompt, ideal response) pairs, often tens of thousands to millions. Loss is applied only on the response tokens. Teaches format, following instructions, multi-turn chat, tool-call syntax and refusing harmful requests.

**Preference optimisation:**
- **RLHF**: humans compare pairs of responses → train a **reward model** to predict preferences → optimise the LLM with RL (PPO) to maximise reward, with a KL penalty to stay close to the SFT model (prevents **reward hacking** and gibberish).
- **DPO** (Direct Preference Optimisation): skip the reward model and RL loop; a simple classification-style loss directly on preferred vs rejected pairs. Simpler and widely used.
- **RLAIF / Constitutional AI**: AI feedback guided by written principles replaces much of the human labelling.

**Reasoning models** add **RL with verifiable rewards**: on maths and coding problems with checkable answers, reward correct final answers, letting the model learn long chains of thought, self-checking and backtracking. More "thinking" tokens at inference then improve accuracy (**test-time compute scaling**).

Fine-tuning details (LoRA etc.) are in Module 5.
`,
        },
        {
          title: 'Worked example: back-of-envelope compute',
          body: `
Train a 7B-parameter model on 2T tokens.

\`\`\`
FLOPs ≈ 6 × N × D = 6 × 7e9 × 2e12 = 8.4e22 FLOPs
\`\`\`

A modern accelerator might sustain ~400 TFLOP/s (4e14) in bf16 at ~40% utilisation of a much higher peak:

\`\`\`
GPU-seconds = 8.4e22 / 4e14 = 2.1e8 s ≈ 58,000 GPU-hours
On 1,024 GPUs → ~57 hours (~2.4 days)
\`\`\`

At ~$2 per GPU-hour that is roughly **$120k** of compute, before failed runs, experiments, data work and post-training. Frontier models are thousands of times larger in compute.

Memory: weights in bf16 = 14 GB; with AdamW (fp32 master weights + 2 moments ≈ 16 bytes/param total) ≈ **112 GB** before activations, hence sharding across GPUs.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Pipeline: **pre-train (next-token) → SFT (instructions) → preference tuning (RLHF/DPO) → (RL on verifiable tasks for reasoning)**.
- Data curation (filter, dedupe, mix, decontaminate) is decisive.
- Training compute ≈ **6·N·D** FLOPs.
- Chinchilla: ~20 tokens/param is compute-optimal; production models over-train for cheaper inference.
- RLHF = reward model + PPO + KL penalty; DPO = direct preference loss.
- Parallelism: data (FSDP/ZeRO), tensor, pipeline, expert.
`,
        },
      ],
      questions: [
        {
          q: 'Walk through the stages that turn raw text into a chat assistant.',
          level: 'Intermediate',
          a: '1) Pre-training on trillions of curated tokens with next-token prediction gives a base model with broad knowledge but no conversational behaviour. 2) Supervised fine-tuning on high-quality instruction/response pairs teaches it to follow instructions and use a chat format. 3) Preference optimisation (RLHF with a reward model and PPO, or DPO) aligns outputs with human preferences for helpfulness, honesty and harmlessness. Reasoning models add RL on verifiable tasks. Safety evaluations and red-teaming run throughout.',
        },
        {
          q: 'What did the Chinchilla paper show, and why do labs train "past Chinchilla" anyway?',
          level: 'Advanced',
          a: 'For a fixed training compute budget, loss is minimised by scaling parameters and training tokens roughly equally (about 20 tokens per parameter), so many earlier models were under-trained. Labs now train smaller models on far more tokens because total cost includes inference: a smaller model costs less per query forever, so spending extra training compute to make it stronger pays off at deployment scale.',
        },
        {
          q: 'Explain RLHF and the role of the KL penalty.',
          level: 'Advanced',
          a: 'Human labellers rank model responses; a reward model learns to predict those preferences; the policy (the LLM) is optimised with RL (usually PPO) to maximise the reward. The KL-divergence penalty keeps the policy close to the SFT reference model, preventing it from drifting into strange text that exploits weaknesses of the reward model (reward hacking) and preserving language quality and diversity.',
        },
        {
          q: 'Estimate the training FLOPs for a 70B model on 15T tokens.',
          level: 'Advanced',
          a: '6 × 7e10 × 1.5e13 = 6.3e24 FLOPs. At an effective 4e14 FLOP/s per GPU, that is about 1.6e10 GPU-seconds ≈ 4.4 million GPU-hours: for example roughly 75 days on 2,500 GPUs.',
        },
        {
          q: 'Why is deduplication important in pre-training data?',
          level: 'Intermediate',
          a: 'Duplicates waste compute on repeated content, skew the data mix towards whatever is copied most (boilerplate, spam), increase verbatim memorisation (privacy and copyright risk), and can contaminate evaluations if benchmark items appear many times. Near-duplicate removal with MinHash/LSH measurably improves model quality per FLOP.',
        },
      ],
      quiz: [
        {
          q: 'Training compute in FLOPs is approximately:',
          options: ['N + D', '2·N·D', '6·N·D', 'N²·D'],
          answer: 2,
          explain: '~2·N·D for the forward pass and ~4·N·D for the backward pass.',
        },
        {
          q: 'Chinchilla’s compute-optimal ratio is roughly:',
          options: ['1 token per parameter', '20 tokens per parameter', '1,000 tokens per parameter', '20 parameters per token'],
          answer: 1,
          explain: 'Chinchilla: 70B parameters, 1.4T tokens.',
        },
        {
          q: 'DPO differs from classic RLHF by:',
          options: ['Using no preference data', 'Optimising directly on preference pairs without a separate reward model or RL loop', 'Only working on images', 'Requiring more GPUs'],
          answer: 1,
          explain: 'It derives a closed-form loss from the RLHF objective.',
        },
        {
          q: 'In SFT, the loss is usually computed on:',
          options: ['The prompt tokens', 'The response tokens only', 'Random tokens', 'No tokens'],
          answer: 1,
          explain: 'The model should learn to produce responses, not to predict user prompts.',
        },
      ],
    },
    {
      slug: 'decoding-sampling',
      title: 'Decoding: Temperature, Top-k, Top-p',
      level: 'Intermediate',
      minutes: 14,
      summary: 'How an LLM turns a probability distribution into text: greedy, beam search, temperature, top-k, nucleus (top-p) and min-p sampling, plus repetition penalties and structured output.',
      tags: ['decoding', 'sampling', 'temperature', 'top-k', 'top-p', 'beam search', 'logits'],
      playground: 'sampling',
      playgroundName: 'Sampling playground',
      steps: [
        {
          title: 'Start here: the mental model',
          body: `
**In one sentence:** at each step an LLM outputs a probability for every possible next token, and the **decoding strategy** decides which one to actually pick.

**An analogy.** A jazz musician choosing the next note.
- **Greedy** always plays the single most expected note: correct but boring, and it can loop.
- **Temperature** is how adventurous they feel: low = safe, high = experimental, too high = noise.
- **Top-k / top-p** keep only the notes that would sound reasonable, then improvise among those.

\`\`\`
"The cat sat on the" → mat 0.41, floor 0.18, sofa 0.12, roof 0.05, … , banana 0.0001
\`\`\`

> In the playground, raise the temperature and watch probability flow to unlikely words; then use top-p to cut the long tail.
`,
        },
        {
          title: 'Deterministic strategies',
          body: `
- **Greedy**: always the argmax token. Fast, deterministic, good for short factual answers and extraction; prone to repetition loops in long text.
- **Beam search**: keep the B most probable partial sequences at each step, return the best full sequence. Good for translation and speech recognition (one right answer); produces bland, repetitive text for open-ended generation.

Note: even "temperature 0" API calls may not be perfectly deterministic, because of batching and floating-point non-associativity on GPUs.
`,
        },
        {
          title: 'Temperature',
          body: `
Divide logits by T before softmax:

\`\`\`
p_i = softmax(z_i / T)
\`\`\`

| T | Effect |
|---|---|
| → 0 | Approaches greedy (all mass on the top token) |
| 0.2–0.5 | Focused, consistent: code, extraction, factual Q&A |
| 0.7–1.0 | Natural, varied: chat, writing |
| > 1.2 | Flattened distribution, increasingly incoherent |

Temperature does **not** change the ranking of tokens; it changes how peaked the distribution is.
`,
        },
        {
          title: 'Truncation: top-k, top-p, min-p',
          body: `
Even at T = 1, sampling from the full 100k-token distribution occasionally picks something absurd from the long tail. Truncation removes the tail, then renormalises.

- **Top-k**: keep the k most likely tokens (for example k = 40). Simple, but a fixed k is too many when the model is confident and too few when many continuations are plausible.
- **Top-p (nucleus)**: keep the smallest set of tokens whose cumulative probability ≥ p (for example 0.9). Adapts: a confident step keeps 1–2 tokens, an open-ended one keeps dozens.
- **Min-p**: keep tokens with probability ≥ min_p × (top token's probability). Scales with confidence and works well at higher temperatures.

Order in most implementations: apply temperature → truncate (top-k / top-p / min-p) → renormalise → sample.
`,
        },
        {
          title: 'Other controls',
          body: `
- **Repetition / frequency / presence penalties**: lower logits of tokens already generated, reducing loops.
- **Stop sequences**: end generation when a string appears.
- **Max tokens**: hard cap on output length (and cost).
- **Logit bias**: push specific tokens up or down.
- **Constrained / structured decoding**: mask any token that would break a grammar or JSON schema, guaranteeing valid structured output.
- **Speculative decoding**: a small draft model proposes several tokens; the big model verifies them in one pass. Same output distribution, 2–3× faster (Module 6).
- **Self-consistency**: sample several reasoning paths at moderate temperature and take the majority answer, often more accurate on maths.
`,
        },
        {
          title: 'Worked example: temperature and top-p',
          body: `
Logits for four tokens: mat 2.0, floor 1.0, sofa 0.5, banana −1.0.

**T = 1:** e^z = 7.39, 2.72, 1.65, 0.37 → total 12.13 → **mat 0.61, floor 0.22, sofa 0.14, banana 0.03**

**T = 0.5** (logits doubled: 4, 2, 1, −2): e^z = 54.6, 7.39, 2.72, 0.14 → **mat 0.84, floor 0.11, sofa 0.04, banana 0.002**

**T = 2** (logits halved): e^z = 2.72, 1.65, 1.28, 0.61 → **mat 0.43, floor 0.26, sofa 0.20, banana 0.10**

**Top-p = 0.8 at T = 1:** sorted cumulative: mat 0.61 → +floor 0.83 ≥ 0.8, stop. Keep {mat, floor}, renormalise → **mat 0.73, floor 0.27**.
`,
        },
        {
          title: 'Cheat sheet',
          body: `
- Greedy / beam: deterministic; beam for translation, not for open-ended chat.
- **Temperature** sharpens (T < 1) or flattens (T > 1) the distribution without changing ranking.
- **Top-k** fixed count; **top-p** adaptive cumulative mass; **min-p** relative to the top token.
- Typical: code/extraction T ≈ 0–0.3; chat T ≈ 0.7, top-p ≈ 0.9–0.95.
- Penalties fight repetition; **constrained decoding** guarantees valid JSON.
`,
        },
      ],
      questions: [
        {
          q: 'What does temperature do mathematically?',
          level: 'Beginner',
          a: 'Logits are divided by T before the softmax. T < 1 exaggerates differences, concentrating probability on top tokens (more deterministic); T > 1 shrinks differences, flattening the distribution (more random). T → 0 approaches greedy decoding. The ranking of tokens does not change.',
        },
        {
          q: 'Top-k vs top-p: why was nucleus sampling introduced?',
          level: 'Intermediate',
          a: 'A fixed k ignores the shape of the distribution: when the model is confident, k = 40 still admits 39 unlikely tokens; when many continuations are plausible, k = 40 might cut good ones. Top-p keeps the smallest set covering probability mass p, so the candidate set adapts to the model’s confidence at each step.',
        },
        {
          q: 'Why is beam search a poor choice for chatbots but good for translation?',
          level: 'Intermediate',
          a: 'Beam search finds high-likelihood sequences. In translation there is a narrow set of correct outputs, so high likelihood correlates with quality. In open-ended generation, the highest-likelihood text is generic and repetitive (human text is not maximum-likelihood text), so sampling with truncation gives more natural, diverse output.',
        },
        {
          q: 'How can you guarantee an LLM returns valid JSON?',
          level: 'Advanced',
          a: 'Use constrained decoding: at each step, compute which tokens are valid continuations under the JSON schema or grammar (via a finite-state machine or parser) and mask all others before sampling. Many APIs expose this as "structured outputs". Without it, use low temperature, clear schema instructions, and validate/repair with retries.',
        },
      ],
      quiz: [
        {
          q: 'Setting temperature very close to 0 makes sampling behave like:',
          options: ['Uniform random', 'Greedy decoding', 'Beam search', 'Top-k with k = 100'],
          answer: 1,
          explain: 'All probability concentrates on the highest-logit token.',
        },
        {
          q: 'Probabilities sorted: 0.5, 0.3, 0.1, 0.1. With top-p = 0.75, how many tokens are kept?',
          options: ['1', '2', '3', '4'],
          answer: 1,
          explain: '0.5 < 0.75; 0.5 + 0.3 = 0.8 ≥ 0.75, so two tokens.',
        },
        {
          q: 'Temperature changes which token is most likely.',
          options: ['True', 'False'],
          answer: 1,
          explain: 'Dividing all logits by the same positive T preserves their order.',
        },
        {
          q: 'Best default for extracting fields from invoices into JSON:',
          options: ['T = 1.5, top-p 1.0', 'T ≈ 0 with constrained/structured output', 'Beam size 50', 'High repetition penalty'],
          answer: 1,
          explain: 'You want consistency and guaranteed structure.',
        },
      ],
    },
  ],
};
