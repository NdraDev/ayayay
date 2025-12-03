const axios = require('axios');
const FormData = require('form-data');

module.exports = {
  name: 'UpscaleAI',
  desc: 'Upscale image using imglarger.com API',
  category: 'Image Tools',
  params: ['imageUrl', 'scale'],
  async run(req, res) {
    try {
      const { imageUrl, scale = 2 } = req.query;

      if (!imageUrl) {
        return res.status(400).json({ status: false, error: 'Parameter imageUrl wajib diisi' });
      }

      if (![2, 4].includes(Number(scale))) {
        return res.status(400).json({ status: false, error: 'Skala hanya boleh 2 atau 4' });
      }

      // Fetch image buffer
      const imgResp = await axios.get(imageUrl, { responseType: 'arraybuffer' });
      const imageBuffer = Buffer.from(imgResp.data);

      // Prepare form data
      const formData = new FormData();
      formData.append('myfile', imageBuffer, { filename: 'image.jpg', contentType: 'image/jpeg' });
      formData.append('scaleRadio', String(scale));

      const headers = {
        ...formData.getHeaders(),
        'Accept': 'application/json, text/plain, */*',
        'Accept-Encoding': 'gzip, deflate, br',
        'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        'Connection': 'keep-alive',
        'Host': 'get1.imglarger.com',
        'Origin': 'https://imgupscaler.com',
        'Referer': 'https://imgupscaler.com/',
        'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Mobile Safari/537.36'
      };

      // Upload image
      const uploadRes = await axios.post('https://get1.imglarger.com/api/UpscalerNew/UploadNew', formData, { headers });

      const data = uploadRes.data;
      const payload = {
        code: data.data.code,
        scaleRadio: String(scale)
      };

      // Wait for processing
      const waitHeaders = {
        'Accept': 'application/json, text/plain, */*',
        'Content-Type': 'application/json',
        'Host': 'get1.imglarger.com',
        'Origin': 'https://imgupscaler.com',
        'Referer': 'https://imgupscaler.com/',
        'User-Agent': headers['User-Agent']
      };

      let result = null;
      for (let attempt = 0; attempt < 20; attempt++) {
        const statusRes = await axios.post('https://get1.imglarger.com/api/UpscalerNew/CheckStatusNew', payload, { headers: waitHeaders });
        if (statusRes.data?.data?.status === 'success') {
          result = statusRes.data;
          break;
        }
        await new Promise(r => setTimeout(r, 3000));
      }

      if (!result) {
        return res.status(408).json({ status: false, error: 'Gagal mendapatkan hasil dalam batas waktu' });
      }

      res.status(200).json({
        status: true,
        result: {
          upscale_url: result.data.image,
          original_url: imageUrl,
          scale: Number(scale)
        }
      });

    } catch (err) {
      console.error('Upscale Error:', err.message || err);
      res.status(500).json({ status: false, error: 'Upscaling gagal atau URL gambar tidak valid' });
    }
  }
};
