# 🎓 MLRIT Smart Campus & Placement Assistant

A production-grade RAG-powered chatbot backend built with FastAPI for managing campus activities, placements, and student career guidance.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [RAG Pipeline](#rag-pipeline)
- [Database Schema](#database-schema)
- [PDF Reports](#pdf-reports)
- [Project Structure](#project-structure)

---

## 🎯 Overview

The MLRIT Smart Campus & Placement Assistant is an intelligent chatbot system that helps students with:

- **Campus Events**: Upcoming events, workshops, hackathons
- **Placement Statistics**: Year-wise and department-wise placement data
- **Company Information**: Package details, roles, selection process
- **Interview Preparation**: Real interview questions from companies
- **Internship Opportunities**: Active internship listings
- **Skill Development**: Department-wise learning roadmaps
- **Career Guidance**: Resume tips, placement preparation
- **Student Activities**: Clubs, cultural events, sports
- **Scholarships**: Government schemes and financial aid
- **AI Career Reports**: Personalized career analysis with PDF export

---

## ✨ Features

### 🤖 RAG-Powered Chat
- Vector search with Pinecone for context retrieval
- LLM-powered responses (OpenAI GPT-4 / Google Gemini)
- Multi-namespace vector storage
- Conversation tracking

### 📊 Comprehensive Data Management
- 10 fully-featured modules with CRUD APIs
- MongoDB Atlas for persistent storage
- Pagination and filtering
- Advanced search capabilities

### 📄 PDF Generation
- Professional report generation with ReportLab
- Personalized student career reports
- Company-wise package reports
- Event and placement statistics

### 🔒 Production-Ready
- Async database operations
- Global error handling
- CORS configuration
- Request validation with Pydantic
- Structured logging

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| **Backend Framework** | FastAPI (Python 3.10+) |
| **Database** | MongoDB Atlas |
| **Vector Database** | Pinecone Cloud |
| **LLM Provider** | OpenAI GPT-4 / Google Gemini |
| **Embeddings** | text-embedding-3-small |
| **PDF Generation** | ReportLab |
| **Async Driver** | Motor (MongoDB) |
| **Validation** | Pydantic V2 |

---

## 🏗️ Architecture

```
┌─────────────────┐
│   FastAPI App   │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
┌───▼───┐ ┌──▼────┐
│MongoDB│ │Pinecone│
│ Atlas │ │ Cloud  │
└───────┘ └────────┘
    │         │
    │    ┌────▼────┐
    │    │   LLM   │
    │    │OpenAI/  │
    │    │ Gemini  │
    │    └─────────┘
    │
┌───▼────────┐
│  ReportLab │
│    PDF     │
└────────────┘
```

### RAG Pipeline Flow

```
User Question
     │
     ▼
┌─────────────────┐
│  Generate       │
│  Embedding      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Search Pinecone│
│  Top K Vectors  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Retrieve       │
│  Context Chunks │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Build Prompt   │
│  with Context   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  LLM Generate   │
│  Grounded Answer│
└────────┬────────┘
         │
         ▼
    Response
```

---

## 📦 Installation

### Prerequisites

- Python 3.10 or higher
- MongoDB Atlas account
- Pinecone account
- OpenAI or Google Gemini API key

### Step 1: Clone Repository

```bash
cd D:\Projects\Zenith\mlrit-chatbot
```

### Step 2: Create Virtual Environment

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### Step 3: Install Dependencies

```powershell
pip install -r requirements.txt
```

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# MongoDB Atlas
MONGODB_URI=mongodb+srv://jagansaji7_db_user:Winter_bear_07@mlrit.wo3mowm.mongodb.net/?appName=mlrit
MONGODB_DB_NAME=mlrit_chatbot

# Pinecone
PINECONE_API_KEY=pcsk_HeJ8D_Fp5ZNRfvBEYau74988KyFqjVnpFoQ17GGQPkDBXRnrR7gc2gJ7tWKepYzAueWje
PINECONE_INDEX_NAME=mlrit
PINECONE_HOST=https://mlrit-0oupvmb.svc.aped-4627-b74a.pinecone.io
PINECONE_ENVIRONMENT=us-east-1

# LLM Provider (openai or gemini)
LLM_PROVIDER=openai
OPENAI_API_KEY=your_openai_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here

# Embeddings
EMBEDDING_MODEL=text-embedding-3-small
EMBEDDING_DIMENSION=1536

# Application
APP_NAME=MLRIT Smart Campus & Placement Assistant
APP_VERSION=1.0.0
DEBUG=True
LOG_LEVEL=INFO

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8000

# API
API_V1_PREFIX=/api/v1
```

### Database Setup

#### MongoDB Atlas

1. Your MongoDB is already configured
2. Database: `mlrit_chatbot`
3. Collections will be auto-created on first use

#### Pinecone

1. Your Pinecone index `mlrit` is already created
2. Dimension: 1536 (for text-embedding-3-small)
3. Metric: Cosine
4. Namespaces used:
   - `events`
   - `placements`
   - `interviews`
   - `internships`
   - `skills`
   - `resume_guides`
   - `clubs`
   - `scholarships`

---

## 🚀 Running the Application

### Development Mode

```powershell
cd D:\Projects\Zenith\mlrit-chatbot
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Production Mode

```powershell
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

### Access the API

- **API Documentation**: http://localhost:8000/docs
- **Alternative Docs**: http://localhost:8000/redoc
- **Health Check**: http://localhost:8000/health

---

## 📚 API Documentation

### Base URL

```
http://localhost:8000/api/v1
```

### Module Endpoints

| Module | Endpoints |
|--------|-----------|
| **Events** | `/events/*` |
| **Placements** | `/placements/*` |
| **Companies** | `/companies/*` |
| **Interviews** | `/interviews/*` |
| **Internships** | `/internships/*` |
| **Roadmaps** | `/roadmaps/*` |
| **Guides** | `/guides/*` |
| **Clubs** | `/clubs/*` |
| **Scholarships** | `/scholarships/*` |
| **Students** | `/students/*` |
| **Chat** | `/chat` |
| **Reports** | `/pdf/student-report/{id}` |

### Example API Calls

#### 1. Create Event

```bash
POST /api/v1/events/
Content-Type: application/json

{
  "title": "Google Placement Drive",
  "description": "Campus recruitment for SDE roles",
  "event_type": "placement",
  "date": "2025-01-15T10:00:00",
  "venue": "Auditorium",
  "organizer": "Placement Cell",
  "is_active": true
}
```

#### 2. Chat with RAG

```bash
POST /api/v1/chat/
Content-Type: application/json

{
  "question": "What companies visited for placements in 2024?",
  "use_rag": true
}
```

Response:
```json
{
  "answer": "Based on the placement records, several companies visited in 2024 including...",
  "sources": [
    {
      "text": "Google offered 45 LPA package...",
      "score": 0.92,
      "metadata": {...}
    }
  ],
  "conversation_id": "uuid-here",
  "timestamp": "2025-12-09T10:30:00"
}
```

#### 3. Generate Student Career Report

```bash
POST /api/v1/pdf/student-report/{student_id}
```

Response:
```json
{
  "message": "Report generated successfully",
  "report_id": "report_id_here",
  "pdf_path": "generated_reports/student_report_John_Doe_20251209.pdf",
  "report_data": {
    "strengths": [...],
    "weaknesses": [...],
    "recommended_roles": [...],
    "placement_probability": 85.5,
    "ai_insights": "..."
  }
}
```

---

## 🧠 RAG Pipeline

### How RAG Works

1. **Indexing Phase**
   - Documents are split into chunks (1000 chars, 200 overlap)
   - Each chunk is embedded using OpenAI embeddings
   - Vectors stored in Pinecone with metadata

2. **Query Phase**
   - User question is embedded
   - Vector similarity search in Pinecone
   - Top K relevant chunks retrieved
   - Context injected into LLM prompt
   - LLM generates grounded answer

### Indexing Data

```python
from app.rag import rag_chat_service

# Index a document
await rag_chat_service.index_document(
    text="Document content here...",
    metadata={
        "source": "placement_guide",
        "company": "Google",
        "year": "2024"
    },
    namespace="placements"
)
```

---

## 🗄️ Database Schema

### MongoDB Collections

#### 1. Events
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  event_type: Enum["placement", "technical", "cultural", ...],
  date: DateTime,
  venue: String,
  organizer: String,
  is_active: Boolean,
  created_at: DateTime,
  updated_at: DateTime
}
```

#### 2. Placements
```javascript
{
  _id: ObjectId,
  academic_year: String, // "2023-2024"
  department: Enum["CSE", "IT", "ECE", ...],
  total_students: Number,
  students_placed: Number,
  average_package: Number,
  highest_package: Number,
  companies_visited: Number,
  created_at: DateTime
}
```

#### 3. Students
```javascript
{
  _id: ObjectId,
  name: String,
  roll_number: String,
  department: Enum,
  email: String,
  cgpa: Number,
  skills: [String],
  certifications: [String],
  internships_completed: [String],
  projects: [{title, description, link}],
  placement_status: Enum["placed", "not_placed", "higher_studies"]
}
```

---

## 📄 PDF Reports

### Available Reports

1. **Events Report** - Upcoming events list
2. **Placement Statistics** - Department-wise stats
3. **Company Packages** - Package details by company
4. **Student Career Report** - AI-powered personalized report

### Student Career Report Includes:

- ✅ Student profile summary
- ✅ Technical skills assessment
- ✅ Strengths and weaknesses
- ✅ Recommended career roles
- ✅ Placement probability (AI calculated)
- ✅ Personalized learning roadmap
- ✅ AI-generated career insights

---

## 📁 Project Structure

```
mlrit-chatbot/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application
│   ├── config.py            # Configuration & settings
│   ├── database.py          # DB connections
│   │
│   ├── schemas/             # Pydantic models
│   │   └── __init__.py      # All request/response schemas
│   │
│   ├── models/              # MongoDB helpers
│   │   └── __init__.py      # Document serialization
│   │
│   ├── services/            # Business logic layer
│   │   ├── base.py          # Base CRUD service
│   │   └── __init__.py      # All service implementations
│   │
│   ├── routers/             # API endpoints
│   │   ├── __init__.py      # All module routers
│   │   └── chat.py          # Chat & report generation
│   │
│   ├── rag/                 # RAG pipeline
│   │   ├── __init__.py
│   │   ├── embeddings.py    # Vector operations
│   │   ├── llm.py           # LLM service
│   │   └── chat.py          # RAG chat logic
│   │
│   ├── pdf/                 # PDF generation
│   │   ├── __init__.py
│   │   └── generators.py    # PDF report generators
│   │
│   └── utils/               # Utility functions
│
├── generated_reports/       # PDF output directory
├── .env                     # Environment variables
├── requirements.txt         # Python dependencies
└── README.md               # This file
```

---

## 🔧 Development Guide

### Adding a New Module

1. **Define Schema** (`app/schemas/__init__.py`)
2. **Add Service** (`app/services/__init__.py`)
3. **Create Router** (`app/routers/__init__.py`)
4. **Register Router** (`app/main.py`)

### Adding RAG Context

```python
from app.rag import vector_store

# Index documents
await vector_store.upsert_text(
    text="Document content",
    metadata={"source": "manual", "type": "guide"},
    namespace="resume_guides"
)
```

---

## 🧪 Testing

### Test Health Endpoint

```powershell
curl http://localhost:8000/health
```

### Test Chat Endpoint

```powershell
curl -X POST http://localhost:8000/api/v1/chat/ `
  -H "Content-Type: application/json" `
  -d '{"question": "Tell me about placements", "use_rag": true}'
```

---

## 🚢 Deployment

### Docker Deployment (Optional)

```dockerfile
FROM python:3.10-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Environment Considerations

- Set `DEBUG=False` in production
- Use proper secret management (AWS Secrets Manager, Azure Key Vault)
- Configure proper CORS origins
- Use production-grade WSGI server (Gunicorn + Uvicorn)
- Set up monitoring and logging (Sentry, CloudWatch)

---

## 📊 Performance Tips

1. **Database Indexing**: Create indexes on frequently queried fields
2. **Vector Search**: Use metadata filters to narrow search space
3. **Caching**: Implement Redis for frequent queries
4. **Batch Operations**: Use bulk inserts for large datasets
5. **Connection Pooling**: Configure MongoDB connection pool size

---

## 🤝 Contributing

1. Follow PEP 8 style guidelines
2. Add docstrings to all functions
3. Write unit tests for new features
4. Update README for API changes

---

## 📝 License

This project is proprietary software developed for MLRIT.

---

## 👥 Support

For questions or issues:
- **Developer**: Jagan Saji
- **Institution**: MLRIT - Marri Laxman Reddy Institute of Technology

---

## 🎉 Acknowledgments

- FastAPI for the excellent web framework
- MongoDB Atlas for managed database
- Pinecone for vector search capabilities
- OpenAI for powerful LLM and embeddings

---

**Built with ❤️ for MLRIT Students**
