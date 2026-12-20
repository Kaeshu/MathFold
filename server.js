import { createApp } from './src/app.js';
import { aiConfig, port } from './src/config.js';

const app = createApp(aiConfig);
const server = app.listen(port, () => {
    const url = `http://localhost:${server.address().port}`;
    console.log(`Server is running on ${url}`);
    console.log(`Model: ${aiConfig.model}`);
    console.log(`Base URL: ${aiConfig.baseURL}`);
    console.log(`Timeout: ${aiConfig.timeout}ms`);
    console.log(`Max Retries: ${aiConfig.maxRetries}`);
    console.log(`API Key: ${aiConfig.apiKey ? 'Configured' : 'Not configured'}`);
    console.log(`Test API connection: curl ${url}/api/ai/config`);
});
