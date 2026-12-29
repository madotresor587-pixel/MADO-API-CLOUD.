import { Router } from 'express';
import { randomInt, randomUUID, createHash } from 'node:crypto';
import { quotes } from '../modules/data/quotes.js';
import { questions } from '../modules/quiz/questions.js';
import {
  encodeBase64,
  decodeBase64
} from '../modules/tools/base64.js';

const router = Router();

router.get('/quotes', (req, res) => {
  const quote = quotes[randomInt(quotes.length)];
  res.json({ success: true, creator: 'MADO', data: quote });
});

router.get('/quotes/all', (req, res) => {
  res.json({ success: true, count: quotes.length, data: quotes });
});

router.get('/quiz', (req, res) => {
  const question = questions[randomInt(questions.length)];
  res.json({
    success: true,
    data: {
      id: question.id,
      question: question.question,
      options: question.options,
      category: question.category
    }
  });
});

router.get('/quiz/:id', (req, res) => {
  const question = questions.find(item => item.id === Number(req.params.id));
  if (!question) {
    return res.status(404).json({ success: false, error: 'QUESTION_NOT_FOUND' });
  }
  res.json({
    success: true,
    data: {
      id: question.id,
      question: question.question,
      options: question.options,
      category: question.category
    }
  });
});

router.post('/quiz/check', (req, res) => {
  const { id, answer } = req.body || {};
  const question = questions.find(item => item.id === Number(id));
  if (!question || !Number.isInteger(answer) || answer < 0 || answer > 3) {
    return res.status(400).json({ success: false, error: 'INVALID_QUESTION_OR_ANSWER' });
  }
  res.json({
    success: true,
    correct: answer === question.answer,
    explanation: answer === question.answer
      ? 'Bonne réponse !'
      : 'Ce n’est pas la bonne réponse.'
  });
});

router.post('/tools/base64/encode', (req, res) => {
  const { text } = req.body || {};
  if (typeof text !== 'string' || text.length > 10000) {
    return res.status(400).json({ success: false, error: 'INVALID_TEXT' });
  }
  res.json({ success: true, result: encodeBase64(text) });
});

router.post('/tools/base64/decode', (req, res) => {
  const { text } = req.body || {};
  if (typeof text !== 'string' || text.length > 15000) {
    return res.status(400).json({ success: false, error: 'INVALID_TEXT' });
  }
  try {
    const normalized = text.replace(/\s/g, '');
    if (!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(normalized)) {
      throw new Error('Invalid Base64');
    }
    res.json({ success: true, result: decodeBase64(normalized) });
  } catch {
    res.status(400).json({ success: false, error: 'INVALID_BASE64' });
  }
});

router.post('/tools/hash', (req, res) => {
  const { text } = req.body || {};
  if (typeof text !== 'string' || text.length > 10000) {
    return res.status(400).json({ success: false, error: 'INVALID_TEXT' });
  }
  res.json({
    success: true,
    algorithm: 'sha256',
    result: createHash('sha256').update(text, 'utf8').digest('hex')
  });
});

router.get('/tools/uuid', (req, res) => {
  res.json({ success: true, version: 4, result: randomUUID() });
});

router.post('/tools/url/encode', (req, res) => {
  const { text } = req.body || {};
  if (typeof text !== 'string' || text.length > 10000) {
    return res.status(400).json({ success: false, error: 'INVALID_TEXT' });
  }
  res.json({ success: true, result: encodeURIComponent(text) });
});

router.post('/tools/url/decode', (req, res) => {
  const { text } = req.body || {};
  if (typeof text !== 'string' || text.length > 10000) {
    return res.status(400).json({ success: false, error: 'INVALID_TEXT' });
  }
  try {
    res.json({ success: true, result: decodeURIComponent(text) });
  } catch {
    res.status(400).json({ success: false, error: 'INVALID_URL_ENCODING' });
  }
});

router.post('/tools/json/format', (req, res) => {
  const { text } = req.body || {};
  if (typeof text !== 'string' || text.length > 100000) {
    return res.status(400).json({ success: false, error: 'INVALID_TEXT' });
  }
  try {
    const parsed = JSON.parse(text);
    res.json({ success: true, result: JSON.stringify(parsed, null, 2) });
  } catch {
    res.status(400).json({ success: false, error: 'INVALID_JSON' });
  }
});

