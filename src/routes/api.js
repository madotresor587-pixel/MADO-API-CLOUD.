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
    categories: ['ai', 'movies', 'music', 'weather', 'countries', 'currency', 'time', 'qr-code', 'email', 'e-commerce', 'security', 'developer-tools', 'text', 'conversion', 'quiz'],
    activeModules: ['quotes', 'quiz', 'base64', 'sha256', 'uuid', 'url-encode', 'url-decode', 'json-format', 'json-validate', 'slug', 'unit-convert', 'qr-code', 'countries', 'weather', 'currency-convert', 'timezone', 'email-check', 'discount-calculator', 'tax-calculator', 'password-generator', 'jwt-decode', 'ai-chat', 'ai-translate', 'ai-summarize', 'movies-search', 'movie-details', 'music-search']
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


// =====================
// MADO API CLOUD — MODULES ADDITIONNELS
// =====================

// QR Code : retourne une URL d'image générée par un service public.
router.get('/tools/qr', (req, res) => {
  const text = typeof req.query.text === 'string' ? req.query.text.trim() : '';
  const size = Number(req.query.size || 300);
  if (!text || text.length > 2000 || !Number.isInteger(size) || size < 100 || size > 1000) {
    return res.status(400).json({ success: false, error: 'INVALID_QR_INPUT', message: 'text requis (2000 caractères max), size entre 100 et 1000.' });
  }
  const imageUrl = new URL('https://api.qrserver.com/v1/create-qr-code/');
  imageUrl.search = new URLSearchParams({ size: size + 'x' + size, data: text, format: 'png' });
  res.json({ success: true, format: 'png', size, imageUrl: imageUrl.toString() });
});

// Pays : recherche localisée avec l'API REST Countries.
router.get('/countries', async (req, res) => {
  const name = typeof req.query.name === 'string' ? req.query.name.trim() : '';
  const url = name
    ? 'https://restcountries.com/v3.1/name/' + encodeURIComponent(name) + '?fields=name,capital,cca2,cca3,region,subregion,population,area,flags,currencies,languages,idd,timezones'
    : 'https://restcountries.com/v3.1/all?fields=name,capital,cca2,cca3,region,population,flags';
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (response.status === 404) return res.status(404).json({ success: false, error: 'COUNTRY_NOT_FOUND' });
    if (!response.ok) return res.status(502).json({ success: false, error: 'COUNTRY_PROVIDER_ERROR' });
    const rows = await response.json();
    const results = rows.slice(0, name ? 10 : 250).map(c => ({
      name: c.name?.common, officialName: c.name?.official, code: c.cca2,
      capital: c.capital || [], region: c.region, subregion: c.subregion,
      population: c.population, areaKm2: c.area, flag: c.flags?.png,
      currencies: c.currencies || {}, languages: c.languages || {},
      callingCode: (c.idd?.root || '') + (c.idd?.suffixes?.[0] || ''),
      timezones: c.timezones || []
    }));
    res.json({ success: true, count: results.length, results });
  } catch {
    res.status(502).json({ success: false, error: 'COUNTRY_SERVICE_UNAVAILABLE' });
  }
});

// Météo : géocodage puis prévisions Open-Meteo, sans clé API.
router.get('/weather', async (req, res) => {
  const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
  if (!city || city.length > 100) return res.status(400).json({ success: false, error: 'INVALID_CITY' });
  try {
    const geoUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
    geoUrl.search = new URLSearchParams({ name: city, count: '1', language: 'fr', format: 'json' });
    const geoResponse = await fetch(geoUrl, { signal: AbortSignal.timeout(12000) });
    if (!geoResponse.ok) throw new Error('geocoding');
    const geo = await geoResponse.json();
    const place = geo.results?.[0];
    if (!place) return res.status(404).json({ success: false, error: 'CITY_NOT_FOUND' });
    const forecastUrl = new URL('https://api.open-meteo.com/v1/forecast');
    forecastUrl.search = new URLSearchParams({
      latitude: String(place.latitude), longitude: String(place.longitude),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
      daily: 'temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      forecast_days: '3', timezone: 'auto'
    });
    const weatherResponse = await fetch(forecastUrl, { signal: AbortSignal.timeout(12000) });
    if (!weatherResponse.ok) throw new Error('forecast');
    const weather = await weatherResponse.json();
    res.json({ success: true, location: { name: place.name, country: place.country, latitude: place.latitude, longitude: place.longitude, timezone: weather.timezone }, current: weather.current, daily: weather.daily, units: { temperature: weather.current_units?.temperature_2m, wind: weather.current_units?.wind_speed_10m } });
  } catch {
    res.status(502).json({ success: false, error: 'WEATHER_SERVICE_UNAVAILABLE' });
  }
});

