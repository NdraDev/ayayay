const axios = require('axios');

module.exports = {
    name: 'Typli AI',
    desc: 'AI text generator using Typli.ai completion endpoint',
    category: 'AI',
    params: ['prompt'],
    async run(req, res) {
        try {
            const { prompt } = req.query;

            if (!prompt) {
                return res.status(400).json({
                    status: false,
                    error: 'Prompt is required'
                });
            }

            const { data } = await axios.post(
                'https://typli.ai/api/generators/completion',
                { prompt, temperature: 1.2 },
                {
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    responseType: 'text'
                }
            );

            const lines = data.split('\n');
            const texts = lines
                .filter(line => line.startsWith('0:'))
                .map(line => {
                    const match = line.match(/0:"(.*)"/);
                    return match ? match[1] : '';
                });

            const result = texts.join('').trim();

            if (!result) {
                return res.status(500).json({
                    status: false,
                    error: 'No valid output from Typli.ai'
                });
            }

            res.status(200).json({
                status: true,
                result
            });
        } catch (err) {
            console.error(err.response?.data || err.message);
            res.status(500).json({
                status: false,
                error: 'Failed to process Typli.ai response'
            });
        }
    }
};
