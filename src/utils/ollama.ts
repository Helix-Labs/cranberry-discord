import { config } from 'dotenv';

config();

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL;
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'gemma3:1b';

export interface OllamaResponse {
  model: string;
  created_at: string;
  response: string;
  done: boolean;
}

export async function queryOllama(prompt: string, model: string = DEFAULT_MODEL): Promise<string> {
  console.log(`[Ollama] Querying model '${model}' with prompt: ${prompt.substring(0, 100)}${prompt.length > 100 ? '...' : ''}`);
  
  try {
    const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
      }),
    });

    if (!response.ok) {
      console.error(`[Ollama] API error: ${response.status} ${response.statusText}`);
      throw new Error(`Ollama API error: ${response.statusText}`);
    }

    const data = await response.json() as OllamaResponse;
    console.log(`[Ollama] Received response from model '${data.model}': ${data.response.substring(0, 100)}${data.response.length > 100 ? '...' : ''}`);
    return data.response;
  } catch (error) {
    console.error(`[Ollama] Error querying Ollama:`, error);
    throw error;
  }
}
