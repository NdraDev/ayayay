const axios = require('axios');

async function venicechat(question) {
    try {
        if (!question) throw new Error('Question is required');

        const { data } = await axios.request({
            method: 'POST',
            url: 'https://outerface.venice.ai/api/inference/chat',
            headers: {
                accept: '/',
                'content-type': 'application/json',
                origin: 'https://venice.ai',
                referer: 'https://venice.ai/',
                'user-agent': 'Mozilla/5.0 (Android 10; Mobile; rv:131.0) Gecko/131.0 Firefox/131.0',
                'x-venice-version': 'interface@20250523.214528+393d253'
            },
            data: {
                requestId: 'nekorinn',
                modelId: 'dolphin-3.0-mistral-24b',
                prompt: [{ content: question, role: 'user' }],
                systemPrompt: '',
                conversationType: 'text',
                temperature: 0.8,
                webEnabled: true,
                topP: 0.9,
                isCharacter: false,
                clientProcessingTime: 15
            }
        });

        const chunks = data
            .split('\n')
            .filter(chunk => chunk)
            .map(chunk => JSON.parse(chunk));

        const result = chunks.map(chunk => chunk.content).join('');
        return result;
    } catch (error) {
        console.error('VeniceChat Error:', error.message);
        throw new Error('No result found');
    }
}

module.exports = {
    name: 'VeniceChat',
    desc: 'Chat with Venice.ai using Dolphin-3.0 Mistral 24B model',
    category: 'AI',
    params: ['question'],
    async run(req, res) {
        try {
            const { question } = req.query;
            if (!question) return res.status(400).json({ status: false, error: 'Question is required' });

            const result = await venicechat(question);
            res.status(200).json({ status: true, result });
        } catch (err) {
            res.status(500).json({ status: false, error: err.message });
        }
    }
};