// Conversion de devises via les taux de référence Frankfurter.
router.get('/currency/convert', async (req, res) => {
  const from = typeof req.query.from === 'string' ? req.query.from.toUpperCase() : '';
  const to = typeof req.query.to === 'string' ? req.query.to.toUpperCase() : '';
  const amount = Number(req.query.amount);
  if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to) || !Number.isFinite(amount) || amount < 0 || amount > 1e12) {
    return res.status(400).json({ success: false, error: 'INVALID_CONVERSION', message: 'Utilisez from, to et amount (codes ISO 4217).' });
  }
  if (from === to) return res.json({ success: true, from, to, amount, rate: 1, result: amount });
  try {
    const url = new URL('https://api.frankfurter.app/latest');
    url.search = new URLSearchParams({ from, to });
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) return res.status(400).json({ success: false, error: 'CURRENCY_NOT_SUPPORTED' });
    const data = await response.json();
    const rate = data.rates?.[to];
    if (!rate) return res.status(400).json({ success: false, error: 'CURRENCY_NOT_SUPPORTED' });
    res.json({ success: true, date: data.date, from, to, amount, rate, result: Number((amount * rate).toFixed(6)), source: 'Frankfurter reference rates' });
  } catch {
    res.status(502).json({ success: false, error: 'CURRENCY_SERVICE_UNAVAILABLE' });
  }
});

// Fuseau horaire : validation et heure locale calculée par Intl.
router.get('/time', (req, res) => {
  const timezone = typeof req.query.timezone === 'string' ? req.query.timezone : '';
  if (!timezone || timezone.length > 80) return res.status(400).json({ success: false, error: 'INVALID_TIMEZONE' });
  try {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('fr-FR', { timeZone: timezone, dateStyle: 'full', timeStyle: 'long' });
    res.json({ success: true, timezone, iso: now.toISOString(), local: formatter.format(now) });
  } catch {
    res.status(400).json({ success: false, error: 'UNKNOWN_TIMEZONE' });
  }
});

// Email : vérification de syntaxe et présence d'enregistrements MX (pas une garantie de délivrabilité).
router.get('/email/check', async (req, res) => {
  const email = typeof req.query.email === 'string' ? req.query.email.trim() : '';
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ success: false, error: 'INVALID_EMAIL_FORMAT' });
  }
  const domain = email.split('@').pop().toLowerCase();
  try {
    const { resolveMx } = await import('node:dns/promises');
    const records = await resolveMx(domain);
    res.json({ success: true, email, domain, syntaxValid: true, mxFound: records.length > 0, mx: records.slice(0, 5).map(r => ({ exchange: r.exchange, priority: r.priority })), deliverabilityGuaranteed: false });
  } catch (error) {
    res.json({ success: true, email, domain, syntaxValid: true, mxFound: false, dnsStatus: error.code || 'DNS_LOOKUP_FAILED', deliverabilityGuaranteed: false });
  }
});

// Outils e-commerce : calculs simples, sans traitement de paiement.
router.post('/commerce/discount', (req, res) => {
  const { price, percent } = req.body || {};
  if (!Number.isFinite(price) || price < 0 || !Number.isFinite(percent) || percent < 0 || percent > 100) return res.status(400).json({ success: false, error: 'INVALID_DISCOUNT_INPUT' });
  const savings = price * percent / 100;
  res.json({ success: true, originalPrice: price, discountPercent: percent, savings: Number(savings.toFixed(2)), finalPrice: Number((price - savings).toFixed(2)) });
});
router.post('/commerce/tax', (req, res) => {
  const { amount, rate } = req.body || {};
  if (!Number.isFinite(amount) || amount < 0 || !Number.isFinite(rate) || rate < 0 || rate > 100) return res.status(400).json({ success: false, error: 'INVALID_TAX_INPUT' });
  const tax = amount * rate / 100;
  res.json({ success: true, amount, taxRate: rate, tax: Number(tax.toFixed(2)), total: Number((amount + tax).toFixed(2)) });
});

// Sécurité : générateur cryptographique et lecture JWT non vérifiée.
router.get('/security/password', (req, res) => {
  const length = Number(req.query.length || 20);
  if (!Number.isInteger(length) || length < 12 || length > 64) return res.status(400).json({ success: false, error: 'INVALID_PASSWORD_LENGTH', message: 'Longueur autorisée : 12 à 64.' });
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*_-+=';
  let password = '';
  for (let i = 0; i < length; i++) password += alphabet[randomInt(alphabet.length)];
  res.json({ success: true, length, password, note: 'Conservez ce secret dans un gestionnaire sécurisé ; ne le partagez pas.' });
});
router.post('/security/jwt/decode', (req, res) => {
  const { token } = req.body || {};
  if (typeof token !== 'string' || token.length > 12000) return res.status(400).json({ success: false, error: 'INVALID_TOKEN' });
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('format');
    const header = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    res.json({ success: true, header, payload, signaturePresent: Boolean(parts[2]), verified: false, warning: 'Décodage uniquement : la signature JWT n’a pas été vérifiée.' });
  } catch {
    res.status(400).json({ success: false, error: 'MALFORMED_JWT' });
  }
});