router.get('/catalog', (req, res) => {
  res.json({
    success: true,
    creator: 'MADO',
    platform: 'MADO API CLOUD',
    categories: ['ai', 'images', 'tools', 'countries', 'quiz', 'security', 'data', 'automation', 'storage'],
    activeModules: ['quotes', 'quiz', 'base64', 'sha256', 'uuid', 'url-encode', 'url-decode', 'json-format', 'ai-chat', 'movies-search', 'movie-details']
  });
});


// IA — nécessite GEMINI_API_KEY côté serveur.
router.post('/ai/chat', async (req, res) => {
  const { prompt } = req.body || {};
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 8000) {
    return res.status(400).json({ success: false, error: 'INVALID_PROMPT' });
  }
  if (!process.env.GEMINI_API_KEY) {
    return res.status(503).json({ success: false, error: 'AI_PROVIDER_NOT_CONFIGURED', message: 'Le service IA sera disponible après configuration du fournisseur.' });
  }
  try {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt.trim() }] }] }),
      signal: AbortSignal.timeout(30000)
    });
    const data = await response.json();
    if (!response.ok) {
      return res.status(502).json({ success: false, error: 'AI_PROVIDER_ERROR', providerStatus: response.status });
    }
    const answer = data.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
    if (!answer) return res.status(502).json({ success: false, error: 'EMPTY_AI_RESPONSE' });
    res.json({ success: true, model, answer });
  } catch {
    res.status(502).json({ success: false, error: 'AI_SERVICE_UNAVAILABLE' });
  }
});

// Catalogue de films : métadonnées uniquement, résultats localisés en français.
router.get('/movies/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!q || q.length > 120) return res.status(400).json({ success: false, error: 'INVALID_QUERY' });
  if (!process.env.TMDB_API_KEY) {
    return res.status(503).json({ success: false, error: 'MOVIE_PROVIDER_NOT_CONFIGURED', message: 'Le catalogue de films sera disponible après configuration de TMDB.' });
  }
  try {
    const url = new URL('https://api.themoviedb.org/3/search/movie');
    url.search = new URLSearchParams({ query: q, language: 'fr-FR', include_adult: 'false', page: '1' });
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) return res.status(502).json({ success: false, error: 'MOVIE_PROVIDER_ERROR' });
    const data = await response.json();
    const results = (data.results || []).map(movie => ({
      id: movie.id,
      title: movie.title,
      originalTitle: movie.original_title,
      overview: movie.overview,
      releaseDate: movie.release_date,
      language: movie.original_language,
      posterPath: movie.poster_path,
      voteAverage: movie.vote_average,
      frenchMetadata: true,
      frenchAudioVerified: false
    }));
    res.json({ success: true, language: 'fr-FR', count: results.length, results, note: 'Les métadonnées sont en français ; la disponibilité d’une piste audio VF doit être vérifiée séparément.' });
  } catch {
    res.status(502).json({ success: false, error: 'MOVIE_SERVICE_UNAVAILABLE' });
  }
});

router.get('/movies/:id', async (req, res) => {
  if (!/^\\d+$/.test(req.params.id)) return res.status(400).json({ success: false, error: 'INVALID_MOVIE_ID' });
  if (!process.env.TMDB_API_KEY) return res.status(503).json({ success: false, error: 'MOVIE_PROVIDER_NOT_CONFIGURED' });
  try {
    const response = await fetch(`https://api.themoviedb.org/3/movie/${req.params.id}?language=fr-FR`, {
      headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(15000)
    });
    if (response.status === 404) return res.status(404).json({ success: false, error: 'MOVIE_NOT_FOUND' });
    if (!response.ok) return res.status(502).json({ success: false, error: 'MOVIE_PROVIDER_ERROR' });
    const movie = await response.json();
    res.json({ success: true, language: 'fr-FR', data: {
      id: movie.id, title: movie.title, originalTitle: movie.original_title,
      overview: movie.overview, releaseDate: movie.release_date,
      runtime: movie.runtime, genres: movie.genres?.map(g => g.name) || [],
      posterPath: movie.poster_path, voteAverage: movie.vote_average,
      frenchAudioVerified: false
    }});
  } catch {
    res.status(502).json({ success: false, error: 'MOVIE_SERVICE_UNAVAILABLE' });
  }
});

export default router;
