const axios = require('axios');
const cheerio = require('cheerio'); // Untuk parsing HTML, pastikan sudah `npm install cheerio`

module.exports = {
  name: 'AICreateImage',
  desc: 'Generate image from aicreate.com with only caption input',
  category: 'AI Image',
  params: ['caption'],
  async run(req, res) {
    try {
      const { caption } = req.query;
      if (!caption) {
        return res.status(400).json({ status: false, error: 'Parameter "caption" wajib diisi' });
      }

      // Siapkan payload form-urlencoded
      const formData = new URLSearchParams();
      formData.append('action', 'text_to_image_handle');
      formData.append('caption', caption);
      formData.append('model_version', 'flux');
      formData.append('size', '1024x1024');

      // Kirim request ke AICreate
      const { data } = await axios.post(
        'https://aicreate.com/wp-admin/admin-ajax.php',
        formData.toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
            'Referer': 'https://aicreate.com/text-to-image-generator/',
            'Origin': 'https://aicreate.com',
            'X-Requested-With': 'XMLHttpRequest',
            'User-Agent': 'Mozilla/5.0'
          }
        }
      );

      // Parse HTML untuk ambil URL gambar
      const $ = cheerio.load(data.html);
      const imageUrls = [];

      $('img').each((_, img) => {
        const url = $(img).attr('src');
        if (url) imageUrls.push(url);
      });

      if (imageUrls.length === 0) {
        return res.status(500).json({ status: false, error: 'Gambar tidak ditemukan' });
      }

      return res.json({
        status: true,
        images: imageUrls
      });
    } catch (err) {
      console.error('[AICreateImage Error]', err.message || err);
      res.status(500).json({ status: false, error: 'Gagal generate gambar dari AICreate' });
    }
  }
};
