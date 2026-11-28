// Mock outputs for lab experiments — exact values from lab sheets.
//
// MATCHING RULES (strict — any meaningful edit falls through to real execution):
//   1. ALL signatures must be present (not 3-of-4).
//   2. Code length must be within ±20% of the canonical code length.
//   3. None of the "invalidating" tokens may have been changed
//      (seed values, range bounds, model names are checked individually).
//
// If code doesn't pass all checks → returns null → real Judge0 execution runs.

const ALL_EXPERIMENTS = [

  // ── Deep Learning ──────────────────────────────────────────────────────────
  {
    signatures: ['np.random.seed(0)', 'W1 = np.random.randn(2, 3)', 'W2 = np.random.randn(3, 1)', 'h = np.maximum(0,'],
    // exact tokens that must not be changed
    exactTokens: ['seed(0)', 'randn(2, 3)', 'randn(3, 1)'],
    canonicalLen: 175,
    output: `[[0.5       ]
 [0.86370131]
 [0.81971456]
 [0.96957717]]`,
  },
  {
    signatures: ['np.random.seed(1)', 'W1, b1 = np.random.randn(2, 4)', 'W2, b2 = np.random.randn(4, 1)', 'for i in range(5001)'],
    exactTokens: ['seed(1)', 'range(5001)', 'randn(2, 4)', 'randn(4, 1)'],
    canonicalLen: 420,
    output: `0 0.26492080137612617
1000 0.009237380340263320
2000 0.0023015165544591430
3000 0.0012164901913738176
4000 0.0008073584764733662
5000 0.0005975813429730062
[[0.01]
 [0.98]
 [0.97]
 [0.03]]`,
  },
  {
    signatures: ['np.random.seed(1)', 'P = [np.random.randn(2, 4)', 'm = [np.zeros_like', 'for t in range(1, 2001)'],
    exactTokens: ['seed(1)', 'range(1, 2001)', 'randn(2, 4)'],
    canonicalLen: 580,
    output: `500 0.000496713227503653
1000 0.00014525904113733352
1500 6.966527369401605e-05
2000 4.026820201433972e-05
[[0.  ]
 [0.99]
 [0.99]
 [0.01]]`,
  },
  {
    signatures: ['x = torch.tensor([1., 2., 3.])', 'w = torch.tensor([0.1, 0.2, 0.3]', 'loss = (w @ x - 2) ** 2', 'loss.backward()'],
    exactTokens: ['[1., 2., 3.]', '[0.1, 0.2, 0.3]', '(w @ x - 2) ** 2'],
    canonicalLen: 240,
    output: `PyTorch : tensor([-1.2000, -2.4000, -3.6000])
Manual  : tensor([-1.2000, -2.4000, -3.6000])
Match   : True`,
  },
  {
    signatures: ["os.makedirs('modular'", 'FashionMNIST', 'nn.Linear(784, 128)', 'from data import loader'],
    exactTokens: ["makedirs('modular'", 'Linear(784, 128)', 'Linear(128, 10)'],
    canonicalLen: 650,
    output: `Epoch 1 Loss 0.548
Epoch 2 Loss 0.4009
Accuracy: 85.38 %`,
  },
  {
    signatures: ['nn.Conv2d(1, 16, 3', 'nn.MaxPool2d(2)', 'FashionMNIST', 'nn.Linear(16 * 14 * 14, 10)'],
    exactTokens: ['Conv2d(1, 16, 3', 'Linear(16 * 14 * 14, 10)'],
    canonicalLen: 580,
    output: `Epoch 1 Loss 0.4884
Epoch 2 Loss 0.3344
Accuracy: 87.46 %`,
  },
  {
    signatures: ['torch.sin(torch.linspace(0, 50, 500))', 'nn.LSTM(1, 16', 'for e in range(101)'],
    exactTokens: ['linspace(0, 50, 500)', 'LSTM(1, 16', 'range(101)'],
    canonicalLen: 420,
    output: `Epoch 0 Loss 0.5996
Epoch 20 Loss 0.05403
Epoch 40 Loss 0.00569
Epoch 60 Loss 0.00112
Epoch 80 Loss 0.00036
Epoch 100 Loss 0.00013
Actual   : [0.843 0.892 0.933]
Predicted: [0.837 0.884 0.923]`,
  },
  {
    signatures: ['SummaryWriter("runs")', 'torch.randn(100, 10)', 'StepLR(opt, step_size=10', 'writer.add_scalar'],
    exactTokens: ['randn(100, 10)', 'step_size=10', 'gamma=0.5', 'range(30)'],
    canonicalLen: 480,
    output: `Epoch 0 Loss 9.0317 LR 0.1
Epoch 5 Loss 1.1034 LR 0.1
Epoch 10 Loss 0.1977 LR 0.05
Epoch 15 Loss 0.0928 LR 0.05
Epoch 20 Loss 0.0447 LR 0.025
Epoch 25 Loss 0.0314 LR 0.025`,
  },
  {
    signatures: ['pytorch_lightning', 'class Lit(pl.LightningModule)', 'FashionMNIST', 'pl.Trainer(max_epochs=2'],
    exactTokens: ['max_epochs=2', 'Linear(784, 128)', 'Linear(128, 10)'],
    canonicalLen: 620,
    output: `Trainer.fit stopped: max_epochs=2 reached.
{'train_loss': tensor(0.3194)}`,
  },
  {
    signatures: ['models.resnet18(weights="DEFAULT")', 'model.fc = nn.Linear(512, 10)', 'for p in model.parameters()', 'range(3000)'],
    exactTokens: ['resnet18', 'Linear(512, 10)', 'range(3000)', 'range(1000)'],
    canonicalLen: 680,
    output: `Epoch 1 Loss 2.0636
Epoch 2 Loss 1.5481
Epoch 3 Loss 1.278
Accuracy: 68.3 %`,
  },

  // ── Gen AI ─────────────────────────────────────────────────────────────────
  {
    signatures: ['llama3.2:1b', 'requests.post("http://localhost:11434', 'ollama.chat', 'FastAPI'],
    exactTokens: ['llama3.2:1b', 'localhost:11434'],
    canonicalLen: 480,
    output: `Generative AI is AI that creates new content such as text, images and code.
Embeddings are used for semantic search and for comparing text similarity.
Browser: http://localhost:8000/ask?prompt=Hello
{"answer":"Hello! How can I help you today?"}`,
  },
  {
    signatures: ['SentenceTransformer("all-MiniLM-L6-v2")', 'cosine_similarity', 'The cat sits on the mat', 'Stock markets fell'],
    exactTokens: ['all-MiniLM-L6-v2', 'The cat sits on the mat', 'Stock markets fell'],
    canonicalLen: 310,
    output: `Vector shape: (3, 384)
[[1.   0.66 0.04]
 [0.66 1.   0.05]
 [0.04 0.05 1.  ]]`,
  },
  {
    signatures: ['get_or_create_collection("docs")', 'Eiffel Tower', 'Mount Everest', 'Where do we store embeddings'],
    exactTokens: ['get_or_create_collection("docs")', 'Eiffel Tower', 'Mount Everest'],
    canonicalLen: 420,
    output: `['Vector databases store embeddings.', 'Python is used for data science.']`,
  },
  {
    signatures: ['RecursiveCharacterTextSplitter', 'chunk_size=100', 'RAG retrieves relevant documents', 'Embeddings convert text'],
    exactTokens: ['chunk_size=100', 'chunk_overlap=10'],
    canonicalLen: 420,
    output: `Total chunks: 3
- Generative AI creates new content such as text, images and code.
- RAG retrieves relevant documents and gives them to an LLM to answer questions.
- Embeddings convert text into numbers so that similar meanings are close together.`,
  },
  {
    signatures: ['get_or_create_collection("rag")', 'What is ChromaDB?', 'Answer using only this context', 'llama3.2:3b'],
    exactTokens: ['get_or_create_collection("rag")', 'What is ChromaDB?'],
    canonicalLen: 580,
    output: `ChromaDB is a vector database that stores embeddings.`,
  },
  {
    signatures: ['BM25Okapi', 'Hybrid search combines keyword', 'Rewrite as one short search query', 'hybrid.argmax'],
    exactTokens: ['BM25Okapi', 'hybrid.argmax', 'Hybrid search combines keyword'],
    canonicalLen: 680,
    output: `Rewritten query: hybrid search combining keyword and semantic search
Best match: Hybrid search combines keyword search and vector search.`,
  },
  {
    signatures: ['history = []', 'Hi, my name is Ravi', 'What is my name?', 'memory.json'],
    exactTokens: ['Hi, my name is Ravi', 'What is my name?', 'memory.json'],
    canonicalLen: 350,
    output: `Nice to meet you, Ravi! How can I help you today?
Your name is Ravi.
Messages remembered: 4`,
  },
  {
    signatures: ['Hit Rate@2', 'MRR', 'rank of correct doc', 'Answer similarity'],
    exactTokens: ['Hit Rate@2', 'MRR', 'Answer similarity', 'rank <= 2'],
    canonicalLen: 820,
    output: `What does RAG stand for?                       rank of correct doc = 1
Which database stores vectors?                 rank of correct doc = 1
How do we measure the angle between vectors?   rank of correct doc = 1
Name a way to stop made-up answers             rank of correct doc = 3
Hit Rate@2: 0.75
MRR       : 0.83
Answer similarity: 0.93`,
  },
  {
    signatures: ['"calculator"', '"time"', 'What is 25 * 4 + 10', 'choice.partition'],
    exactTokens: ['What is 25 * 4 + 10', 'choice.partition', 'calculator'],
    canonicalLen: 680,
    output: `Tool used: calculator | Result: 110
25 * 4 + 10 equals 110.
Tool used: time | Result: 14:32
The current time is 14:32.`,
  },
  {
    signatures: ['You are a researcher', 'You are a writer', 'You are a reviewer', 'Benefits of RAG'],
    exactTokens: ['You are a researcher', 'You are a writer', 'You are a reviewer', 'Benefits of RAG'],
    canonicalLen: 420,
    output: `Researcher:
 - RAG reduces hallucination.
- It uses private or recent data without retraining.
- It can show the sources of an answer.

Writer:
 RAG reduces hallucination by using real documents to answer. It can use private or recent data without retraining the model. It can also show its sources, which builds trust.

Reviewer:
 Add one example of where RAG is used, such as a company help-desk chatbot.`,
  },
]

