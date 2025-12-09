# 🚀 Deployment Guide - MLRIT Chatbot

## Overview

This guide covers deploying the MLRIT Chatbot to various cloud platforms.

---

## 🔧 Pre-Deployment Checklist

- [ ] All dependencies listed in `requirements.txt`
- [ ] Environment variables configured
- [ ] MongoDB Atlas connection tested
- [ ] Pinecone index created and tested
- [ ] OpenAI API key validated
- [ ] All unit tests passing (if implemented)
- [ ] Production `.env` configured
- [ ] CORS origins updated for production

---

## 🐳 Docker Deployment

### 1. Create Dockerfile

```dockerfile
FROM python:3.10-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Expose port
EXPOSE 8000

# Run application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 2. Build and Run

```bash
# Build image
docker build -t mlrit-chatbot .

# Run container
docker run -p 8000:8000 --env-file .env mlrit-chatbot
```

### 3. Docker Compose (with Redis cache - optional)

```yaml
version: '3.8'

services:
  api:
    build: .
    ports:
      - "8000:8000"
    env_file:
      - .env
    depends_on:
      - redis
  
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
```

---

## ☁️ AWS Deployment

### Option 1: AWS Elastic Beanstalk

```bash
# Install EB CLI
pip install awsebcli

# Initialize
eb init -p python-3.10 mlrit-chatbot

# Create environment
eb create mlrit-chatbot-env

# Deploy
eb deploy
```

### Option 2: AWS ECS (Fargate)

1. Push Docker image to ECR
2. Create ECS task definition
3. Create ECS service
4. Configure load balancer

### Option 3: AWS Lambda + API Gateway

```python
# Use Mangum adapter
from mangum import Mangum
from app.main import app

handler = Mangum(app)
```

---

## 🌐 Azure Deployment

### Azure App Service

```bash
# Install Azure CLI
az login

# Create resource group
az group create --name mlrit-chatbot-rg --location eastus

# Create app service plan
az appservice plan create --name mlrit-plan --resource-group mlrit-chatbot-rg --sku B1 --is-linux

# Create web app
az webapp create --resource-group mlrit-chatbot-rg --plan mlrit-plan --name mlrit-chatbot --runtime "PYTHON:3.10"

# Deploy
az webapp up --name mlrit-chatbot
```

---

## 🔵 Google Cloud Deployment

### Google Cloud Run

```bash
# Build and push to GCR
gcloud builds submit --tag gcr.io/PROJECT_ID/mlrit-chatbot

# Deploy to Cloud Run
gcloud run deploy mlrit-chatbot \
  --image gcr.io/PROJECT_ID/mlrit-chatbot \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

---

## 🎯 Heroku Deployment

### 1. Create `Procfile`

```
web: uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

### 2. Create `runtime.txt`

```
python-3.10.12
```

### 3. Deploy

```bash
# Login
heroku login

# Create app
heroku create mlrit-chatbot

# Set environment variables
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set PINECONE_API_KEY=your_pinecone_key
heroku config:set OPENAI_API_KEY=your_openai_key

# Deploy
git push heroku main
```

---

## 🔐 Environment Variables for Production

```env
# Set DEBUG to False
DEBUG=False

# Production database
MONGODB_URI=mongodb+srv://prod_user:password@prod-cluster.mongodb.net/

# Production API keys
OPENAI_API_KEY=sk-prod-xxxxxxxxxxxx
PINECONE_API_KEY=prod-key-xxxxxxxxxxxx

# Production CORS
ALLOWED_ORIGINS=https://mlrit.edu.in,https://app.mlrit.edu.in

# Logging
LOG_LEVEL=WARNING
```

---

## 🛡️ Security Best Practices

### 1. Use Secret Management

**AWS Secrets Manager:**
```python
import boto3

def get_secret(secret_name):
    client = boto3.client('secretsmanager')
    response = client.get_secret_value(SecretId=secret_name)
    return response['SecretString']
