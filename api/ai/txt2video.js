const axios = require('axios');

module.exports = {
    name: 'Txt2Video',
    desc: 'Generate video from text using soli.aritek.app API',
    category: 'AI',
    params: ['prompt'],
    async run(req, res) {
        try {
            const { prompt } = req.query;
            if (!prompt) {
                return res.status(400).json({ status: false, error: 'Prompt is required' });
            }

            // Step 1: Generate key from text prompt
            const { data: init } = await axios.post(
                'https://soli.aritek.app/txt2videov3',
                {
                    deviceID: Math.random().toString(16).substr(2, 8) + Math.random().toString(16).substr(2, 8),
                    prompt,
                    used: [],
                    versionCode: 51
                },
                {
                    headers: {
                        authorization: 'eyJzdWIiwsdeOiIyMzQyZmczNHJ0MzR0weMzQiLCJuYW1lIjorwiSm9objMdf0NTM0NT',
                        'content-type': 'application/json; charset=utf-8',
                        'accept-encoding': 'gzip',
                        'user-agent': 'okhttp/4.11.0'
                    }
                }
            );

            // Step 2: Retrieve video URL using key
            const { data } = await axios.post(
                'https://soli.aritek.app/video',
                { keys: [init.key] },
                {
                    headers: {
                        authorization: 'eyJzdWIiwsdeOiIyMzQyZmczNHJ0MzR0weMzQiLCJuYW1lIjorwiSm9objMdf0NTM0NT',
                        'content-type': 'application/json; charset=utf-8',
                        'accept-encoding': 'gzip',
                        'user-agent': 'okhttp/4.11.0'
                    }
                }
            );

            if (!data.datas?.[0]?.url) {
                return res.status(404).json({ status: false, error: 'Video not found' });
            }

            res.status(200).json({
                status: true,
                video: data.datas[0].url
            });
        } catch (error) {
            console.error(error.response?.data || error.message);
            res.status(500).json({ status: false, error: 'No result found' });
        }
    }
};
