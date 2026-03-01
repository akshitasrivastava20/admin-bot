# Postman Testing Guide for Cloudflare AI Chatbot API

## API Endpoint
```
https://admin-bot-api.devxoshakya.workers.dev
```

## Supported Methods
- **GET**: For backwards compatibility and simple queries
- **POST**: For chatbot interactions with conversation history

## Test Collections

### 1. Basic Configuration Check (GET)

**Request:**
- **Method**: `GET`
- **URL**: `https://admin-bot-api.devxoshakya.workers.dev/`
- **Headers**: None required

**Expected Response:**
```json
{
  "error": "Please provide a message in the request body for chatbot interaction",
  "usage": {
    "method": "POST",
    "endpoint": "/",
    "body": {
      "message": "Your question here",
      "user_id": "optional_user_id",
      "conversation_history": []
    }
  },
  "config": {
    "ai_gateway": "watari",
    "data_source": "singularity",
    "ai_search_instance": "demo-1"
  }
}
```

---

### 2. Simple Chatbot Message (POST)

**Request:**
- **Method**: `POST`
- **URL**: `https://admin-bot-api.devxoshakya.workers.dev/`
- **Headers**: 
  ```
  Content-Type: application/json
  ```
- **Body (JSON)**:
  ```json
  {
    "message": "Hello, how can you help me?",
    "user_id": "user123"
  }
  ```

**Expected Response:**
```json
{
  "user_id": "user123",
  "query": "Hello, how can you help me?",
  "message": "Hello, how can you help me?",
  "response": "Hello! I'm an AI assistant...",
  "search_results": {
    "results": [...],
    "query_embedding": [...]
  },
  "conversation_context": false,
  "conversation_history": [
    {
      "role": "user",
      "content": "Hello, how can you help me?",
      "timestamp": "2026-03-01T16:30:00.000Z"
    },
    {
      "role": "assistant",
      "content": "Hello! I'm an AI assistant...",
      "timestamp": "2026-03-01T16:30:01.000Z"
    }
  ],
  "configuration": {...},
  "timestamp": "2026-03-01T16:30:01.000Z"
}
```

---

### 3. Chatbot with Conversation History (POST)

**Request:**
- **Method**: `POST`
- **URL**: `https://admin-bot-api.devxoshakya.workers.dev/`
- **Headers**: 
  ```
  Content-Type: application/json
  ```
- **Body (JSON)**:
  ```json
  {
    "message": "Can you explain more about machine learning?",
    "user_id": "user123",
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

---

### 4. Technical Query (POST)

**Request:**
- **Method**: `POST`
- **URL**: `https://admin-bot-api.devxoshakya.workers.dev/`
- **Headers**: 
  ```
  Content-Type: application/json
  ```
- **Body (JSON)**:
  ```json
  {
    "message": "Explain neural networks and deep learning",
    "user_id": "developer456"
  }
  ```

---

### 5. Backwards Compatibility (GET)

**Request:**
- **Method**: `GET`
- **URL**: `https://admin-bot-api.devxoshakya.workers.dev/?q=What is artificial intelligence?`
- **Headers**: None required

**Query Parameters:**
- `q`: `What is artificial intelligence?`

---

## Postman Collection Setup

### Step 1: Create New Collection
1. Open Postman
2. Click "New" → "Collection"
3. Name it: "Cloudflare AI Search API"
4. Add description: "Testing AI Search functionality"

### Step 2: Add Environment Variables
1. Click "Environments" → "Create Environment"
2. Name: "AI Search API"
3. Add variables:
   ```
   Variable: base_url
   Value: https://admin-bot-api.devxoshakya.workers.dev
   ```

### Step 3: Create Requests

#### Request 1: Health Check
```
Name: Health Check
Method: GET
URL: {{base_url}}/
```

#### Request 2: Simple Search
```
Name: Simple Search
Method: GET
URL: {{base_url}}/?q=hello
```

#### Request 3: AI Question
```
Name: AI Question
Method: GET
URL: {{base_url}}/?q=What is artificial intelligence?
```

#### Request 4: Complex Query
```
Name: Complex Technical Query
Method: GET
URL: {{base_url}}/?q=Explain machine learning algorithms and neural networks
```

---

## Testing Scenarios

### 1. Performance Testing
Test with various query lengths:
- Short: `?q=AI`
- Medium: `?q=machine learning basics`
- Long: `?q=Explain the differences between supervised and unsupervised machine learning algorithms`

### 2. Special Characters
Test URL encoding:
- `?q=What's the difference between AI & ML?`
- `?q=How does "deep learning" work?`
- `?q=AI applications in healthcare (2024)`

### 3. Different Languages
Test multilingual queries:
- `?q=¿Qué es inteligencia artificial?`
- `?q=Qu'est-ce que l'intelligence artificielle?`
- `?q=Was ist künstliche Intelligenz?`

### 4. Empty/Invalid Queries
- No query parameter: `{{base_url}}/`
- Empty query: `{{base_url}}/?q=`
- Only spaces: `{{base_url}}/?q=%20%20%20`

---

## Response Analysis

### Success Indicators ✅
- Status Code: `200 OK`
- Response contains: `query`, `search_results`, `generated_response`, `configuration`
- `search_results.results` array has 2 items
- `query_embedding` array contains float values
- `generated_response` has meaningful content
- `timestamp` is valid ISO date

### Error Indicators ❌
- Status Code: `400` (Bad Request)
- Status Code: `500` (Internal Server Error)
- Missing required response fields
- Empty or null `generated_response`

---

## Advanced Testing

### 1. Load Testing
Create multiple requests with different queries:
```
Request 1: ?q=machine learning
Request 2: ?q=deep learning
Request 3: ?q=neural networks
Request 4: ?q=artificial intelligence
Request 5: ?q=data science
```

Run simultaneously to test concurrency.

### 2. Response Time Monitoring
Add Tests tab in Postman:
```javascript
pm.test("Response time is less than 10s", function () {
    pm.expect(pm.response.responseTime).to.be.below(10000);
});

pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has query field", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('query');
});
```

### 3. Configuration Validation
```javascript
pm.test("Configuration is correct", function () {
    const response = pm.response.json();
    const config = response.configuration;
    
    pm.expect(config.ai_gateway).to.eql("watari");
    pm.expect(config.data_source).to.eql("singularity");
    pm.expect(config.embedding_model).to.eql("@cf/baai/bge-m3");
});
```

---

## Common Issues & Troubleshooting

### 1. CORS Issues
If testing from browser/web app:
- Check response headers include `Access-Control-Allow-Origin: *`

### 2. URL Encoding
Always encode special characters:
- Spaces: `%20`
- `&`: `%26`
- `?`: `%3F`
- `=`: `%3D`

### 3. Rate Limiting
If you get rate limited:
- Add delays between requests
- Use Postman's built-in delay feature

---

## Export/Import Instructions

### Export Collection
1. Right-click collection → "Export"
2. Choose "Collection v2.1"
3. Save as `AI_Search_API_Collection.json`

### Import Collection
1. Click "Import" → "Upload Files"
2. Select the exported JSON file
3. Collection will be imported with all requests

This guide provides comprehensive testing scenarios for your Cloudflare AI Search API!
