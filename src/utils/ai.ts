import { CONFIG } from '../config';

// Ollama Configuration
const OLLAMA_BASE_URL = CONFIG.OLLAMA_BASE_URL;
const OLLAMA_DEFAULT_MODEL = CONFIG.OLLAMA_MODEL;

// OpenRouter Configuration
const OPENROUTER_API_KEY = CONFIG.OPENROUTER_API_KEY;
const OPENROUTER_DEFAULT_MODEL = CONFIG.OPENROUTER_MODEL;

const SYSTEM_PROMPT = CONFIG.SYSTEM_PROMPT;
const AI_BACKEND = CONFIG.AI_BACKEND;

// Ollama Interfaces
export interface OllamaMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OllamaChatRequest {
  model: string;
  messages: OllamaMessage[];
  stream: boolean;
}

export interface OllamaChatResponse {
  model: string;
  created_at: string;
  message: OllamaMessage;
  done: boolean;
}

// OpenRouter Interfaces (OpenAI-compatible)
export interface OpenRouterMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenRouterChatRequest {
  model: string;
  messages: OpenRouterMessage[];
  stream?: boolean;
}

export interface OpenRouterChatResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: OpenRouterMessage;
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// Unified AI Query Function
export async function queryAI(prompt: string, model?: string, customSystemPrompt?: string): Promise<string> {
  if (AI_BACKEND === 'openrouter') {
    try {
      return await queryOpenRouter(prompt, model || OPENROUTER_DEFAULT_MODEL, customSystemPrompt);
    } catch (error: any) {
      // If OpenRouter fails with rate limiting or model not found, try Ollama as fallback
      if (error.message.includes('rate limit') || error.message.includes('429') || 
          error.message.includes('not found') || error.message.includes('404')) {
        console.log('[AI] OpenRouter error, falling back to Ollama...');
        console.log(`[AI] Error was: ${error.message}`);
        return await queryOllama(prompt, model || OLLAMA_DEFAULT_MODEL, customSystemPrompt);
      }
      throw error;
    }
  } else {
    return queryOllama(prompt, model || OLLAMA_DEFAULT_MODEL, customSystemPrompt);
  }
}

// Ollama Implementation
export async function queryOllama(prompt: string, model?: string, customSystemPrompt?: string): Promise<string> {
  const usedModel = model ?? OLLAMA_DEFAULT_MODEL ?? 'default';
  const systemPrompt = customSystemPrompt || SYSTEM_PROMPT;

  console.log(`[Ollama] Querying model '${usedModel}' with system prompt: ${systemPrompt.substring(0, 50)}${systemPrompt.length > 50 ? '...' : ''}`);
  console.log(`[Ollama] User prompt: ${prompt.substring(0, 100)}${prompt.length > 100 ? '...' : ''}`);

  try {
    const messages: OllamaMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ];

    const requestBody: OllamaChatRequest = {
      model: usedModel,
      messages,
      stream: false,
    };

    const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      console.error(`[Ollama] API error: ${response.status} ${response.statusText}`);
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data = await response.json() as OllamaChatResponse;
    console.log(`[Ollama] Received response from model '${data.model}': ${data.message.content.substring(0, 100)}${data.message.content.length > 100 ? '...' : ''}`);
    return data.message.content;
  } catch (error) {
    console.error(`[Ollama] Error querying Ollama:`, error);
    throw error;
  }
}

// OpenRouter Implementation
export async function queryOpenRouter(prompt: string, model?: string, customSystemPrompt?: string): Promise<string> {
  const usedModel = model ?? OPENROUTER_DEFAULT_MODEL ?? 'openai/gpt-3.5-turbo';
  const systemPrompt = customSystemPrompt || SYSTEM_PROMPT;

  if (!OPENROUTER_API_KEY) {
    throw new Error('OpenRouter API key not configured. Set OPENROUTER_API_KEY environment variable.');
  }

  console.log(`[OpenRouter] Querying model '${usedModel}' with system prompt: ${systemPrompt.substring(0, 50)}${systemPrompt.length > 50 ? '...' : ''}`);
  console.log(`[OpenRouter] User prompt: ${prompt.substring(0, 100)}${prompt.length > 100 ? '...' : ''}`);

  try {
    const messages: OpenRouterMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ];

    const requestBody: OpenRouterChatRequest = {
      model: usedModel,
      messages,
      stream: false,
    };

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://discord-bot', // Optional, for rankings
        'X-Title': 'Cranberry', // Optional, for rankings
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      console.error(`[OpenRouter] API error: ${response.status} ${response.statusText}`);

      if (response.status === 429) {
        throw new Error('OpenRouter rate limit exceeded. Please try again in a moment, or switch to Ollama backend.');
      } else if (response.status === 401) {
        throw new Error('OpenRouter API key is invalid or expired.');
      } else if (response.status === 402) {
        throw new Error('OpenRouter credits exhausted. Please check your account balance.');
      } else if (response.status === 404) {
        throw new Error(`OpenRouter model not found: "${model}". Please check the model name and try again.`);
      } else {
        throw new Error(`OpenRouter API error: ${response.statusText}`);
      }
    }

    const data = await response.json() as OpenRouterChatResponse;
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from OpenRouter');
    }

    console.log(`[OpenRouter] Received response from model '${data.model}': ${content.substring(0, 100)}${content.length > 100 ? '...' : ''}`);
    return content;
  } catch (error) {
    console.error(`[OpenRouter] Error querying OpenRouter:`, error);
    throw error;
  }
}
