const axios = require('axios');
const ua = require('user-agents');

module.exports = {
    name: 'AI Image Analyzer',
    desc: 'Analyze image via DocsBot.ai (OCR, Prompt, Description, Caption)',
    category: 'AI',
    params: ['url', 'type', 'vibe'],
    async run(req, res) {
        try {
            const { url, type = 'ocr', vibe = 'fun' } = req.query;

            const vibeList = ['fun', 'joke', 'funny', 'happy', 'serious', 'sad', 'angry', 'ecstatic', 'curious', 'informative', 'cute', 'cool', 'controversial'];
            const typeList = ['ocr', 'toprompt', 'todesc', 'tocaption'];

            if (!url) return res.status(400).json({ status: false, error: 'Image URL is required' });
            if (!typeList.includes(type)) return res.status(400).json({ status: false, error: `Invalid type. Available: ${typeList.join(', ')}` });
            if (type === 'tocaption' && !vibeList.includes(vibe)) {
                return res.status(400).json({ status: false, error: `Invalid vibe. Available: ${vibeList.join(', ')}` });
            }

            // Ambil image buffer dari URL
            const imageResp = await axios.get(url, { responseType: 'arraybuffer' });
            const buffer = Buffer.from(imageResp.data);

            // Kirim ke DocsBot API
            const { data } = await axios.post('https://docsbot.ai/api/tools/image-prompter', {
                image: buffer.toString('base64'),
                type: type === 'toprompt' ? 'prompt' : type === 'todesc' ? 'description' : type === 'ocr' ? 'text' : 'caption',
                ...(type === 'tocaption' && { vibe })
            }, {
                headers: {
                    'content-type': 'application/json',
                    'user-agent': new ua().toString()
                }
            });

            res.status(200).json({
                status: true,
                result: data
            });

        } catch (err) {
            console.error(err.message || err);
            res.status(500).json({ status: false, error: 'No result found or invalid image URL' });
        }
    }
};
