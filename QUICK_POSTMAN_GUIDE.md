# Quick Postman Setup Guide for Chatbot API

## 🚀 Quick Start

### 1. Import the Collection
Download and import: `Cloudflare_AI_Chatbot.postman_collection.json`

### 2. Basic Chatbot Test

**Method:** `POST`  
**URL:** `https://admin-bot-api.devxoshakya.workers.dev/`  
**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "message": "Hello! I want to learn about artificial intelligence",
  "user_id": "test_user"
}
```

### 3. Conversation with History

**Body (JSON):**
```json
{
  "message": "Can you tell me more about machine learning?",
  "user_id": "test_user",
  "conversation_history": [
    {
      "role": "user",
      "content": "What is AI?",
      "timestamp": "2026-03-01T16:25:00.000Z"
    },
    {
      "role": "assistant",
      "content": "AI stands for Artificial Intelligence...",
      "timestamp": "2026-03-01T16:25:01.000Z"
    }
  ]
}
```

## 📊 Response Format

```json
{
  "user_id": "test_user",
  "message": "Your message",
  "response": "AI assistant response",
  "conversation_history": [
    {
      "role": "user",
      "content": "Your message",
      "timestamp": "2026-03-01T16:28:36.802Z"
    },
    {
      "role": "assistant", 
      "content": "AI assistant response",
      "timestamp": "2026-03-01T16:28:36.802Z"
    }
  ],
  "search_results": {...},
  "configuration": {...}
}
```

## ✅ Key Features Tested

- ✅ POST requests with JSON body
- ✅ Conversation history support
- ✅ User ID tracking
- ✅ Contextual responses
- ✅ CORS support
- ✅ Backwards compatibility (GET still works)

## 🔧 Test Scenarios

1. **Simple Message:** Basic question without history
2. **Follow-up:** Question with conversation context
3. **Technical Query:** Complex AI/ML questions
4. **Multi-turn:** Extended conversation flow

Your chatbot API is now production-ready! 🤖
