# PDF Upload & Indexing - Fixed Issues

## Problems Identified:
1. **Parameter mismatch**: Frontend sent `namespace`, backend expected `category`
2. **Response key mismatch**: Frontend expected `document_id`, backend returned `file_id`
3. **Index endpoint format**: Frontend sent JSON body, backend expected FormData

## Changes Made:

### 1. Upload Endpoint (`/api/v1/documents/upload`)
- Changed parameter from `category` to `namespace`
- Changed response key from `file_id` to `document_id`
- Accepts: FormData with file, namespace, title (optional)
- Returns: document_id for indexing

### 2. Index Endpoint (`/api/v1/documents/index`)
- Changed from Form parameters to JSON body (Pydantic model)
- Accepts: `{document_id: str, namespace: str}`
- Processes PDF, extracts text, creates embeddings
- Stores vectors in Pinecone with proper namespace

### 3. Directory Structure
- Created `/backend/uploads/` for PDF storage
- PDFs saved as: `{uuid}_{original_filename}.pdf`

## Testing:
1. Start backend: `cd backend && uvicorn app.main:app --reload --port 8000`
2. Start frontend: `cd frontend && npm run dev`
3. Go to Admin Panel: http://localhost:3000
4. Upload PDF with category selection
5. Click "Upload All"
6. Documents will be indexed to Pinecone with namespace

## Supported Namespaces:
- events
- placements
- interviews
- internships
- skills
- resume_guides
- clubs
- scholarships
