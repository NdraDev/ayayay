const axios = require('axios');

class Request {
  constructor({ base, apiKey }) {
    this.base = base;
    this.headers = {
      'accept': '*/*',
      'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
      'origin': 'https://tenor.com',
      'referer': 'https://tenor.com/',
      'user-agent': 'Mozilla/5.0 (Linux; Android 14; NX769J Build/UKQ1.230917.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0.6723.107 Mobile Safari/537.36',
      'x-client-data': 'CJDjygE='
    };
    this.params_default = {
      appversion: 'browser-r20250407-1',
      prettyPrint: false,
      key: apiKey,
      client_key: 'tenor_web',
      locale: 'id',
      component: 'web_mobile'
    };
  }

  async request(path, params = {}) {
    try {
      const res = await axios.get(this.base + path, {
        headers: this.headers,
        params: { ...this.params_default, ...params }
      });
      return { status: true, data: res.data };
    } catch (e) {
      return { status: false, msg: e.message };
    }
  }
}

class Tenor extends Request {
  constructor() {
    super({
      base: 'https://tenor.googleapis.com/v2',
      apiKey: 'AIzaSyC-P6_qz3FzCoXGLk6tgitZo4jEJ5mLzD8'
    });
    this.fields = [
      'id', 'media_formats', 'title', 'itemurl', 'tags'
    ].map(f => `results.${f}`);
    this.mediaFilter = 'gif,tinygif,webp,mp4';
    this.postResultFields = ['next', ...this.fields].join(',');
    this.anon_id = '';
  }

  async getAnonId() {
    const res = await this.request('/anonid');
    if (res.status && res.data?.anon_id) {
      this.anon_id = res.data.anon_id;
      return { status: true };
    }
    return { status: false };
  }

  async search(query) {
    if (!this.anon_id) {
      const anon = await this.getAnonId();
      if (!anon.status) return { status: false, msg: 'Anon ID not found' };
    }

    const res = await this.request('/search', {
      anon_id: this.anon_id,
      q: query,
      limit: 10,
      media_filter: this.mediaFilter,
      fields: this.postResultFields,
      contentfilter: 'low'
    });

    if (!res.data?.results?.length) {
      return { status: false, msg: 'No results found' };
    }

    return { status: true, data: res.data.results };
  }
}

// === API HANDLER ===
module.exports = {
  name: 'TenorSearch',
  desc: 'Search GIFs from Tenor API using only query',
  category: 'Search Engine',
  params: ['query'],
  async run(req, res) {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        status: false,
        error: 'Parameter "query" is required'
      });
    }

    try {
      const tenor = new Tenor();
      const result = await tenor.search(query);

      if (!result.status) {
        return res.status(404).json({ status: false, error: result.msg });
      }

      res.status(200).json({
        status: true,
        results: result.data
      });
    } catch (e) {
      res.status(500).json({ status: false, error: e.message });
    }
  }
};
