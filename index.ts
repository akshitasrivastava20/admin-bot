interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp?: string;
}

interface ChatbotRequest {
    message?: string;
    query?: string;
    prompt?: string;
    user_id?: string;
    userId?: string;
    conversation_history?: ChatMessage[];
    history?: ChatMessage[];
}

export interface Env {
  // AI binding for running models
  AI: any;
  // Environment variables for AI Search configuration
  AI_GATEWAY_NAME?: string;
  DATA_SOURCE_NAME?: string; 
  AI_SEARCH_INSTANCE?: string;
  EMBEDDING_MODEL?: string;
  GENERATION_MODEL?: string;
  RERANKING_MODEL?: string;
}

interface AIClient {
    run(model: string, options: Record<string, any>): Promise<any>;
}

interface Metadata {
    source: string;
    chunk_id: string;
    [key: string]: any;
}

export interface SearchResult {
    text: string;
    score: number;
    metadata: Metadata;
}

export interface SearchResults {
    results: SearchResult[];
    query_embedding?: any;
}

type EmbeddingResponse = { data?: any } & Record<string, any>;
type GenerationResponse = any;

export default {
    async fetch(request: Request, env: Env): Promise<Response> {
        // Handle CORS preflight requests
        if (request.method === 'OPTIONS') {
            return new Response(null, {
                headers: {
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
                    'Access-Control-Max-Age': '86400',
                }
            });
        }

        try {
            let query: string | null = null;
            let conversationHistory: any[] = [];
            let userId: string | null = null;

            if (request.method === 'GET') {
                // Support GET for backwards compatibility
                const url = new URL(request.url);
                query = url.searchParams.get('q') || url.searchParams.get('query');
            } else if (request.method === 'POST') {
                // Handle chatbot POST requests
                const body = await request.json() as ChatbotRequest;
                query = body.message || body.query || body.prompt || null;
                conversationHistory = body.conversation_history || body.history || [];
                userId = body.user_id || body.userId || 'anonymous';
            }
            
            if (!query) {
                return new Response(
                    JSON.stringify({ 
                        error: 'Please provide a message in the request body for chatbot interaction',
                        usage: {
                            method: 'POST',
                            endpoint: '/',
                            body: {
                                message: 'Your question here',
                                user_id: 'optional_user_id',
                                conversation_history: [
                                    { role: 'user', content: 'Previous user message' },
                                    { role: 'assistant', content: 'Previous bot response' }
                                ]
                            }
                        },
                        config: {
                            ai_gateway: env.AI_GATEWAY_NAME || 'watari',
                            data_source: env.DATA_SOURCE_NAME || 'singularity',
                            ai_search_instance: env.AI_SEARCH_INSTANCE || 'demo-1'
                        }
                    }), 
                    { 
                        status: 400,
                        headers: { 
                            'Content-Type': 'application/json',
                            'Access-Control-Allow-Origin': '*'
                        }
                    }
                );
            }

            // First, use embedding model to create query embeddings
            const ai = env.AI as AIClient;
            const embeddingResponse: EmbeddingResponse = await ai.run('@cf/baai/bge-m3', {
                text: query
            });

            // Simulate search results (In actual implementation, this would connect to your vector database)
            // You would typically use the embeddings to search your indexed documents
            const searchResults: SearchResults = {
                results: [
                    {
                        text: `Sample document content related to: ${query}`,
                        score: 0.95,
                        metadata: {
                            source: env.DATA_SOURCE_NAME || 'singularity',
                            chunk_id: 'chunk_001'
                        }
                    },
                    {
                        text: `Additional relevant content for: ${query}`, 
                        score: 0.87,
                        metadata: {
                            source: env.DATA_SOURCE_NAME || 'singularity',
                            chunk_id: 'chunk_002'
                        }
                    }
                ],
                query_embedding: embeddingResponse.data || embeddingResponse
            };

            // Generate response using the configured generation model with conversation context
            const context: string = searchResults.results
                .map(result => result.text)
                .join('\n\n');

            const generationModel: string = env.GENERATION_MODEL || '@cf/meta/llama-3.1-8b-instruct';
            
            // Build conversation context
            let conversationContext = '';
            if (conversationHistory.length > 0) {
                conversationContext = '\n\nConversation History:\n' + 
                    conversationHistory
                        .slice(-6) // Keep last 6 messages for context
                        .map(msg => `${msg.role}: ${msg.content}`)
                        .join('\n');
            }
            
            let response: GenerationResponse;
            if (generationModel.includes('google-ai-studio/') || generationModel.includes('gemini')) {
                // For Google AI Studio/Gemini models, try messages format first, fallback to prompt
                try {
                    const messages = [
                        {
                            role: "system",
                            content: "You are a helpful AI assistant. Use the provided context to answer the user's question accurately and maintain conversation flow. Be conversational and helpful."
                        },
                        ...conversationHistory.slice(-4), // Include recent conversation
                        {
                            role: "user", 
                            content: `Context:\n${context}\n\nCurrent Question: ${query}`
                        }
                    ];

                    response = await ai.run('@cf/google/gemma-7b-it', {
                        messages
                    });
                } catch (error) {
                    // Fallback to prompt format
                    response = await ai.run('@cf/meta/llama-3.1-8b-instruct', {
                        prompt: `You are a helpful AI assistant. Use the provided context to answer the user's question accurately and maintain conversation flow. Be conversational and helpful.\n\nContext:\n${context}${conversationContext}\n\nCurrent Question: ${query}\n\nResponse:`
                    });
                }
            } else {
                // For other models, use prompt format
                response = await ai.run(generationModel, {
                    prompt: `You are a helpful AI assistant. Use the provided context to answer the user's question accurately and maintain conversation flow. Be conversational and helpful.\n\nContext:\n${context}${conversationContext}\n\nCurrent Question: ${query}\n\nResponse:`
                });
            }

            return new Response(JSON.stringify({
                user_id: userId,
                query,
                message: query, // For chatbot compatibility
                response: response.response || response.generated_text || response,
                search_results: searchResults,
                conversation_context: conversationHistory.length > 0,
                generated_response: response,
                configuration: {
                    ai_gateway: env.AI_GATEWAY_NAME || 'watari',
                    data_source: env.DATA_SOURCE_NAME || 'singularity', 
                    ai_search_instance: env.AI_SEARCH_INSTANCE || 'demo-1',
                    embedding_model: env.EMBEDDING_MODEL || '@cf/baai/bge-m3',
                    generation_model: env.GENERATION_MODEL || '@cf/meta/llama-3.1-8b-instruct',
                    reranking_model: env.RERANKING_MODEL || '@cf/baai/bge-reranker-base',
                    match_threshold: 0.4,
                    max_results: 10,
                    chunk_size: '256 tokens',
                    chunk_overlap: '10%'
                },
                timestamp: new Date().toISOString(),
                conversation_history: [
                    ...conversationHistory.slice(-10), // Keep last 10 messages
                    {
                        role: 'user',
                        content: query,
                        timestamp: new Date().toISOString()
                    },
                    {
                        role: 'assistant', 
                        content: response.response || response.generated_text || response,
                        timestamp: new Date().toISOString()
                    }
                ]
            }), {
                headers: { 
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
                    'Access-Control-Allow-Headers': 'Content-Type'
                }
            });

        } catch (error: any) {
            console.error('Error:', error);
            return new Response(
                JSON.stringify({ 
                    error: 'Internal server error',
                    details: (error as Error).message,
                    timestamp: new Date().toISOString()
                }), 
                { 
                    status: 500,
                    headers: { 
                        'Content-Type': 'application/json',
                        'Access-Control-Allow-Origin': '*'
                    }
                }
            );
        }
    },
};