import { Router } from 'express';
import { requireUser } from '../middleware/auth-user.js';

const router = Router();

const plans = [
  {
    id: 'free',
    name: 'FREE',
    price: 0,
    currency: 'XOF',
    interval: 'month',
    dailyRequests: 1000,
    features: ['1 000 requêtes par jour', 'Clés API individuelles', 'Documentation Swagger', 'Outils essentiels']
  },
  {
    id: 'premium',
    name: 'PREMIUM',
    price: 3.99,
    currency: 'USD',
    interval: 'week',
    dailyRequests: 50000,
    features: ['50 000 requêtes par jour', 'Toutes les fonctionnalités FREE', 'Quota prioritaire', 'Support prioritaire'],
    paymentMethods: ['Visa', 'Mastercard']
  }
];

router.get('/plans', (req, res) => {
  res.json({
    success: true,
    paymentMode: 'sandbox',
    livePaymentsEnabled: false,
    plans
  });
});

// Checkout intentionally stays disabled until an adult-managed merchant account
// and a verified provider adapter/webhook are configured on the server.
router.post('/checkout', requireUser, (req, res) => {
  const { plan } = req.body || {};
  if (plan !== 'premium') {
    return res.status(400).json({ success: false, error: 'INVALID_PLAN' });
  }

  return res.status(503).json({
    success: false,
    error: 'PAYMENT_PROVIDER_NOT_CONFIGURED',
    message: 'Le paiement par carte à 3,99 USD par semaine est en préparation. Aucun paiement ni abonnement n’a été créé.',
    paymentMode: 'sandbox',
    acceptedMethods: ['Visa', 'Mastercard']
  });
});

export default router;
