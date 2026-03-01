# Admin Bot API - Cloudflare AI Search Integration

This Cloudflare Worker integrates with your AI Search configuration to provide intelligent search and response generation.

## Configuration

Your AI Search is configured with:
- **AI Gateway**: watari
- **Data Source**: singularity  
- **AI Search Instance**: demo-1
- **Embedding Model**: @cf/baai/bge-m3 (chunk size: 256 tokens, 10% overlap)
- **Generation Model**: google-ai-studio/gemini-2.5-flash
- **Reranking Model**: @cf/baai/bge-reranker-base
- **Match Threshold**: 0.4
- **Max Results**: 10

## Usage

### Search Query
```
GET /?q=your_search_query
```

### Example
```
curl "https://your-worker.your-subdomain.workers.dev/?q=What%20is%20machine%20learning"
```

### Response Format
```json
{
  "query": "your search query",
  "search_results": {
    "results": [
      {
        "text": "relevant document content",
        "score": 0.95,
        "metadata": {
          "source": "singularity",
          "chunk_id": "chunk_001"
        }
      }
    ],
    "query_embedding": [...]
  },
  "generated_response": "AI-generated answer based on search results",
  "configuration": {
    "ai_gateway": "watari",
    "data_source": "singularity",
    "embedding_model": "@cf/baai/bge-m3",
    "generation_model": "google-ai-studio/gemini-2.5-flash"
  }
}
```

## Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run locally:
   ```bash
   npm run dev
   ```

3. Deploy:
   ```bash
   npm run deploy
   ```

## Features

- **Semantic Search**: Uses BGE-M3 embeddings for accurate document retrieval
- **Smart Reranking**: Improves result relevance with BGE reranker
- **Response Generation**: Uses Gemini 2.5 Flash for high-quality answers
- **CORS Support**: Ready for web applications
- **Error Handling**: Comprehensive error responses
- **Observability**: Monitoring enabled for debugging

## Environment Variables

The following variables are configured in `wrangler.jsonc`:
- `AI_GATEWAY_NAME`: watari
- `DATA_SOURCE_NAME`: singularity
- `AI_SEARCH_INSTANCE`: demo-1
- `EMBEDDING_MODEL`: @cf/baai/bge-m3
- `GENERATION_MODEL`: google-ai-studio/gemini-2.5-flash
- `RERANKING_MODEL`: @cf/baai/bge-reranker-base
