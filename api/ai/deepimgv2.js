const axios = require('axios');
const crypto = require('crypto');

/**
 * Generate a valid 32-digit hex device ID
 * @returns {string} - Valid device_id (e.g. 1c144d10f0cd7d0cb99371cc0e2ed50d)
 */
const generateDeviceId = () => {
    return crypto.randomBytes(16).toString('hex');
};

/**
 * Menghasilkan gambar dari prompt menggunakan API DeepImg.
 * @param {string} prompt - Deskripsi gambar yang ingin dihasilkan.
 * @returns {Promise<{status: boolean, image?: string, msg?: string}>}
 */
const deepimg = async (prompt) => {
    const device_id = generateDeviceId();

    const data = JSON.stringify({
        device_id: device_id,
        prompt: prompt,
        size: "1024x1024"
    });

    const config = {
        method: 'POST',
        url: 'https://api-preview.chatgot.io/api/v1/deepimg/flux-1-dev',
        headers: {
            'User-Agent': 'Mozilla/5.0 (Android 10; Mobile; rv:131.0) Gecko/131.0 Firefox/131.0',
            'Content-Type': 'application/json',
            'referer': 'https://deepimg.ai/',
            'origin': 'https://deepimg.ai'
        },
        data: data
    };

    try {
        const response = await axios.request(config);
        const image = response.data.data.images[0].url;
        return { status: true, image: image };
    } catch (error) {
        console.error("Error Deepimg:", error);
        return { status: false, msg: `Eror nih, coba cek pesan eror nya: ${error.message}` };
    }
};

// === API HANDLER ===
module.exports = {
    name: 'Deepimg Generator',
    desc: 'Generate image from prompt using Deepimg AI',
    category: 'AI',
    params: ['prompt'],
    async run(req, res) {
        const { prompt } = req.query;
        if (!prompt) return res.status(400).json({ status: false, msg: 'Parameter "prompt" wajib diisi' });

        const result = await deepimg(prompt);
        res.status(result.status ? 200 : 500).json(result);
    }
};
