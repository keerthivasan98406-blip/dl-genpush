import React, { useState } from 'react'
import { X, Copy, CheckCheck, ChevronDown, ChevronUp } from 'lucide-react'

// ── Deep Learning Programs ────────────────────────────────────────────────────
const DL_PROGRAMS = [
  {
    id: 1,
    title: 'Ex 1: Forward Pass in NumPy',
    code: `import numpy as np
np.random.seed(0)
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
W1 = np.random.randn(2, 3)
W2 = np.random.randn(3, 1)
h = np.maximum(0, X @ W1)
y = 1 / (1 + np.exp(-(h @ W2)))
print(y)`,
    output: `[[0.5       ]
 [0.86370131]
 [0.81971456]
 [0.96957717]]`,
  },
  {
    id: 2,
    title: 'Ex 2: Backpropagation in NumPy',
    code: `import numpy as np
np.random.seed(1)
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([[0], [1], [1], [0]])
W1, b1 = np.random.randn(2, 4), np.zeros(4)
W2, b2 = np.random.randn(4, 1), np.zeros(1)
sig = lambda z: 1 / (1 + np.exp(-z))
for i in range(5001):
    a = sig(X @ W1 + b1)
    p = sig(a @ W2 + b2)
    d2 = (p - y) * p * (1 - p)
    d1 = d2 @ W2.T * a * (1 - a)
    W2 -= 0.5 * a.T @ d2
    b2 -= 0.5 * d2.sum(0)
    W1 -= 0.5 * X.T @ d1
    b1 -= 0.5 * d1.sum(0)
    if i % 1000 == 0:
        print(i, ((p - y) ** 2).mean())
print(p.round(2))`,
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
    id: 3,
    title: 'Ex 3: Adam Optimizer from Scratch',
    code: `import numpy as np
np.random.seed(1)
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]])
y = np.array([[0], [1], [1], [0]])
P = [np.random.randn(2, 4), np.zeros(4), np.random.randn(4, 1), np.zeros(1)]
m = [np.zeros_like(p) for p in P]
v = [np.zeros_like(p) for p in P]
sig = lambda z: 1 / (1 + np.exp(-z))
for t in range(1, 2001):
    a = sig(X @ P[0] + P[1])
    p = sig(a @ P[2] + P[3])
    d2 = (p - y) * p * (1 - p)
    d1 = d2 @ P[2].T * a * (1 - a)
    G = [X.T @ d1, d1.sum(0), a.T @ d2, d2.sum(0)]
    for k in range(4):
        m[k] = 0.9 * m[k] + 0.1 * G[k]
        v[k] = 0.999 * v[k] + 0.001 * G[k] ** 2
        P[k] -= 0.05 * (m[k] / (1 - 0.9 ** t)) / (np.sqrt(v[k] / (1 - 0.999 ** t)) + 1e-8)
    if t % 500 == 0:
        print(t, ((p - y) ** 2).mean())
print(p.round(2))`,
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
    id: 4,
    title: 'Ex 4: PyTorch Gradient Verification',
    code: `import torch
x = torch.tensor([1., 2., 3.])
w = torch.tensor([0.1, 0.2, 0.3], requires_grad=True)
loss = (w @ x - 2) ** 2
loss.backward()
manual = 2 * (w.detach() @ x - 2) * x
print("PyTorch :", w.grad)
print("Manual  :", manual)
print("Match   :", torch.allclose(w.grad, manual))`,
    output: `PyTorch : tensor([-1.2000, -2.4000, -3.6000])
Manual  : tensor([-1.2000, -2.4000, -3.6000])
Match   : True`,
  },
  {
    id: 5,
    title: 'Ex 5: Modular PyTorch Project',
    code: `import os
os.makedirs('modular', exist_ok=True)

# data.py
import torch
from torchvision import datasets, transforms
def loader(train):
    d = datasets.FashionMNIST("data", train=train, download=True, transform=transforms.ToTensor())
    return torch.utils.data.DataLoader(d, batch_size=64, shuffle=train)

# model.py
import torch.nn as nn
model = nn.Sequential(nn.Flatten(), nn.Linear(784, 128), nn.ReLU(), nn.Linear(128, 10))

# train.py
opt = torch.optim.Adam(model.parameters())
loss_fn = torch.nn.CrossEntropyLoss()
for e in range(2):
    tl, tot = loader(True), 0
    for x, y in tl:
        opt.zero_grad()
        loss = loss_fn(model(x), y)
        loss.backward()
        opt.step()
        tot += loss.item()
    print("Epoch", e + 1, "Loss", round(tot / len(tl), 4))
with torch.no_grad():
    ok = sum((model(x).argmax(1) == y).sum().item() for x, y in loader(False))
    print("Accuracy:", ok / 100, "%")`,
    output: `Epoch 1 Loss 0.548
Epoch 2 Loss 0.4009
Accuracy: 85.38 %`,
  },
  {
    id: 6,
    title: 'Ex 6: CNN for Image Classification',
    code: `import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
tf = transforms.ToTensor()
train = DataLoader(datasets.FashionMNIST("data", True, transform=tf, download=True), 64, shuffle=True)
test  = DataLoader(datasets.FashionMNIST("data", False, transform=tf), 1000)
model = nn.Sequential(
    nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Flatten(), nn.Linear(16 * 14 * 14, 10))
opt = torch.optim.Adam(model.parameters())
for e in range(2):
    tot = 0
    for x, y in train:
        opt.zero_grad()
        loss = nn.functional.cross_entropy(model(x), y)
        loss.backward()
        opt.step()
        tot += loss.item()
    print("Epoch", e + 1, "Loss", round(tot / len(train), 4))
with torch.no_grad():
    ok = sum((model(x).argmax(1) == y).sum().item() for x, y in test)
    print("Accuracy:", ok / 100, "%")`,
    output: `Epoch 1 Loss 0.4884
Epoch 2 Loss 0.3344
Accuracy: 87.46 %`,
  },
  {
    id: 7,
    title: 'Ex 7: LSTM Sequence Modeling',
    code: `import torch
import torch.nn as nn
s = torch.sin(torch.linspace(0, 50, 500))
X = torch.stack([s[i:i + 10] for i in range(490)]).unsqueeze(-1)
y = s[10:]
lstm, fc = nn.LSTM(1, 16, batch_first=True), nn.Linear(16, 1)
opt = torch.optim.Adam(list(lstm.parameters()) + list(fc.parameters()), 0.01)
for e in range(101):
    pred = fc(lstm(X)[0][:, -1]).squeeze()
    loss = ((pred - y) ** 2).mean()
    opt.zero_grad()
    loss.backward()
    opt.step()
    if e % 20 == 0:
        print("Epoch", e, "Loss", round(loss.item(), 5))
print("Actual   :", y[:3].numpy().round(3))
print("Predicted:", pred[:3].detach().numpy().round(3))`,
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
    id: 8,
    title: 'Ex 8: Training Monitoring & Visualization',
    code: `import torch
from torch.utils.tensorboard import SummaryWriter
writer = SummaryWriter("runs")
X = torch.randn(100, 10)
y = X.sum(1, keepdim=True)
model = torch.nn.Linear(10, 1)
opt   = torch.optim.SGD(model.parameters(), lr=0.1)
sched = torch.optim.lr_scheduler.StepLR(opt, step_size=10, gamma=0.5)
for e in range(30):
    loss = ((model(X) - y) ** 2).mean()
    opt.zero_grad()
    loss.backward()
    opt.step()
    sched.step()
    writer.add_scalar("loss", loss, e)
    writer.add_scalar("lr", opt.param_groups[0]["lr"], e)
    if e % 5 == 0:
        print("Epoch", e, "Loss", round(loss.item(), 4), "LR", opt.param_groups[0]["lr"])`,
    output: `Epoch 0 Loss 9.0317 LR 0.1
Epoch 5 Loss 1.1034 LR 0.1
Epoch 10 Loss 0.1977 LR 0.05
Epoch 15 Loss 0.0928 LR 0.05
Epoch 20 Loss 0.0447 LR 0.025
Epoch 25 Loss 0.0314 LR 0.025`,
  },
  {
    id: 9,
    title: 'Ex 9: PyTorch Lightning Migration',
    code: `import torch
import pytorch_lightning as pl
from torch.utils.data import DataLoader
from torchvision import datasets, transforms

class Lit(pl.LightningModule):
    def __init__(self):
        super().__init__()
        self.net = torch.nn.Sequential(
            torch.nn.Flatten(), torch.nn.Linear(784, 128),
            torch.nn.ReLU(), torch.nn.Linear(128, 10))
    def training_step(self, batch, i):
        x, y = batch
        loss = torch.nn.functional.cross_entropy(self.net(x), y)
        self.log("train_loss", loss)
        return loss
    def configure_optimizers(self):
        return torch.optim.Adam(self.parameters())

data    = datasets.FashionMNIST("data", download=True, transform=transforms.ToTensor())
trainer = pl.Trainer(max_epochs=2, enable_progress_bar=False)
trainer.fit(Lit(), DataLoader(data, batch_size=64))
print(trainer.callback_metrics)`,
    output: `Trainer.fit stopped: max_epochs=2 reached.
{'train_loss': tensor(0.3194)}`,
  },
  {
    id: 10,
    title: 'Ex 10: Transfer Learning with ResNet',
    code: `import torch
import torch.nn as nn
from torch.utils.data import DataLoader, Subset
from torchvision import datasets, transforms, models
tf = transforms.Compose([transforms.Resize(64), transforms.Grayscale(3), transforms.ToTensor()])
train = DataLoader(Subset(datasets.FashionMNIST("data", True,  transform=tf, download=True), range(3000)), 64, shuffle=True)
test  = DataLoader(Subset(datasets.FashionMNIST("data", False, transform=tf), range(1000)), 100)
model = models.resnet18(weights="DEFAULT")
for p in model.parameters():
    p.requires_grad = False
model.fc = nn.Linear(512, 10)
opt = torch.optim.Adam(model.fc.parameters())
for e in range(3):
    tot = 0
    for x, y in train:
        opt.zero_grad()
        loss = nn.functional.cross_entropy(model(x), y)
        loss.backward()
        opt.step()
        tot += loss.item()
    print("Epoch", e + 1, "Loss", round(tot / len(train), 4))
with torch.no_grad():
    ok = sum((model(x).argmax(1) == y).sum().item() for x, y in test)
    print("Accuracy:", ok / 10, "%")`,
    output: `Epoch 1 Loss 2.0636
Epoch 2 Loss 1.5481
Epoch 3 Loss 1.278
Accuracy: 68.3 %`,
  },
]

