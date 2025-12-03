const WebSocket = require('ws');
const axios = require('axios');

/**
 * Convert image buffer to HTML+Tailwind code using WebSocket.
 * @param {Buffer} imageBuffer 
 * @returns {Promise<string>}
 */
async function ss2code(imageBuffer) {
	return new Promise((resolve, reject) => {
		const ws = new WebSocket('wss://screenshot-code.onrender.com/generate-code');
		let finalCode = '';

		ws.on('open', () => {
			console.log('Connected to WebSocket');
			ws.send(JSON.stringify({
				generationType: 'create',
				image: `data:image/jpeg;base64,${imageBuffer.toString('base64')}`,
				inputMode: 'image',
				openAiApiKey: null,
				openAiBaseURL: null,
				anthropicApiKey: null,
				screenshotOneApiKey: null,
				isImageGenerationEnabled: true,
				editorTheme: 'cobalt',
				generatedCodeConfig: 'html_tailwind',
				codeGenerationModel: 'gpt-4o-2024-05-13',
				isTermOfServiceAccepted: false
			}));
		});

		ws.on('message', (message) => {
			const response = JSON.parse(message.toString());
			if (response.type === 'setCode') {
				finalCode = response.value;
			}
		});

		ws.on('close', () => {
			console.log('WebSocket connection closed');
			resolve(finalCode.trim());
		});

		ws.on('error', (error) => {
			console.error(error.message);
			reject(new Error('WebSocket error'));
		});
	});
}

// === API HANDLER ===
module.exports = {
	name: 'ScreenshotToCode',
	desc: 'Generate HTML + Tailwind code from image URL using ScreenshotCode',
	category: 'AI',
	params: ['url'],
	async run(req, res) {
		const { url } = req.query;
		if (!url) return res.status(400).json({ status: false, msg: 'Parameter "url" wajib diisi' });

		try {
			const response = await axios.get(url, { responseType: 'arraybuffer' });
			const code = await ss2code(Buffer.from(response.data));
			res.status(200).json({ status: true, code });
		} catch (err) {
			res.status(500).json({ status: false, msg: err.message });
		}
	}
};
