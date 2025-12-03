const axios = require('axios');

module.exports = {
    name: 'PollAI',
    desc: 'Ask AI with optional image context using Pollinations GPT models',
    category: 'AI',
    params: ['question', 'imageUrl'],
    async run(req, res) {
        try {
            const {
                question,
                imageUrl
            } = req.query;

            const modelList = {
                'gpt-4.1': 'openai-large',
                'gpt-4.1-mini': 'openai',
                'gpt-4.1-nano': 'openai-fast'
            };

            const model = 'gpt-4.1'; // model default
            const systemMessage = 'kamu adalah ndra ai, jawab semua pertanyaan dengan ceria dan akurat serta menggunakan bahasa indonesia yang fasih dan gaul';

            if (!question) {
                return res.status(400).json({ status: false, error: 'Question is required' });
            }

            let imageBuffer = null;
            if (imageUrl) {
                const imgResp = await axios.get(imageUrl, { responseType: 'arraybuffer' });
                imageBuffer = Buffer.from(imgResp.data);
            }

            const messages = [
                { role: 'system', content: systemMessage },
                {
                    role: 'user',
                    content: [
                        { type: 'text', text: question },
                        ...(imageBuffer ? [{
                            type: 'image_url',
                            image_url: {
                                url: `data:image/jpeg;base64,${imageBuffer.toString('base64')}`
                            }
                        }] : [])
                    ]
                }
            ];

            const { data } = await axios.post(
                'https://text.pollinations.ai/openai',
                {
                    messages,
                    model: modelList[model],
                    temperature: 0.5,
                    presence_penalty: 0,
                    top_p: 1,
                    frequency_penalty: 0
                },
                {
                    headers: {
                        accept: '/',
                        authorization: 'Bearer dummy',
                        'content-type': 'application/json',
                        origin: 'https://sur.pollinations.ai',
                        referer: 'https://sur.pollinations.ai/',
                        'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36'
                    }
                }
            );

            res.status(200).json({
                status: true,
                result: data.choices?.[0]?.message?.content || 'Ga ada jawaban, bro!'
            });
        } catch (error) {
            console.error('[PollAI Error]', error.message || error);
            res.status(500).json({
                status: false,
                error: 'Gagal menjawab pertanyaan. Coba lagi atau cek URL gambarnya ya!'
            });
        }
    }
};
