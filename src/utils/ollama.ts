import { CONFIG } from '../config';

const OLLAMA_BASE_URL = CONFIG.OLLAMA_BASE_URL;
const DEFAULT_MODEL = CONFIG.OLLAMA_MODEL;
const SYSTEM_PROMPT = CONFIG.SYSTEM_PROMPT;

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

export async function queryOllama(prompt: string, model: string = DEFAULT_MODEL, customSystemPrompt?: string): Promise<string> {
  const systemPrompt = customSystemPrompt || SYSTEM_PROMPT;
  
  console.log(`[Ollama] Querying model '${model}' with system prompt: ${systemPrompt.substring(0, 50)}${systemPrompt.length > 50 ? '...' : ''}`);
  console.log(`[Ollama] User prompt: ${prompt.substring(0, 100)}${prompt.length > 100 ? '...' : ''}`);
  
  try {
    const messages: OllamaMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ];

    const requestBody: OllamaChatRequest = {
      model,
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