```

**Azure Key Vault:**
```python
from azure.keyvault.secrets import SecretClient
from azure.identity import DefaultAzureCredential

def get_secret(vault_url, secret_name):
    credential = DefaultAzureCredential()
    client = SecretClient(vault_url=vault_url, credential=credential)
    return client.get_secret(secret_name).value
```

### 2. Enable HTTPS

- Use SSL certificates (Let's Encrypt for free)
- Redirect HTTP to HTTPS
- Set HSTS headers

### 3. Rate Limiting

```python
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

@app.get("/api/v1/chat/")
@limiter.limit("10/minute")
async def chat(request: Request):
    ...
```

### 4. API Authentication

```python
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

security = HTTPBearer()

async def verify_token(credentials: HTTPAuthorizationCredentials):
    # Verify JWT token
    pass

@app.post("/api/v1/events/")
async def create_event(
    event: EventCreate,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    await verify_token(credentials)
    ...
```

---

## 📊 Monitoring & Logging

### 1. Application Performance Monitoring

**Sentry Integration:**

```python
import sentry_sdk
from sentry_sdk.integrations.fastapi import FastApiIntegration

sentry_sdk.init(
    dsn="your-sentry-dsn",
    integrations=[FastApiIntegration()],
    traces_sample_rate=1.0,
)
```

### 2. Logging

```python
import logging
from pythonjsonlogger import jsonlogger

logHandler = logging.StreamHandler()
formatter = jsonlogger.JsonFormatter()
logHandler.setFormatter(formatter)
logger.addHandler(logHandler)
```

### 3. Health Checks

Already implemented at `/health` endpoint. Configure your load balancer to use it.

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Set up Python
      uses: actions/setup-python@v2
      with:
        python-version: '3.10'
    
    - name: Install dependencies
      run: pip install -r requirements.txt
    
    - name: Run tests
      run: pytest
    
    - name: Deploy to AWS
      run: |
        # Your deployment script
        eb deploy mlrit-chatbot-env
```

---

## 📈 Scaling Strategies

### 1. Horizontal Scaling

- Run multiple instances behind a load balancer
- Use container orchestration (Kubernetes, ECS)

### 2. Database Optimization

- Enable MongoDB indexes
- Use connection pooling
- Implement caching (Redis)

### 3. API Optimization

- Implement response caching
- Use async operations throughout
- Enable compression (Gzip)

```python
from fastapi.middleware.gzip import GZipMiddleware

app.add_middleware(GZipMiddleware, minimum_size=1000)
```

---

## 🧪 Production Testing

### Load Testing with Locust

```python
from locust import HttpUser, task, between

class ChatbotUser(HttpUser):
    wait_time = between(1, 3)
    
    @task
    def get_events(self):
        self.client.get("/api/v1/events/")
    
    @task
    def chat(self):
        self.client.post("/api/v1/chat/", json={
            "question": "What companies visited?",
            "use_rag": True
        })
```

---

## 📝 Post-Deployment Checklist

- [ ] Application accessible via domain
- [ ] HTTPS enabled
- [ ] Health checks responding
- [ ] All API endpoints functional
- [ ] Database connections stable
- [ ] Monitoring alerts configured
- [ ] Backup strategy in place
- [ ] Error tracking active (Sentry)
- [ ] Performance metrics collected
- [ ] Documentation updated

---

## 🆘 Troubleshooting

### Issue: Slow API responses

**Solution:**
- Enable database indexes
- Implement caching
- Optimize queries
- Use CDN for static files

### Issue: High memory usage

**Solution:**
- Limit concurrent requests
- Optimize data processing
- Use streaming for large responses
- Profile and fix memory leaks

### Issue: Database connection errors

**Solution:**
- Check connection string
- Verify network access
- Increase connection pool size
- Implement retry logic

---

## 📚 Additional Resources

- [FastAPI Deployment Guide](https://fastapi.tiangolo.com/deployment/)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)
- [12-Factor App Methodology](https://12factor.net/)

---

**Deployment Status: Ready for Production 🚀**
