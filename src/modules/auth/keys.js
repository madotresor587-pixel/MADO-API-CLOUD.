import { createHash, randomBytes } from 'node:crypto';

export function createApiKey() {
  return 'mado_' + randomBytes(32).toString('hex');
}

export function hashApiKey(key) {
  return createHash('sha256').update(key).digest('hex');
}
