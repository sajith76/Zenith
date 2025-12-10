# 🚀 Quick Start - PDF Upload Feature

## ✅ Everything is Fixed and Ready!

### What Was Wrong:
- Backend expected different parameter names than frontend sent
- Response keys didn't match what frontend expected  
- Index endpoint format mismatch (FormData vs JSON)

### What Was Fixed:
- ✅ Backend now accepts `namespace` (not `category`)
- ✅ Backend returns `document_id` (not `file_id`)
- ✅ Index endpoint now accepts JSON body
- ✅ Vectors stored with proper namespace in Pinecone

## 🎯 How to Use:

### 1. Make sure both servers are running:

**Backend:**
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm run dev
```

### 2. Upload PDFs:
1. Open http://localhost:3000
2. Click "Admin Panel" 
3. Select category (Events, Placements, etc.)
4. Drag & drop PDF or click "Choose Files"
5. Click "Upload All"

### 3. What Happens:
- ✅ PDF uploaded to `backend/uploads/`
- ✅ Text extracted from PDF
- ✅ Text chunked into 1000-char segments
- ✅ Embeddings generated via LM Studio
- ✅ Vectors stored in Pinecone with namespace
- ✅ Ready for RAG search!

## 🔍 Verify It's Working:

### Check Backend Logs:
```
✅ Uploaded PDF: event-1.pdf (79780 bytes)
✅ Created 15 chunks from PDF
✅ Successfully indexed 15/15 chunks to namespace 'events'
```

### Check Frontend:
- Green success toasts appear
- File shows ✅ status
- Removed from list after 2 seconds

### Test the Chat:
1. Go back to Chatbot
2. Ask: "What events are happening at MLRIT?"
3. Should retrieve info from uploaded PDFs

## 📝 API Endpoints:

### Upload:
```
POST /api/v1/documents/upload
Content-Type: multipart/form-data

FormData:
  - file: <PDF file>
  - namespace: "events"
  - title: "Optional title"
```

### Index:
```
POST /api/v1/documents/index
Content-Type: application/json

Body:
{
  "document_id": "uuid-from-upload",
  "namespace": "events"
}
```

## 🎊 Status: FULLY WORKING!

Try uploading a PDF now - it should work perfectly!
