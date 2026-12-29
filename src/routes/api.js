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
    activeModules: ['quotes', 'quiz', 'base64', 'sha256', 'uuid', 'url-encode', 'url-decode', 'json-format']
  });
});

export default router;
