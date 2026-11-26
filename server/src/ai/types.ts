export type ChatRole = 'system' | 'user' | 'assistant';
export interface ChatMsg {
  role: ChatRole;
  content: string;
}

export interface CompletionRequest {
  system: string;
  messages: ChatMsg[]; // user/assistant turns only
  temperature?: number;
  maxTokens?: number;
  json?: boolean;
}

export interface CompletionResult {
  text: string;
  provider: string; // e.g. groq-1
  latencyMs: number;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public status: number | null,
    public retryAfterMs: number | null = null,
  ) {
    super(message);
  }
}

export type ProviderCall = (key: string, model: string, req: CompletionRequest, signal: AbortSignal) => Promise<string>;
