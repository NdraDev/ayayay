const fetch = require('node-fetch');

module.exports = {
    name: 'PollinationsSimple',
    desc: 'Simple text-based AI chat using Pollinations endpoint',
    category: 'AI',
    params: ['text'],
    async run(req, res) {
        try {
            const { text } = req.query;

            if (!text) {
                return res.status(400).json({
                    status: false,
                    error: 'Text is required'
                });
            }

            const response = await fetch('https://text.pollinations.ai/openai', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'text/event-stream',
                    'user-agent': 'Mozilla/5.0 (Linux; Android 14; NX769J Build/UKQ1.230917.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.6723.107 Mobile Safari/537.36'
                },
                body: JSON.stringify({
                    messages: [
                        {
                            role: 'user',
                            content: text
                        }
                    ],
                    stream: false
                })
            });

            const hasil = await response.json();

            res.status(200).json({
                status: true,
                result: hasil?.choices?.[0]?.message?.content || 'No result returned'
            });

        } catch (error) {
            console.error(error.message || error);
            res.status(500).json({
                status: false,
                error: 'Failed to get response from Pollinations API'
            });
        }
    }
};