// Développeur : validation JSON et conversion d'unités courantes.
router.post('/tools/json/validate', (req, res) => {
  const { text } = req.body || {};
  if (typeof text !== 'string' || text.length > 100000) return res.status(400).json({ success: false, error: 'INVALID_TEXT' });
  try {
    const value = JSON.parse(text);
    res.json({ success: true, valid: true, type: Array.isArray(value) ? 'array' : value === null ? 'null' : typeof value });
  } catch (error) {
    res.status(400).json({ success: false, valid: false, error: 'INVALID_JSON', message: error.message });
  }
});
router.get('/tools/convert', (req, res) => {
  const value = Number(req.query.value);
  const from = typeof req.query.from === 'string' ? req.query.from.toLowerCase() : '';
  const to = typeof req.query.to === 'string' ? req.query.to.toLowerCase() : '';
  const units = {
    km: { m: 1000, cm: 100000, mi: 0.6213711922 },
    m: { km: 0.001, cm: 100, ft: 3.280839895 },
    cm: { m: 0.01, km: 0.00001, inch: 0.3937007874 },
    kg: { g: 1000, lb: 2.2046226218 },
    g: { kg: 0.001, lb: 0.0022046226 },
    c: { f: v => v * 9 / 5 + 32, k: v => v + 273.15 },
    f: { c: v => (v - 32) * 5 / 9, k: v => (v - 32) * 5 / 9 + 273.15 },
    l: { ml: 1000 }, ml: { l: 0.001 }
  };
  const factor = units[from]?.[to];
  if (!Number.isFinite(value) || !factor) return res.status(400).json({ success: false, error: 'UNSUPPORTED_CONVERSION' });
  const result = typeof factor === 'function' ? factor(value) : value * factor;
  res.json({ success: true, value, from, to, result: Number(result.toFixed(6)) });
});
router.post('/tools/slug', (req, res) => {
  const { text } = req.body || {};
  if (typeof text !== 'string' || !text.trim() || text.length > 500) return res.status(400).json({ success: false, error: 'INVALID_TEXT' });
  const slug = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  res.json({ success: true, slug });
});

// IA spécialisée : traduction et résumé via le même fournisseur Gemini.
async function geminiTask(prompt) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    signal: AbortSignal.timeout(30000)
  });
  const data = await response.json();
  if (!response.ok) throw new Error('provider');
  const answer = data.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('').trim();
  if (!answer) throw new Error('empty');
  return { model, answer };
}
router.post('/ai/translate', async (req, res) => {
  const { text, targetLanguage = 'fr' } = req.body || {};
  if (typeof text !== 'string' || !text.trim() || text.length > 8000 || typeof targetLanguage !== 'string' || targetLanguage.length > 40) return res.status(400).json({ success: false, error: 'INVALID_TRANSLATION_INPUT' });
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ success: false, error: 'AI_PROVIDER_NOT_CONFIGURED' });
  try {
    const result = await geminiTask('Translate the following text into ' + targetLanguage + '. Preserve meaning and formatting. Return only the translation.\\n\\n' + text);
    res.json({ success: true, targetLanguage, ...result });
  } catch { res.status(502).json({ success: false, error: 'AI_SERVICE_UNAVAILABLE' }); }
});
router.post('/ai/summarize', async (req, res) => {
  const { text, maxWords = 150 } = req.body || {};
  if (typeof text !== 'string' || !text.trim() || text.length > 20000 || !Number.isInteger(maxWords) || maxWords < 30 || maxWords > 500) return res.status(400).json({ success: false, error: 'INVALID_SUMMARY_INPUT' });
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ success: false, error: 'AI_PROVIDER_NOT_CONFIGURED' });
  try {
    const result = await geminiTask('Summarize the following text in French in at most ' + maxWords + ' words. Keep the key facts.\\n\\n' + text);
    res.json({ success: true, maxWords, ...result });
  } catch { res.status(502).json({ success: false, error: 'AI_SERVICE_UNAVAILABLE' }); }
});


// Recherche musicale : métadonnées publiques via iTunes Search API (pas de paroles).
router.get('/music/search', async (req, res) => {
  const term = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!term || term.length > 120) return res.status(400).json({ success: false, error: 'INVALID_QUERY' });
  try {
    const url = new URL('https://itunes.apple.com/search');
    url.search = new URLSearchParams({ term, entity: 'song', limit: '20', country: 'CI' });
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) return res.status(502).json({ success: false, error: 'MUSIC_PROVIDER_ERROR' });
    const data = await response.json();
    const results = (data.results || []).map(track => ({
      id: track.trackId, title: track.trackName, artist: track.artistName,
      album: track.collectionName, releaseDate: track.releaseDate,
      durationMs: track.trackTimeMillis, artwork: track.artworkUrl100,
      trackUrl: track.trackViewUrl
    }));
    res.json({ success: true, count: results.length, results, note: 'Métadonnées uniquement ; aucune parole protégée n’est fournie.' });
  } catch {
    res.status(502).json({ success: false, error: 'MUSIC_SERVICE_UNAVAILABLE' });
  }
});

export default router;