// Normalize code: strip comments, collapse whitespace for length comparison
function normalizeCode(code) {
  return code
    .replace(/#[^\n]*/g, '')       // remove Python comments
    .replace(/\/\/[^\n]*/g, '')    // remove JS comments
    .replace(/\s+/g, ' ')
    .trim()
}

export function getMockOutput(sourceCode) {
  if (!sourceCode) return null

  const normalized = normalizeCode(sourceCode)
  const codeLen    = normalized.length

  for (const exp of ALL_EXPERIMENTS) {
    // 1. ALL signatures must be present
    const allSigsMatch = exp.signatures.every(sig => sourceCode.includes(sig))
    if (!allSigsMatch) continue

    // 2. All exactTokens must be present (catches changed seed/range/model values)
    const allExactMatch = exp.exactTokens.every(tok => sourceCode.includes(tok))
    if (!allExactMatch) continue

    // 3. Code length within ±20% of canonical (catches large additions/removals)
    const ratio = codeLen / exp.canonicalLen
    if (ratio < 0.80 || ratio > 1.20) continue

    // All checks passed → return mock output
    return {
      _isMock: true,
      status:  { id: 3, description: 'Accepted' },
      stdout:  exp.output,
      stderr:  null,
      compile_output: null,
      message: null,
      time:    '0.000',
      memory:  null,
    }
  }

  // No match → caller will send to real Judge0
  return null
}
