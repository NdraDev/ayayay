const axios = require('axios');

const types = {
    genre: {
        pop: 'Pop', rock: 'Rock', folk: 'Folk', rap: 'Rap',
        rnb: 'R&B', jazz: 'Jazz', classical: 'Classical',
        electronic: 'Electronic', country: 'Country', blues: 'Blues'
    },
    mood: {
        happy: 'Happy', sad: 'Sad', romantic: 'Romantic', energetic: 'Energetic',
        peaceful: 'Peaceful', melancholic: 'Melancholic', angry: 'Angry',
        hopeful: 'Hopeful', nostalgic: 'Nostalgic', uplifting: 'Uplifting'
    },
    structure: {
        verse_chorus: 'Verse + Chorus',
        verse_chorus_bridge: 'Verse + Chorus + Bridge',
        verse_prechorus_chorus: 'Verse + Pre-Chorus + Chorus',
        verse_chorus_bridge_chorus: 'Verse + Chorus + Bridge + Chorus',
        verse_only: 'Verse Only',
        chorus_only: 'Chorus Only'
    },
    language: {
        en: 'English',
        id: 'Indonesian'
    }
};

module.exports = {
    name: 'LyricsGenerator',
    desc: 'Generate song lyrics based on topic, genre, mood, structure, and language',
    category: 'AI',
    params: ['topic', 'genre', 'mood', 'structure', 'lang'],
    async run(req, res) {
        try {
            const {
                topic,
                genre: genreKey = 'pop',
                mood: moodKey = 'sad',
                structure: structureKey = 'verse_chorus',
                lang: langKey = 'en'
            } = req.query;

            if (!topic) {
                return res.status(400).json({
                    status: false,
                    error: 'Parameter topic wajib diisi'
                });
            }

            // Normalisasi dan validasi input
            const genre = Object.keys(types.genre).includes(genreKey.toLowerCase()) ? genreKey.toLowerCase() : 'pop';
            const mood = Object.keys(types.mood).includes(moodKey.toLowerCase()) ? moodKey.toLowerCase() : 'sad';
            const structure = Object.keys(types.structure).includes(structureKey.toLowerCase()) ? structureKey.toLowerCase() : 'verse_chorus';
            const language = Object.keys(types.language).includes(langKey.toLowerCase()) ? langKey.toLowerCase() : 'en';

            const payload = {
                topic,
                style: genre,
                mood,
                structure: structure.replace(/_/g, '-'),
                language
            };

            const headers = {
                'Content-Type': 'application/json',
                'Origin': 'https://lyricsintosong.ai',
                'Referer': 'https://lyricsintosong.ai/lyrics-generator',
                'User-Agent': 'Mozilla/5.0'
            };

            const { data } = await axios.post(
                'https://lyricsintosong.ai/api/generate-lyrics',
                payload,
                { headers }
            );

            const { title = 'Untitled', lyrics } = data?.data || {};

            if (!lyrics) {
                return res.status(500).json({
                    status: false,
                    error: 'Lirik tidak ditemukan dalam respons'
                });
            }

            res.status(200).json({
                status: true,
                data: {
                    title,
                    topic,
                    genre: types.genre[genre],
                    mood: types.mood[mood],
                    structure: types.structure[structure],
                    language: `${language} (${types.language[language]})`,
                    lyrics
                }
            });

        } catch (error) {
            console.error('[LyricsGenerator Error]', error?.message || error);

            const errorMessage =
                error.response?.data?.message
                    ? `API Error: ${error.response.status} - ${error.response.data.message}`
                    : error.request
                        ? 'Tidak ada respons dari server lyricsintosong.ai'
                        : (error.message || 'Terjadi kesalahan saat generate lirik');

            res.status(500).json({
                status: false,
                error: errorMessage
            });
        }
    }
};
