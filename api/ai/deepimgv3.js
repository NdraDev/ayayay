const axios = require('axios');

const availableRatios = ['1:1', '16:9', '2:3', '3:2', '4:5', '5:4', '9:16', '21:9', '9:21'];

/**
 * Generate image from prompt using Writecream AI
 * @param {string} prompt - Image description prompt
 * @param {string} ratio - Aspect ratio
 * @returns {Promise<string>} Image link
 */
const writecreamimg = async (prompt, ratio = '1:1') => {
    if (!prompt) throw new Error('Prompt is required');
    if (!availableRatios.includes(ratio)) throw new Error(`List available ratio: ${availableRatios.join(', ')}`);

    const { data } = await axios.get('https://1yjs1yldj7.execute-api.us-east-1.amazonaws.com/default/ai_image', {
        headers: {
            accept: '/',
            'content-type': 'application/json',
            origin: 'https://www.writecream.com',
            referer: 'https://www.writecream.com/',
            'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36'
        },
        params: {
            prompt: prompt,
            aspect_ratio: ratio,
            link: 'writecream.com'
        }
    });

    return data.image_link;
};

// === API HANDLER ===
module.exports = {
    name: 'Writecream AI',
    desc: 'Generate image using Writecream AI with prompt and ratio',
    category: 'AI',
    params: ['prompt', 'ratio (optional)'],
    async run(req, res) {
        const { prompt, ratio = '1:1' } = req.query;
        if (!prompt) return res.status(400).json({ status: false, msg: 'Parameter "prompt" wajib diisi' });
        if (!availableRatios.includes(ratio)) {
            return res.status(400).json({ status: false, msg: `Rasio tidak valid. Rasio yang tersedia: ${availableRatios.join(', ')}` });
        }

        try {
            const result = await writecreamimg(prompt, ratio);
            res.status(200).json({ status: true, image: result });
        } catch (err) {
            res.status(500).json({ status: false, msg: err.message });
        }
    }
};
