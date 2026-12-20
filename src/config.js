import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

export const port = process.env.PORT || 3000;
export const aiConfig = {
    apiKey: process.env.OPENAI_API_KEY || process.env.GROK_API_KEY || process.env.DEEPSEEK_API_KEY,
    baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    timeout: Number.parseInt(process.env.OPENAI_TIMEOUT_MS || '60000', 10),
    maxRetries: Number.parseInt(process.env.OPENAI_MAX_RETRIES || '2', 10)
};
