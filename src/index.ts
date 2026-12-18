import { Telentir, crypto } from '@silyze/telentir-sdk';

// Load environment variables from .env file
require('dotenv').config();

const TELENTIR_API_KEY = process.env.TELENTIR_API_KEY || '';

if (!TELENTIR_API_KEY) {
    console.error('API key not set.');
    process.exit(1);
}

// Initialize the Telentir API client
async function initializeTelentir() {
    const telentir = await Telentir.connect({
        apiKey: TELENTIR_API_KEY,
        crypto: new crypto.BrowserCrypto(await import('jose')), // for BrowserCrypto usage example
        keyCache: new crypto.InMemoryKeyCache(),
    });

    return telentir;
}

// Example function to prepare a test call
async function prepareTestCall() {
    const telentir = await initializeTelentir();
    try {
        console.log('Preparing test call...');
        // Simulate test call preparation
        const response = await telentir.sessions.call({
            type: 'prompt',
            prompt: 'Reach out and collect feedback.',
            contact: {
                id: 'contactId', // replace with actual contact ID
                tags: [],
                phone: '+123456789',
                status: 'active',
            },
            agent: {
                id: 'agentId', // replace with actual agent ID
                type: 'ai',
                persona: 'demo',
                avatar: '',
                firstName: 'Demo',
                lastName: 'Agent',
                language: 'en',
            }
        });
        console.log('Test call prepared:', response);
    } catch (error) {
        console.error('Error preparing test call:', error);
    }
}

prepareTestCall();