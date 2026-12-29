import { Router } from 'express';
import { randomInt } from 'node:crypto';
import { quotes } from '../modules/data/quotes.js';
import { questions } from '../modules/quiz/questions.js';
import {
  encodeBase64,
  decodeBase64
} from '../modules/tools/base64.js';

const router = Router();

router.get('/quotes', (req, res) => {
  const quote = quotes[randomInt(quotes.length)];

  res.json({
    success: true,
    creator: 'MADO',
    data: quote
  });
});

router.get('/quotes/all', (req, res) => {
  res.json({
    success: true,
    count: quotes.length,
    data: quotes
  });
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
  const question = questions.find(
    item => item.id === Number(req.params.id)
  );

  if (!question) {
    return res.status(404).json({
      success: false,
      error: 'QUESTION_NOT_FOUND'
    });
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
    return res.status(400).json({
      success: false,
      error: 'INVALID_QUESTION_OR_ANSWER'
    });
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
    return res.status(400).json({
      success: false,
      error: 'INVALID_TEXT'
    });
  }

  res.json({
    success: true,
    result: encodeBase64(text)
  });
});

router.post('/tools/base64/decode', (req, res) => {
  const { text } = req.body || {};

  if (typeof text !== 'string' || text.length > 15000) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_TEXT'
    });
  }

  try {
    res.json({
      success: true,
      result: decodeBase64(text)
    });
  } catch {
    res.status(400).json({
      success: false,
      error: 'INVALID_BASE64'
    });
  }
});

router.get('/catalog', (req, res) => {
  res.json({
    success: true,
    creator: 'MADO',
    platform: 'MADO API CLOUD',
    categories: [
      'ai', 'images', 'tools', 'countries', 'quiz',
      'security', 'data', 'automation', 'storage'
    ],
    activeModules: ['quotes', 'quiz', 'base64']
  });
});

export default router;
