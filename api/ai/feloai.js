const axios = require('axios');
const mqtt = require('mqtt');

class RandomGenerator {
  static generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  static generateRandomString(length) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  }
}

class FeloAI {
  constructor(config = {}) {
    this.config = {
      apiBaseUrl: 'https://api.felo.ai',
      agentLang: config.agentLang || 'id',
      mode: config.mode || 'concise',
      timeout: config.timeout || 60000
    };
    this.mqttClient = null;
    this.isConnected = false;
    this.connectionInfo = null;
  }

  _generateHeaders() {
    const client_id = RandomGenerator.generateUUID();
    const visitor_id = RandomGenerator.generateUUID();
    return {
      "accept": "*/*",
      "accept-language": "id,id-ID;q=0.9,en-US;q=0.8,en;q=0.7",
      "cache-control": "no-cache",
      "pragma": "no-cache",
      "sec-ch-ua": "\"Not_A Brand\";v=\"99\", \"Google Chrome\";v=\"109\", \"Chromium\";v=\"109\"",
      "sec-ch-ua-mobile": "?0",
      "sec-ch-ua-platform": "\"Windows\"",
      "sec-fetch-dest": "empty",
      "sec-fetch-mode": "cors",
      "sec-fetch-site": "same-site",
      "cookie": `visitor_id=${visitor_id}`,
      "Referer": "https://felo.ai/",
      "Referrer-Policy": "strict-origin-when-cross-origin"
    };
  }

  async _connect(connectionParams) {
    return new Promise((resolve, reject) => {
      try {
        if (!connectionParams.ws_url || !connectionParams.client_id || 
            !connectionParams.username || !connectionParams.password) {
          throw new Error('Missing MQTT connection parameters');
        }

        this.mqttClient = mqtt.connect(connectionParams.ws_url, {
          keepalive: 0,
          connectTimeout: 30000,
          clean: false,
          clientId: connectionParams.client_id,
          username: connectionParams.username,
          password: connectionParams.password,
          protocolVersion: 5
        });

        this.connectionInfo = connectionParams;

        this.mqttClient.on("connect", () => {
          this.isConnected = true;
          this.mqttClient.subscribe(connectionParams.sub_topic);
          resolve();
        });

        this.mqttClient.on("disconnect", () => this.isConnected = false);
        this.mqttClient.on("offline", () => this.isConnected = false);
        this.mqttClient.on("error", reject);

      } catch (err) {
        reject(err);
      }
    });
  }

  publish(message) {
    if (this.mqttClient && this.connectionInfo) {
      this.mqttClient.publish(this.connectionInfo.pub_topic, message);
    } else {
      throw new Error("MQTT client not connected");
    }
  }

  async ask(query) {
    return new Promise(async (resolve, reject) => {
      let timeoutId;
      try {
        const headers = this._generateHeaders();
        const url_init = `${this.config.apiBaseUrl}/search/user/connection?client_id=${headers.cookie.split('=')[1]}`;
        const init = await axios.get(url_init, { headers }).then(r => r.data);

        await this._connect(init);

        timeoutId = setTimeout(() => {
          this.disconnect();
          reject(new Error("Timeout"));
        }, this.config.timeout);

        this.publish(JSON.stringify({
          event_name: "ask_question",
          data: {
            process_id: RandomGenerator.generateRandomString(21),
            query: query,
            search_uuid: RandomGenerator.generateRandomString(21),
            lang: "",
            agent_lang: this.config.agentLang,
            search_options: { langcode: this.config.agentLang },
            search_video: true,
            query_from: "default",
            category: "google",
            auto_routing: true,
            mode: this.config.mode,
            device_id: "a0d7b8929d310544f4fcfd1953c7f154",
            documents: [],
            document_action: ""
          }
        }));

        const respon = {};
        const messageHandler = async (topic, message) => {
          const json_res = JSON.parse(message.toString());

          if (json_res.status === "process") {
            const lanjut = json_res.data;
            if (lanjut.type === "qr_info") respon.title = lanjut.data.rewriters;
            if (lanjut.type === "final_contexts") respon.source = lanjut.data.sources;
            if (lanjut.type === "answer") respon.text = lanjut.data.text;
            if (lanjut.type === "related_questions") respon.relate = lanjut.data.questions.map(x => x.question);
          }

          if (json_res.status === "complete") {
            clearTimeout(timeoutId);
            this.mqttClient.removeListener("message", messageHandler);
            await this.disconnect();
            resolve(respon);
          }
        };

        this.mqttClient.on("message", messageHandler);
      } catch (err) {
        if (timeoutId) clearTimeout(timeoutId);
        await this.disconnect();
        reject(err);
      }
    });
  }

  async disconnect() {
    return new Promise((resolve) => {
      if (this.mqttClient) {
        this.mqttClient.end(true, () => {
          this.isConnected = false;
          this.mqttClient = null;
          this.connectionInfo = null;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}

// === API Handler ===
module.exports = {
  name: 'FeloAI',
  desc: 'Ask Felo AI via MQTT channel',
  category: 'AI',
  params: ['ask'],
  async run(req, res) {
    const { ask } = req.query;
    if (!ask) {
      return res.status(400).json({ status: false, error: 'Parameter "ask" is required' });
    }

    try {
      const client = new FeloAI({ agentLang: 'id', mode: 'concise', timeout: 60000 });
      const response = await client.ask(ask);
      res.status(200).json({ status: true, result: response });
    } catch (error) {
      res.status(500).json({ status: false, error: error.message });
    }
  }
};