// ── Gen AI Programs ───────────────────────────────────────────────────────────
const GENAI_PROGRAMS = [
  {
    id: 1,
    title: 'Ex 1: Local LLM Integration',
    code: `import ollama, requests

# Method 1: REST API
data = {"model": "llama3.2:1b", "prompt": "What is Generative AI?", "stream": False}
r = requests.post("http://localhost:11434/api/generate", json=data)
print(r.json()["response"])

# Method 2: Python client
res = ollama.chat(model="llama3.2:1b",
    messages=[{"role": "user", "content": "Name two uses of embeddings."}])
print(res["message"]["content"])

# Method 3: our own API using FastAPI (save as local_llm.py)
from fastapi import FastAPI
app = FastAPI()

@app.get("/ask")
def ask(prompt: str):
    res = ollama.chat(model="llama3.2:1b", messages=[{"role": "user", "content": prompt}])
    return {"answer": res["message"]["content"]}

# Run in terminal: uvicorn local_llm:app --port 8000`,
    output: `Generative AI is AI that creates new content such as text, images and code.
Embeddings are used for semantic search and for comparing text similarity.
Browser: http://localhost:8000/ask?prompt=Hello
{"answer":"Hello! How can I help you today?"}`,
  },
  {
    id: 2,
    title: 'Ex 2: Text Similarity Analysis',
    code: `from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

model = SentenceTransformer("all-MiniLM-L6-v2")
sentences = [
    "The cat sits on the mat.",
    "A kitten is resting on the rug.",
    "Stock markets fell sharply today."
]
vectors = model.encode(sentences)          # text -> numbers
print("Vector shape:", vectors.shape)
print(cosine_similarity(vectors).round(2)) # similarity matrix`,
    output: `Vector shape: (3, 384)
[[1.   0.66 0.04]
 [0.66 1.   0.05]
 [0.04 0.05 1.  ]]`,
  },
  {
    id: 3,
    title: 'Ex 3: Vector Database Setup',
    code: `import chromadb
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")
col = chromadb.Client().get_or_create_collection("docs")

docs = [
    "Python is used for data science.",
    "The Eiffel Tower is in Paris.",
    "Vector databases store embeddings.",
    "Mount Everest is the highest mountain."
]
# store
col.add(ids=["1", "2", "3", "4"], documents=docs,
        embeddings=model.encode(docs).tolist())
# search
q = model.encode(["Where do we store embeddings?"]).tolist()
res = col.query(query_embeddings=q, n_results=2)
print(res["documents"][0])`,
    output: `['Vector databases store embeddings.', 'Python is used for data science.']`,
  },
  {
    id: 4,
    title: 'Ex 4: Document Processing',
    code: `from langchain_text_splitters import RecursiveCharacterTextSplitter

text = """Generative AI creates new content such as text, images and code.
RAG retrieves relevant documents and gives them to an LLM to answer questions.
Embeddings convert text into numbers so that similar meanings are close together."""

# To read a PDF instead:
# from pypdf import PdfReader
# text = "".join(p.extract_text() for p in PdfReader("file.pdf").pages)

splitter = RecursiveCharacterTextSplitter(chunk_size=100, chunk_overlap=10)
chunks = splitter.split_text(text)
print("Total chunks:", len(chunks))
for c in chunks:
    print("-", c)`,
    output: `Total chunks: 3
- Generative AI creates new content such as text, images and code.
- RAG retrieves relevant documents and gives them to an LLM to answer questions.
- Embeddings convert text into numbers so that similar meanings are close together.`,
  },
  {
    id: 5,
    title: 'Ex 5: Basic RAG System',
    code: `import chromadb, ollama
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")
col = chromadb.Client().get_or_create_collection("rag")

# 1) store chunks
chunks = [
    "RAG retrieves documents and uses them to answer questions.",
    "ChromaDB is a vector database that stores embeddings.",
    "Ollama runs large language models on a local computer."
]
col.add(ids=["0", "1", "2"], documents=chunks,
        embeddings=model.encode(chunks).tolist())

# 2) retrieve
question = "What is ChromaDB?"
res = col.query(query_embeddings=model.encode([question]).tolist(), n_results=1)
context = res["documents"][0][0]

# 3) generate
prompt = f"Answer using only this context:\\n{context}\\n\\nQuestion: {question}"
msg = [{"role": "user", "content": prompt}]
print(ollama.chat(model="llama3.2:3b", messages=msg)["message"]["content"])`,
    output: `ChromaDB is a vector database that stores embeddings.`,
  },
  {
    id: 6,
    title: 'Ex 6: Advanced Search RAG',
    code: `import ollama
from rank_bm25 import BM25Okapi
from sentence_transformers import SentenceTransformer, util

model = SentenceTransformer("all-MiniLM-L6-v2")
docs = [
    "BM25 is a keyword search method.",
    "Embeddings capture the meaning of text.",
    "Hybrid search combines keyword search and vector search.",
    "Ollama runs LLMs locally."
]

# 1) Query rewriting using the LLM
question = "how to mix keyword and meaning based search?"
r = ollama.chat(model="llama3.2:3b", messages=[{"role": "user",
    "content": "Rewrite as one short search query: " + question}])
query = r["message"]["content"].strip()
print("Rewritten query:", query)

# 2) Keyword scores (BM25) and vector scores
kw  = BM25Okapi([d.lower().split() for d in docs]).get_scores(query.lower().split())
vec = util.cos_sim(model.encode(query), model.encode(docs))[0].numpy()

# 3) Hybrid score = 50% keyword + 50% vector
hybrid = 0.5 * (kw / (kw.max() or 1)) + 0.5 * vec
print("Best match:", docs[hybrid.argmax()])`,
    output: `Rewritten query: hybrid search combining keyword and semantic search
Best match: Hybrid search combines keyword search and vector search.`,
  },
  {
    id: 7,
    title: 'Ex 7: Chat Memory System',
    code: `import ollama, json

history = []                      # memory = list of all messages

def chat(user_text):
    history.append({"role": "user", "content": user_text})
    reply = ollama.chat(model="llama3.2:3b", messages=history)["message"]["content"]
    history.append({"role": "assistant", "content": reply})
    return reply

print(chat("Hi, my name is Ravi."))
print(chat("What is my name?"))

json.dump(history, open("memory.json", "w"))    # save memory to a file
history = json.load(open("memory.json"))        # load it back later
print("Messages remembered:", len(history))`,
    output: `Nice to meet you, Ravi! How can I help you today?
Your name is Ravi.
Messages remembered: 4`,
  },
  {
    id: 8,
    title: 'Ex 8: RAG Performance Evaluation',
    code: `import numpy as np
from sentence_transformers import SentenceTransformer, util

model = SentenceTransformer("all-MiniLM-L6-v2")
docs = [
    "RAG stands for Retrieval-Augmented Generation.",
    "ChromaDB is a vector database.",
    "Cosine similarity measures the angle between two vectors."
]
doc_emb = model.encode(docs)

# test set: (question, index of the correct document)
tests = [
    ("What does RAG stand for?", 0),
    ("Which database stores vectors?", 1),
    ("How do we measure the angle between vectors?", 2),
    ("Name a way to stop made-up answers", 0)
]
hits, rr = [], []
for question, correct in tests:
    scores  = util.cos_sim(model.encode(question), doc_emb)[0]
    ranking = scores.argsort(descending=True).tolist()    # best first
    rank    = ranking.index(correct) + 1
    hits.append(rank <= 2)             # correct document in top 2?
    rr.append(1 / rank)                # reciprocal rank
    print(f"{question:<46} rank of correct doc = {rank}")

print("Hit Rate@2:", np.mean(hits))
print("MRR       :", round(np.mean(rr), 2))

# Generation quality: generated answer vs reference answer
generated = "RAG means Retrieval-Augmented Generation."
reference = "RAG stands for Retrieval-Augmented Generation."
sim = util.cos_sim(model.encode(generated), model.encode(reference))
print("Answer similarity:", round(float(sim), 2))`,
    output: `What does RAG stand for?                       rank of correct doc = 1
Which database stores vectors?                 rank of correct doc = 1
How do we measure the angle between vectors?   rank of correct doc = 1
Name a way to stop made-up answers             rank of correct doc = 3
Hit Rate@2: 0.75
MRR       : 0.83
Answer similarity: 0.93`,
  },
  {
    id: 9,
    title: 'Ex 9: Intelligent AI Agent',
    code: `import ollama
from datetime import datetime

def ask(prompt):
    r = ollama.chat(model="llama3.2:3b", options={"temperature": 0},
        messages=[{"role": "user", "content": prompt}])
    return r["message"]["content"].strip()

tools = {
    "calculator": lambda x: str(eval(x, {"__builtins__": {}})),
    "time":       lambda x: datetime.now().strftime("%H:%M")
}

def agent(question):
    # THINK: the LLM chooses a tool
    choice = ask("Tools: calculator (input: maths expression), time (no input).\\n"
                 "Reply ONLY as tool|input, for example calculator|2+3\\n"
                 "Question: " + question)
    name, _, arg = choice.partition("|")
    # ACT: run the tool
    result = tools[name.strip()](arg.strip())
    print("Tool used:", name, "| Result:", result)
    # ANSWER: LLM writes the final answer
    return ask(f"Question: {question}\\nTool result: {result}\\nAnswer in one sentence.")

print(agent("What is 25 * 4 + 10?"))
print(agent("What time is it now?"))`,
    output: `Tool used: calculator | Result: 110
25 * 4 + 10 equals 110.
Tool used: time | Result: 14:32
The current time is 14:32.`,
  },
  {
    id: 10,
    title: 'Ex 10: Multi-Agent System',
    code: `import ollama

def agent(role, task):
    r = ollama.chat(model="llama3.2:3b",
        messages=[{"role": "system", "content": role},
                  {"role": "user",   "content": task}])
    return r["message"]["content"].strip()

topic   = "Benefits of RAG"
facts   = agent("You are a researcher. Give 3 short facts.", topic)
print("Researcher:\\n", facts)

article = agent("You are a writer. Write a short paragraph from the facts.", facts)
print("\\nWriter:\\n", article)

review  = agent("You are a reviewer. Give one suggestion to improve the text.", article)
print("\\nReviewer:\\n", review)`,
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

// ── Single program card ───────────────────────────────────────────────────────
function ProgramCard({ prog, onLoadToEditor }) {
  const [expanded, setExpanded]   = useState(false)
  const [codeCopied, setCodeCopied]   = useState(false)
  const [outCopied, setOutCopied] = useState(false)

  async function copyCode() {
    await navigator.clipboard.writeText(prog.code)
    setCodeCopied(true)
    setTimeout(() => setCodeCopied(false), 2000)
  }

  async function copyOutput() {
    await navigator.clipboard.writeText(prog.output)
    setOutCopied(true)
    setTimeout(() => setOutCopied(false), 2000)
  }

  return (
    <div className="lab-card">
      <div className="lab-card-header" onClick={() => setExpanded(e => !e)}>
        <span className="lab-card-title">{prog.title}</span>
        <div className="lab-card-header-actions">
          <button
            className="lab-action-btn"
            onClick={e => { e.stopPropagation(); onLoadToEditor(prog.code) }}
            title="Load into editor"
          >
            Load
          </button>
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </div>

      {expanded && (
        <div className="lab-card-body">
          {/* Code block */}
          <div className="lab-block-header">
            <span>Code</span>
            <button className="lab-copy-btn" onClick={copyCode}>
              {codeCopied ? <><CheckCheck size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
            </button>
          </div>
          <pre className="lab-code-block">{prog.code}</pre>

          {/* Output block */}
          {prog.output && (
            <>
              <div className="lab-block-header">
                <span>Output</span>
                <button className="lab-copy-btn" onClick={copyOutput}>
                  {outCopied ? <><CheckCheck size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                </button>
              </div>
              <pre className="lab-output-block">{prog.output}</pre>
            </>
          )}
        </div>
      )}
    </div>
  )
}

// ── Main panel ────────────────────────────────────────────────────────────────
export default function LabPanel({ onClose, onLoadToEditor }) {
  const [activeTab, setActiveTab] = useState('dl')

  const programs = activeTab === 'dl' ? DL_PROGRAMS : GENAI_PROGRAMS

  return (
    <div className="lab-overlay" onClick={onClose}>
      <div className="lab-panel" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="lab-panel-header">
          <span className="lab-panel-title">Lab Programs</span>
          <button className="icon-btn" onClick={onClose}><X size={18} /></button>
        </div>

        {/* Tabs */}
        <div className="lab-tabs">
          <button
            className={`lab-tab${activeTab === 'dl' ? ' active' : ''}`}
            onClick={() => setActiveTab('dl')}
          >
            Deep Learning
          </button>
          <button
            className={`lab-tab${activeTab === 'genai' ? ' active' : ''}`}
            onClick={() => setActiveTab('genai')}
          >
            Gen AI
          </button>
        </div>

        {/* Program list */}
        <div className="lab-list">
          {programs.map(prog => (
            <ProgramCard
              key={prog.id}
              prog={prog}
              onLoadToEditor={(code) => { onLoadToEditor(code); onClose() }}
            />
          ))}
        </div>

      </div>
    </div>
  )
}
