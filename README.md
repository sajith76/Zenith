# MLRIT Chatbot - Smart Campus Assistant

A specialized chatbot for MLRIT college that uses RAG (Retrieval Augmented Generation) with text and image support.

## Features

✅ **Dynamic Category System** - Admin can create any category name  
✅ **Text Content Upload** - Large text input (MANDATORY)  
✅ **Image Upload** - Optional image upload with labels (PNG/JPG/JPEG)  
✅ **Intelligent Search** - AI-powered category detection and content retrieval  
✅ **Image Display** - Chatbot displays relevant images with responses  
✅ **MongoDB Storage** - Image metadata storage  
✅ **Pinecone Vector DB** - Text content indexed with embeddings  
✅ **Google Gemini AI** - Conversational AI with category detection  

## Quick Start

### Backend
```powershell
cd backend
.\venv\Scripts\activate
python -m uvicorn app.main:app --reload
```
Backend: http://localhost:8000

### Frontend
```powershell
cd frontend
npm run dev
```
Frontend: http://localhost:5173

## Usage Guide

### Admin Panel - Content Upload

**Requirements:**
- ✅ **Category Name** - MANDATORY (e.g., "chairman", "events", "sports_team")
- ✅ **Text Content** - MANDATORY (large text box, 500+ characters recommended)
- ✅ **Images** - OPTIONAL (if provided, all must have labels)

**Upload Button:**
- Appears only when Category AND Text are filled
- Shows: "Upload Content to Database ('category_name')"

**Steps:**
1. Enter category name (lowercase with underscores)
2. Paste text content in large textarea (500-800px)
3. Optionally upload images with labels
4. Click upload button

### Category Examples
- `chairman` - Chairman info + photo
- `principal` - Principal details + photo  
- `events` - Event announcements + images
- `sports_team` - Team info + photos
- `campus` - Campus details + photos

### Chatbot
Ask questions like:
- "Who is the chairman?"
- "Tell me about sports"
- "What events are happening?"

AI detects category, retrieves text + images, and responds.

## Tech Stack

**Backend:** FastAPI, MongoDB, Pinecone, Google Gemini, Sentence Transformers  
**Frontend:** React, Vite, Tailwind CSS, Framer Motion

## Environment Variables (.env)

```env
GOOGLE_API_KEY=your_gemini_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_ENVIRONMENT=your_environment
PINECONE_INDEX_NAME=mlrit-chatbot
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=mlrit_chatbot
UPLOAD_DIR=uploads/images
```

## Project Structure

```
backend/
├── app/
│   ├── routers/        # admin.py, chat.py, images.py
│   ├── rag/            # RAG components
│   ├── services/       # image_service.py
│   └── main.py
├── venv/
└── uploads/images/     # Dynamic category folders

frontend/
├── src/
│   ├── pages/
│   │   ├── ChatBot.jsx
│   │   └── AdminPanel.jsx
│   └── App.jsx
```

## API Endpoints

- `POST /api/v1/admin/upload-content` - Upload content
- `POST /api/v1/chat` - Chat with bot
- `GET /api/v1/images/{category}/{filename}` - Serve images

## License

MIT
