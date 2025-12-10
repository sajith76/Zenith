# 🎯 Quick Visual Guide - Upload to Query Flow

## 📤 UPLOAD FLOW (Automatic)

```
┌─────────────────────────────────────────────────────────────────┐
│  FRONTEND (Admin Panel)                                         │
├─────────────────────────────────────────────────────────────────┤
│  1. Select Category: "Events" 📅                                │
│  2. Drop PDF: "techfest-2025.pdf"                              │
│  3. Click "Upload All"                                          │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ POST /api/v1/documents/upload
                 │ FormData: {file, namespace: "events"}
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│  BACKEND (Automatic Processing)                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ✅ Step 1: Save PDF                                            │
│     └─> backend/uploads/{uuid}_techfest-2025.pdf               │
│                                                                  │
│  ✅ Step 2: Extract Text (PyPDF2)                               │
│     └─> "MLRIT Tech Fest 2025\nDate: Jan 15-17..."             │
│                                                                  │
│  ✅ Step 3: Chunk Text                                          │
│     └─> ["chunk 0: MLRIT Tech...", "chunk 1: Event...", ...]   │
│         (1000 chars each, 200 overlap)                          │
│                                                                  │
│  ✅ Step 4: Generate Embeddings (LM Studio)                     │
│     └─> chunk 0 → [0.123, -0.456, ...] (768 dimensions)        │
│     └─> chunk 1 → [0.234, -0.567, ...] (768 dimensions)        │
│     └─> chunk 2 → [0.345, -0.678, ...] (768 dimensions)        │
│                                                                  │
│  ✅ Step 5: Store in Pinecone                                   │
│     ┌────────────────────────────────────────┐                 │
│     │  Pinecone Index: "mlrit"               │                 │
│     │  ├─ Namespace: "events"                │                 │
│     │  │  ├─ uuid_chunk_0 (768D vector)      │                 │
│     │  │  ├─ uuid_chunk_1 (768D vector)      │                 │
│     │  │  └─ uuid_chunk_2 (768D vector)      │                 │
│     │  │                                      │                 │
│     │  ├─ Namespace: "placements"            │                 │
│     │  ├─ Namespace: "interviews"            │                 │
│     │  └─ ... (8 namespaces total)           │                 │
│     └────────────────────────────────────────┘                 │
│                                                                  │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ Success Response
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│  FRONTEND                                                        │
├─────────────────────────────────────────────────────────────────┤
│  ✅ Toast: "techfest-2025.pdf uploaded & indexed to events!    │
│            12/12 chunks (100.0%)"                               │
└─────────────────────────────────────────────────────────────────┘
```

## 🔍 QUERY FLOW (When User Asks)

```
┌─────────────────────────────────────────────────────────────────┐
│  USER                                                            │
├─────────────────────────────────────────────────────────────────┤
│  Question: "What events are happening at MLRIT?"                │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ POST /api/v1/chat/
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│  RAG PIPELINE                                                    │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1️⃣ Generate Query Embedding                                    │
│     "What events..." → [0.789, -0.123, ...] (768D)             │
│                                                                  │
│  2️⃣ Search Pinecone (Cosine Similarity)                        │
│     ┌──────────────────────────────────────┐                   │
│     │  Search ALL Namespaces in Parallel   │                   │
│     ├──────────────────────────────────────┤                   │
│     │  events       → Score: 0.95 ✅        │                   │
│     │  placements   → Score: 0.65           │                   │
│     │  interviews   → Score: 0.54           │                   │
│     │  internships  → Score: 0.48           │                   │
│     │  skills       → Score: 0.43           │                   │
│     │  ...                                  │                   │
│     └──────────────────────────────────────┘                   │
│     Sort by score → Take top 5 results                          │
│                                                                  │
│  3️⃣ Retrieve Context                                            │
│     ┌──────────────────────────────────────┐                   │
│     │  📄 Doc 1 (events, score: 0.95)      │                   │
│     │  "MLRIT Tech Fest 2025..."           │                   │
│     │                                       │                   │
│     │  📄 Doc 2 (events, score: 0.89)      │                   │
│     │  "Annual cultural events..."         │                   │
│     │                                       │                   │
│     │  📄 Doc 3 (placements, score: 0.65)  │                   │
│     │  "Placement drive schedule..."       │                   │
│     └──────────────────────────────────────┘                   │
│                                                                  │
│  4️⃣ Generate Answer (LM Studio LLM)                            │
│     Context: [Doc 1, Doc 2, Doc 3]                             │
│     Question: "What events..."                                  │
│     System: "You are MLRIT assistant..."                       │
│     └─> "MLRIT has several upcoming events:                    │
│          1. Tech Fest 2025 (Jan 15-17)..."                     │
│                                                                  │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ Response with sources
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│  USER SEES                                                       │
├─────────────────────────────────────────────────────────────────┤
│  Answer: "MLRIT has several upcoming events:                   │
│           1. Tech Fest 2025 (Jan 15-17)                        │
│           2. Cultural Festival (Feb 5-7)..."                   │
│                                                                  │
│  Sources:                                                        │
│  📄 techfest-2025.pdf (events) - Score: 0.95                   │
│  📄 annual-events.pdf (events) - Score: 0.89                   │
└─────────────────────────────────────────────────────────────────┘
```

## 🎯 Key Points

### Single Index, Multiple Namespaces
```
mlrit (INDEX)
├─ events 📅         ← Event PDFs stored here
├─ placements 🎓     ← Placement PDFs stored here  
├─ interviews 💼     ← Interview PDFs stored here
└─ ... (8 total)
```

### Why This Works
✅ **Organized**: Each category has its own namespace
✅ **Efficient**: Search all namespaces in parallel
✅ **Scalable**: Add more namespaces easily
✅ **Accurate**: Cosine similarity finds best matches
✅ **Fast**: 768D embeddings optimized for search

### Upload Once, Query Forever
```
Upload → Embed → Store → Query Anytime
   ↓        ↓       ↓         ↓
 1 min   Automatic  Permanent  Instant
```

## 🚀 Try It Now!

1. **Upload a PDF about MLRIT events**
   - Select "Events" category
   - Drop your PDF
   - Watch it auto-process

2. **Ask a question**
   - "What events are happening?"
   - Get instant answer from uploaded PDF

**Everything is AUTOMATIC - just upload and query!** 🎊
