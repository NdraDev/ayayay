const axios = require('axios');

module.exports = {
  name: 'ImageGeneratorAI',
  desc: 'Generate image from prompt',
  category: 'AI',
  params: ['prompt'],
  async run(req, res) {
    try {
      const { prompt } = req.query;

      if (!prompt) {
        return res.status(400).json({
          status: false,
          error: 'Parameter "prompt" wajib diisi.'
        });
      }

      const payload = {
        aspectRatio: "1:1",
        cfgScale: 5,
        clientProcessingTime: 5,
        embedExifMetadata: true,
        enhanceCreativity: 0.35,
        favoriteImageStyles: [],
        format: "webp",
        height: 1024,
        hideWatermark: false,
        imageToImageCfgScale: 15,
        imageToImageStrength: 33,
        isConstrained: true,
        isCustomSeed: false,
        isDefault: true,
        loraStrength: 75,
        matureFilter: true,
        messageId: "En4yej6",
        modelId: "hidream",
        modelName: "HiDream",
        modelType: "image",
        negativePrompt: "",
        parentMessageId: null,
        prompt,
        recentImageStyles: [],
        replication: 0.35,
        requestId: "qy9TTkg",
        seed: Math.floor(Math.random() * 99999999),
        simpleMode: false,
        steps: 20,
        stylePreset: "None",
        stylesTab: 0,
        type: "image",
        upscaleEnhance: true,
        upscaleScale: 1,
        userId: "user_anon_1234568910232",
        variants: 1,
        width: 1024
      };

      const headers = {
        "Accept": "*/*",
        "Content-Type": "application/json",
        "Origin": "https://venice.ai",
        "Referer": "https://venice.ai/",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:139.0) Gecko/20100101 Firefox/139.0",
        "X-Venice-Version": "interface@20250621.004210+ef25645"
      };

      const response = await axios.post('https://outerface.venice.ai/api/inference/image', payload, {
        headers,
        responseType: 'arraybuffer',
        validateStatus: () => true
      });

      if (response.status === 429) {
        return res.status(429).json({
          status: false,
          error: 'Terlalu banyak permintaan ke server VeniceAI. Silakan coba lagi nanti.'
        });
      }

      if (response.status !== 200) {
        return res.status(response.status).json({
          status: false,
          error: `Gagal memproses permintaan. Status: ${response.status}`
        });
      }

      res.setHeader('Content-Type', 'image/webp');
      res.setHeader('Content-Disposition', 'inline; filename="generated.webp"');
      res.status(200).send(response.data);
    } catch (err) {
      console.error('VeniceAI Error:', err.message || err);

      res.status(500).json({
        status: false,
        error: 'Gagal menghasilkan gambar. Periksa prompt atau coba lagi nanti.'
      });
    }
  }
};
