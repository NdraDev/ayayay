const axios = require('axios');
const UserAgent = require('user-agents'); // Random User-Agent

module.exports = {
    name: 'DeepImg',
    desc: 'Generate AI image using DeepImg with optional style and size',
    category: 'AI',
    params: ['prompt', 'style', 'size'],
    async run(req, res) {
        try {
            const { prompt, style = 'default', size = '1:1' } = req.query;

            const sizeList = {
                '1:1': '1024x1024',
                '3:2': '1080x720',
                '2:3': '720x1080'
            };
            const styleList = {
                'default': '-style Realism',
                'ghibli': '-style Ghibli Art',
                'cyberpunk': '-style Cyberpunk',
                'anime': '-style Anime',
                'portrait': '-style Portrait',
                'chibi': '-style Chibi',
                'pixel art': '-style Pixel Art',
                'oil painting': '-style Oil Painting',
                '3d': '-style 3D'
            };

            if (!prompt) {
                return res.status(400).json({ status: false, error: 'Prompt is required' });
            }
            if (!styleList[style]) {
                return res.status(400).json({ status: false, error: `Invalid style. Available styles: ${Object.keys(styleList).join(', ')}` });
            }
            if (!sizeList[size]) {
                return res.status(400).json({ status: false, error: `Invalid size. Available sizes: ${Object.keys(sizeList).join(', ')}` });
            }

            const device_id = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

            const { data } = await axios.post('https://api-preview.apirouter.ai/api/v1/deepimg/flux-1-dev', {
                device_id: device_id,
                prompt: `${prompt} ${styleList[style]}`,
                size: sizeList[size],
                n: '1',
                output_format: 'png'
            }, {
                headers: {
                    'content-type': 'application/json',
                    origin: 'https://deepimg.ai',
                    referer: 'https://deepimg.ai/',
                    'user-agent': new UserAgent().toString() // Random User-Agent here
                }
            });

            const imageUrl = data?.data?.images?.[0]?.url;
            if (!imageUrl) throw new Error('Image generation failed');

            res.status(200).json({
                status: true,
                image: imageUrl
            });

        } catch (error) {
            console.error(error.message || error);
            res.status(500).json({ status: false, error: 'No result found' });
        }
    }
};
