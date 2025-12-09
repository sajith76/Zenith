# 🚀 Quick Start Guide - MLRIT Chatbot

## ⚡ Fast Setup (5 Minutes)

### 1. Install Dependencies

```powershell
cd D:\Projects\Zenith\mlrit-chatbot
pip install -r requirements.txt
```

### 2. Add Your OpenAI API Key

Edit `.env` file and add your OpenAI key:

```env
OPENAI_API_KEY=your_actual_openai_key_here
```

### 3. Run the Application

```powershell
python -m uvicorn app.main:app --reload
```

### 4. Open API Documentation

Visit: http://localhost:8000/docs

---

## 🧪 Testing the Application

### Test 1: Health Check

```powershell
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "app": "MLRIT Smart Campus & Placement Assistant",
  "databases": {
    "mongodb": "connected",
    "pinecone": "connected"
  }
}
```

### Test 2: Seed Sample Data

```powershell
python seed_data.py
```

This will populate your database with:
- ✅ 3 Events
- ✅ 3 Placement Records
- ✅ 3 Company Packages
- ✅ 3 Interview Questions
- ✅ 2 Internships
- ✅ 2 Clubs
- ✅ 2 Scholarships
- ✅ 1 Sample Student

### Test 3: Try the Chat API

```powershell
curl -X POST http://localhost:8000/api/v1/chat/ `
  -H "Content-Type: application/json" `
  -d '{\"question\": \"What companies visited for placements?\", \"use_rag\": false}'
```

---

## 📝 Common Operations

### Create an Event

```powershell
curl -X POST http://localhost:8000/api/v1/events/ `
  -H "Content-Type: application/json" `
  -d '{
    \"title\": \"Tech Talk by Google\",
    \"description\": \"Career guidance session\",
    \"event_type\": \"technical\",
    \"date\": \"2025-01-20T14:00:00\",
    \"venue\": \"Auditorium\",
    \"organizer\": \"Placement Cell\",
    \"is_active\": true
  }'
```

### Get All Events

```powershell
curl http://localhost:8000/api/v1/events/
```

### Get Upcoming Events

```powershell
curl http://localhost:8000/api/v1/events/upcoming
```

### Generate Student Report

```powershell
curl -X POST http://localhost:8000/api/v1/pdf/student-report/{student_id}
```

---

## 🔧 Troubleshooting

### Issue: Import Errors

**Solution:** Make sure virtual environment is activated
```powershell
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Issue: MongoDB Connection Failed

**Solution:** Check your MongoDB URI in `.env`
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/
```

### Issue: Pinecone Connection Failed

**Solution:** Verify your Pinecone API key and index name
```env
PINECONE_API_KEY=your_key_here
PINECONE_INDEX_NAME=mlrit
```

### Issue: OpenAI API Errors

**Solution:** Add your OpenAI API key
```env
OPENAI_API_KEY=sk-...your-key-here
```

---

## 📚 Next Steps

1. ✅ **Explore API Docs**: http://localhost:8000/docs
2. ✅ **Read Full README**: See README.md for complete documentation
3. ✅ **Index RAG Data**: Add your documents to Pinecone for RAG chat
4. ✅ **Customize**: Modify schemas, add new endpoints
5. ✅ **Deploy**: Deploy to cloud (AWS, Azure, GCP)

---

## 🎯 Key Endpoints to Try

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Health check |
| `/docs` | GET | Interactive API docs |
| `/api/v1/events/` | GET | List events |
| `/api/v1/placements/` | GET | Placement stats |
| `/api/v1/companies/top` | GET | Top packages |
| `/api/v1/internships/active` | GET | Active internships |
| `/api/v1/chat/` | POST | RAG-powered chat |
| `/api/v1/pdf/student-report/{id}` | POST | Generate report |

---

## 💡 Pro Tips

1. **Use Interactive Docs**: Visit `/docs` for a beautiful Swagger UI to test all endpoints
2. **Check Logs**: Terminal shows detailed logs of all operations
3. **RAG Chat**: Set `use_rag: true` to use vector search + LLM
4. **Pagination**: Use `skip` and `limit` query params for large lists
5. **Filtering**: Most GET endpoints support filtering by various fields

---

## 📞 Need Help?

- Check the full README.md
- Visit `/docs` for API documentation
- Review error logs in terminal
- Verify all environment variables in `.env`

---

**Happy Coding! 🚀**
