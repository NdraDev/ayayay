const axios = require('axios');

module.exports = {
    name: 'WritecreamImage',
    desc: 'Generate AI images using Writecream API. Supported aspect ratios: 1:1, 16:9, 2:3, 3:2, 4:5, 5:4, 9:16, 21:9, 9:21',
    category: 'AI',
    params: ['prompt', 'ratio'],
    async run(req, res) {
        try {
            const { prompt, ratio = '1:1' } = req.query;
            const availableRatios = ['1:1', '16:9', '2:3', '3:2', '4:5', '5:4', '9:16', '21:9', '9:21'];

            if (!prompt) {
                return res.status(400).json({ status: false, error: 'Prompt is required' });
            }

            if (!availableRatios.includes(ratio)) {
                return res.status(400).json({
                    status: false,
                    error: `Invalid ratio. Available ratios: ${availableRatios.join(', ')}`
                });
            }

            const { data } = await axios.get('https://1yjs1yldj7.execute-api.us-east-1.amazonaws.com/default/ai_image', {
                headers: {
                    accept: '/',
                    'content-type': 'application/json',
                    origin: 'https://www.writecream.com',
                    referer: 'https://www.writecream.com/',
                    'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36'
                },
                params: {
                    prompt,
                    aspect_ratio: ratio,
                    link: 'writecream.com'
                }
            });

            res.status(200).json({
                status: true,
                image: data.image_link
            });
        } catch (error) {
            console.error(error.message);
            res.status(500).json({
                status: false,
                error: 'No result found'
            });
        }
    }
};
