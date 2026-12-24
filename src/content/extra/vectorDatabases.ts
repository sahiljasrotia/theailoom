import type { Topic } from '../types';

export const vectorDatabases: Topic = {
  slug: 'vector-databases',
  title: 'Vector Databases: How They Store & Search Meaning',
  level: 'Intermediate',
  minutes: 25,
  summary:
    'What a vector database keeps on disk and in memory, how records are written, how flat, IVF and HNSW indexes find neighbours, how quantisation shrinks vectors, how metadata filtering and deletes work, and how to choose and tune one.',
  tags: ['vector database', 'ANN', 'HNSW', 'IVF', 'product quantisation', 'recall', 'metadata filtering', 'pgvector'],
  playground: 'vectordb',
  playgroundName: 'Vector index playground',
  steps: [
    {
      title: 'Start here: the mental model',
      body: `
**In one sentence:** a vector database stores items next to a list of numbers that describes their meaning, and quickly returns the items whose numbers are closest to your query’s.

**An analogy.** A normal database is a library catalogue: give it the exact title and it finds the book. A vector database is a librarian who has read everything: say "something about growing up in a small town" and you get the closest matches, even if no title contains those words.

| | Ordinary database | Vector database |
|---|---|---|
| Question | Which rows **equal** this? | Which rows are **closest** to this? |
| Index | B-tree or hash | HNSW, IVF |
| Answer | Exact | Usually approximate |
| Result | A set of rows | A ranked list with scores |

It does not understand anything itself. All the meaning comes from the **embedding model** that produced the vectors.
`,
    },
    {
      title: 'What is stored',
      body: `
Each item is a **record**, sometimes called a point or an object:

\`\`\`
id       "handbook-42"
vector   [0.013, -0.094, 0.051, ...]          used to search
payload  { text, source, page, tenant, date }  used to filter and display
\`\`\`

Around the records, the database keeps:
- **A vector store**: the raw vectors packed one after another, so they can be read quickly.
- **An ANN index**: a graph or a set of clusters over those vectors.
- **Payload indexes**: ordinary indexes on fields you filter by.
- **A write-ahead log**: changes are written here first, so a crash does not lose them.

Records are grouped into a **collection**, where every vector has the same length and the same distance metric. Large collections are split into **shards** and copied to **replicas**.

> A vector cannot be turned back into its exact text. Store the text, or a pointer to it, in the payload. But treat vectors as sensitive too: research has shown that much of the content can sometimes be reconstructed.
`,
    },
    {
      title: 'The write path',
      body: `
1. **Chunk** the document into passages of a few hundred tokens.
2. **Embed** each chunk. Send them in batches, because this is usually the slowest step.
3. **Upsert** (insert or replace) the records using a stable ID, such as document ID plus chunk number. Running the job twice then does not create duplicates.
4. The database appends to its log, stores the data and **updates the index**.

\`\`\`
-- PostgreSQL with pgvector
CREATE EXTENSION vector;
CREATE TABLE chunks (
  id        text PRIMARY KEY,
  content   text,
  tenant    text,
  embedding vector(1536)
);
CREATE INDEX ON chunks USING hnsw (embedding vector_cosine_ops);

SELECT id, content, 1 - (embedding <=> $1) AS similarity
FROM chunks
WHERE tenant = 'acme'
ORDER BY embedding <=> $1      -- <=> is cosine distance
LIMIT 5;
\`\`\`

**Changing the embedding model means re-embedding everything.** Store the model name with the collection, build the new collection beside the old one, and switch when it is complete.
`,
    },
    {
      title: 'Distance metrics',
      body: `
| Metric | Measures | Use when |
|---|---|---|
| **Cosine** | Angle between the vectors; ignores length | Text embeddings, the usual default |
| **Dot product** | Angle and length | The model’s documentation recommends it |
| **Euclidean (L2)** | Straight-line distance | Image features, general numeric data |

If all vectors have length 1, all three give the **same ranking**. Many databases normalise vectors when they are saved and then use the dot product, because it is the cheapest.

Use the metric the embedding model was trained with. And do not read a score as a probability: 0.8 may be excellent for one model and ordinary for another.
`,
    },
    {
      title: 'Flat and IVF indexes',
      body: `
**Flat** means no index: compare the query with every vector. The answer is exact, and it is perfectly fine up to tens of thousands of vectors.

**IVF (inverted file)** groups vectors first:
1. Run **k-means** to find \`nlist\` centre points.
2. File each vector under its nearest centre.
3. For a query, find the \`nprobe\` nearest centres and search only those groups.

With 1,000,000 vectors, nlist = 1,000 and nprobe = 10, a query makes about 1,000 + 10 × 1,000 = **11,000** comparisons instead of a million, around 1%.

**The weakness:** a true neighbour just across a cluster border is missed if its cluster is not searched. Raising nprobe fixes this but costs time. If the data changes a lot after the centres were chosen, the groups become unbalanced and the index should be rebuilt.
`,
    },
    {
      title: 'HNSW: a map with motorways',
      body: `
**HNSW** (hierarchical navigable small world) links vectors into a graph with several layers:
- The **bottom layer** contains every vector, linked to its near neighbours.
- Each **higher layer** contains far fewer vectors, with longer links.

A search enters at the top, repeatedly moves to whichever neighbour is closer to the query, drops a layer when it cannot get closer, and finishes with a careful search at the bottom.

| Setting | Controls | Higher means |
|---|---|---|
| **M** | Links per vector | Better recall, more memory |
| **ef_construction** | Effort when building | Better graph, slower inserts |
| **ef_search** | Candidates kept during a query | Better recall, slower query |

Only **ef_search** can be changed without rebuilding, so tune it first.

HNSW is fast and accurate and accepts new vectors at any time. The costs are memory for the links, slower building, and reduced speed when the data does not fit in RAM.

> In the playground, choose HNSW, set ef to 5 and click around the gaps between groups. Roughly one query in eight misses a true neighbour. Raise ef and most of those misses disappear.
`,
    },
    {
      title: 'Making vectors smaller: quantisation',
      body: `
A 1,536-dimension float32 vector takes 6,144 bytes. Quantisation trades a little accuracy for a lot of memory.

| Method | Idea | 1,536 dims | Saving |
|---|---|---|---|
| **float32** | Full precision | 6,144 B | – |
| **Scalar (int8)** | Round each number to one of 256 levels | 1,536 B | 4× |
| **Product (PQ)** | Replace each slice by the ID of a typical slice | 96 B (96 slices) | 64× |
| **Binary** | Keep only the sign of each number | 192 B | 32× |

**How PQ works:** cut the vector into 96 slices of 16 numbers. For each slice position, k-means finds 256 typical slices. A vector is then stored as 96 one-byte IDs, like describing a face with numbered parts from a kit.

**Rescoring** recovers most of the lost accuracy: use the small codes to find, say, 100 candidates, then re-rank those with the full vectors kept on disk.
`,
    },
    {
      title: 'Filters, updates and deletes',
      body: `
**Filtering** combines meaning with facts: "similar to this, **and** tenant = acme, **and** newer than 2025".
- **Post-filtering** searches first and removes non-matching results afterwards. If few records match, you may ask for 5 results and get 1 or none.
- **Pre-filtering** finds the matching records first and searches only those. It is reliable, but can be slow for large sets.
- **Filter-aware search**, offered by many databases, checks the filter *while* walking the index.

**Permissions must be filters.** Never fetch another customer’s passages and ask the LLM to ignore them.

**Deletes** are usually marks ("tombstones"): the record is hidden now and physically removed later by a clean-up job. If you must erase personal data, find out when that happens, and remember backups.

**Hybrid search** runs keyword search (BM25) beside vector search and merges the two lists. Vectors are weak at exact strings such as product codes, names and error numbers.
`,
    },
    {
      title: 'Choosing and tuning one',
      body: `
**Which database?**
| Situation | Reasonable choice |
|---|---|
| Up to about 100,000 vectors, or a prototype | Flat search in memory (NumPy, FAISS) |
| You already run PostgreSQL | pgvector |
| You already run Elasticsearch or OpenSearch | Their vector fields, with keyword search included |
| Many millions, heavy filtering, vector search is the product | Qdrant, Weaviate, Milvus |
| You do not want to run servers | A managed service, such as Pinecone |

**Measure recall.** Recall@10 is the share of the true 10 nearest neighbours that the index returned. Take a few hundred real queries, compute the exact answer with flat search, and compare.

**Tuning order:**
1. Check the **embedding model and chunking** with flat search. A perfect index cannot rescue poor vectors.
2. Raise ef_search or nprobe until recall is good enough, often 0.95 or more.
3. Only then reduce memory with quantisation plus rescoring.

High recall is not the same as good answers. It only means the index agrees with exact search.
`,
    },
    {
      title: 'Worked example: search and size',
      body: `
**A search by hand.** All vectors have length 1, so similarity is the dot product. The query is q = [0.8, 0.6].

\`\`\`
A "refund policy"   [0.6, 0.8]    0.48 + 0.48 = 0.96   ← 1st
B "delivery times"  [0.0, 1.0]    0.00 + 0.60 = 0.60   ← 2nd
C "office address"  [-0.6, 0.8]  -0.48 + 0.48 = 0.00   ← 3rd
\`\`\`

**Sizing a collection.** 5 million chunks, 1,536 dimensions, HNSW with M = 16 (32 links of 4 bytes on the bottom layer):

\`\`\`
vectors (float32)   5,000,000 × 6,144 B   = 30.7 GB
graph links         5,000,000 × 128 B     =  0.64 GB
text payload        5,000,000 × ~2 KB     = ~10 GB    (can stay on disk)
with int8 vectors   5,000,000 × 1,536 B   =  7.7 GB
\`\`\`

Keeping int8 vectors and the graph in RAM takes about 8.3 GB instead of 31 GB, with the full vectors on disk for rescoring.
`,
    },
    {
      title: 'Cheat sheet',
      body: `
- Record = **ID + vector + payload**. Store the text too.
- Same embedding model for documents and queries; a new model means re-embedding everything.
- **Flat**: exact, small data. **IVF**: clusters, tune nprobe. **HNSW**: layered graph, tune ef_search.
- **Recall@k** compares the index with exact search.
- float32 → int8 is 4× smaller; PQ and binary far smaller; **rescore** with full vectors.
- Filter during the search, not after. Permissions are filters.
- Add keyword search for names, codes and exact phrases.
`,
    },
  ],
  questions: [
    {
      q: 'What does a vector database store, and why is the vector alone not enough?',
      level: 'Beginner',
      a: 'Each record holds an ID, an embedding vector, and a payload with the original text or a pointer to it plus metadata such as source, date and permissions. The vector is only useful for finding similar items. It cannot be reliably turned back into the exact text, and an LLM needs the text itself, so the content must be stored as well. The database also keeps an approximate nearest-neighbour index, payload indexes for filtering, and a write-ahead log for durability.',
    },
    {
      q: 'Why can’t a B-tree index answer nearest-neighbour queries on embeddings?',
      level: 'Intermediate',
      a: 'A B-tree relies on one sort order, so it is excellent for equality and range queries on a single value. Embeddings have hundreds or thousands of dimensions and similarity depends on all of them together, so no single ordering keeps near neighbours next to each other. Classic spatial trees also degrade towards checking everything in high dimensions. ANN indexes such as HNSW and IVF give up guaranteed exactness to examine only a small share of the vectors.',
    },
    {
      q: 'Compare IVF and HNSW. When would you choose each?',
      level: 'Advanced',
      a: 'IVF clusters vectors with k-means and searches only the nprobe nearest clusters. It is compact, quick to build and combines well with product quantisation, but needs training data, can miss neighbours near cluster borders, and degrades as the data drifts. HNSW walks a layered proximity graph. It usually gives better recall at the same latency and supports adding vectors at any time, but uses extra memory for links, builds more slowly and prefers to live in RAM. I would choose HNSW by default for up to tens of millions of vectors that fit in memory, and IVF with PQ for very large, fairly static or memory-limited collections.',
    },
    {
      q: 'A filtered vector search asks for 10 results but often returns 2. What is happening and how do you fix it?',
      level: 'Advanced',
      a: 'The system is probably post-filtering: the index returns the global top candidates, and those that fail the metadata filter are then removed. When the filter matches few records, little survives. Fixes are to use filter-aware index search, pre-filter and run exact search when the matching set is small, put each tenant in its own partition or namespace, add payload indexes, or retrieve many more candidates before filtering as a temporary measure.',
    },
    {
      q: 'How would you reduce the memory of a 100-million-vector collection without ruining quality?',
      level: 'Expert',
      a: 'First check whether a smaller embedding works, for example a model that supports shortened vectors. Then quantise: int8 is 4× smaller with little loss, while product or binary quantisation can be 32× or more. Keep the compressed vectors in RAM, retrieve more candidates than needed, and rescore them with full-precision vectors on SSD. Consider IVF-PQ or a disk-based graph index instead of an in-memory HNSW, and shard by tenant or time. Measure recall@k and end-to-end answer quality against an exact baseline at each step.',
    },
  ],
  quiz: [
    {
      q: 'How much space do one million 1,536-dimension float32 vectors need, without an index?',
      options: ['About 1.5 MB', 'About 1.5 GB', 'About 6.1 GB', 'About 61 GB'],
      answer: 2,
      explain: '1,536 × 4 bytes = 6,144 bytes each; times one million is about 6.1 GB.',
    },
    {
      q: 'An IVF index misses a neighbour that sits just across a cluster border. Which setting helps?',
      options: ['Lower nprobe', 'Higher nprobe', 'A longer payload', 'Switching off the write-ahead log'],
      answer: 1,
      explain: 'A higher nprobe searches more neighbouring clusters, at the cost of more comparisons.',
    },
    {
      q: 'You switch to a better embedding model. What must you do with existing records?',
      options: ['Nothing', 'Rebuild only the HNSW graph', 'Re-embed every record with the new model', 'Normalise the old vectors'],
      answer: 2,
      explain: 'Vectors from different models live in different spaces and cannot be compared.',
    },
    {
      q: 'What does recall@10 measure for an ANN index?',
      options: ['How fast ten queries run', 'The share of the true ten nearest neighbours it returned', 'How correct the LLM’s answer is', 'The share of records that pass the filter'],
      answer: 1,
      explain: 'It compares the approximate results with exact search. It says nothing about whether the embeddings or final answers are good.',
    },
  ],
};
