const axios = require('axios');

module.exports = {
  name: 'ChatGLMAI',
  desc: 'Pertanyaan Diproses Oleh GLM-4-32B',
  category: 'AI',
  params: ['prompt'],
  async run(req, res) {
    try {
      const { prompt } = req.query;
      if (!prompt) {
        return res.status(400).json({ status: false, error: 'Parameter prompt wajib diisi' });
      }

      // Struktur body permintaan
      const requestBody = {
        chat_id: 'local',
        features: {
          auto_web_search: false,
          code_interpreter: false,
          image_generation: false,
          preview_mode: false,
          web_search: false
        },
        messages: [{ role: 'user', content: prompt }],
        model: 'main_chat',
        params: {
          temperature: 0.6,
          top_p: 0.95,
          top_k: 40,
          max_tokens: 4096
        },
        stream: true // NON-STREAM agar satu kali respon
      };

      const headers = {
        'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjkwM2RmOWIyLTNmMzItNDk5Ni1iOTdiLWQzNzE5ZGQ3Njg5MCIsImVtYWlsIjoiR3Vlc3QtMTc1MDUwOTY2OTMwM0BndWVzdC5jb20ifQ.K9mSDffw4aubUzkx-lZbKL2aiuwO9nbSDHdJQ7s3q90',
        'Content-Type': 'application/json',
        'Origin': 'https://chat.z.ai',
        'Referer': 'https://chat.z.ai/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:139.0) Gecko/20100101 Firefox/139.0',
        'Cookie': 'SERVERID=8ee9d2fcc586df0416b960024aa165a1|1750513451|1750509657; SERVERCORSID=8ee9d2fcc586df0416b960024aa165a1|1750513451|1750509657; _gcl_aw=GCL.1750509863.EAIaIQobChMIq6STzsSCjgMVV6NmAh0_GxVbEAAYAiAAEgKaHfD_BwE; _gcl_gs=2.1.k1$i1750509652$u177176823; _gcl_au=1.1.1986243574.1750509658; _ga_Z8QTHYBHP3=GS2.1.s1750509657$o1$g1$t1750513453$j59$l0$h0; _ga=GA1.1.904963196.1750509658; token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjkwM2RmOWIyLTNmMzItNDk5Ni1iOTdiLWQzNzE5ZGQ3Njg5MCIsImVtYWlsIjoiR3Vlc3QtMTc1MDUwOTY2OTMwM0BndWVzdC5jb20ifQ.K9mSDffw4aubUzkx-lZbKL2aiuwO9nbSDHdJQ7s3q90'
      };

      const response = await axios.post(
        'https://chat.z.ai/api/chat/completions',
        requestBody,
        {
          headers,
          responseType: 'text' // penting untuk parsing event-stream
        }
      );

      // Parsing isi data text/event-stream manual
      const lines = response.data.split('\n').filter(line => line.startsWith('data: '));
      let finalContent = '';

      for (const line of lines) {
        try {
          const json = JSON.parse(line.replace(/^data:\s*/, ''));
          const content = json?.data?.data?.content;
          if (content) finalContent = content;
        } catch (err) {
          console.warn('Gagal parsing baris:', line);
        }
      }

      res.status(200).json({
        status: true,
        model: 'GLM-4-32B',
        result: finalContent || 'Tidak ada balasan diterima'
      });

    } catch (error) {
      console.error('zChatAI Error:', error.response?.data || error.message);
      res.status(500).json({
        status: false,
        error: error.response?.data || 'Terjadi kesalahan saat menghubungi chat.z.ai'
      });
    }
  }
};
