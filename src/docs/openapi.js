const error = {
  type: 'object',
  properties: {
    success: { type: 'boolean', example: false },
    error: { type: 'string', example: 'INVALID_REQUEST' }
  }
};

export const openApiDocument = {
  openapi: '3.0.3',
  info: {
    title: 'MADO API CLOUD',
    version: '1.1.0',
    description: 'Developer API platform — POWERED BY DEV TECH · CREATED BY MADO'
  },
  servers: [{ url: '/', description: 'Current server' }],
  components: {
    securitySchemes: {
      ApiKeyAuth: { type: 'apiKey', in: 'header', name: 'x-api-key' },
      BearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    },
    schemas: { Error: error }
  },
  tags: [
    { name: 'System' }, { name: 'Quotes' }, { name: 'Quiz' },
    { name: 'Tools' }, { name: 'AI' }, { name: 'Movies' }, { name: 'Catalog' }, { name: 'Account' },
    { name: 'Billing' }
  ],
  paths: {
    '/health': { get: { tags: ['System'], summary: 'Service health', responses: { 200: { description: 'Service status' } } } },
    '/info': { get: { tags: ['System'], summary: 'API information', responses: { 200: { description: 'Service information' } } } },
    '/v1/ai/chat': { post: { tags: ['AI'], summary: 'Generate an AI response', security: [{ ApiKeyAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['prompt'], properties: { prompt: { type: 'string', maxLength: 8000 } } } } } }, responses: { 200: { description: 'AI answer' }, 503: { description: 'AI provider not configured' } } } },
    '/v1/movies/search': { get: { tags: ['Movies'], summary: 'Search movie metadata in French', security: [{ ApiKeyAuth: [] }], parameters: [{ in: 'query', name: 'q', required: true, schema: { type: 'string', maxLength: 120 } }], responses: { 200: { description: 'French-localized movie metadata' }, 503: { description: 'Movie provider not configured' } } } },
    '/v1/movies/{id}': { get: { tags: ['Movies'], summary: 'Get movie details in French', security: [{ ApiKeyAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'Movie details' }, 404: { description: 'Movie not found' } } } },
    '/v1/catalog': { get: { tags: ['Catalog'], summary: 'List available API modules', security: [{ ApiKeyAuth: [] }], responses: { 200: { description: 'Catalog' } } } },
    '/v1/quotes': { get: { tags: ['Quotes'], summary: 'Get a random quote', security: [{ ApiKeyAuth: [] }], responses: { 200: { description: 'Random quote' } } } },
    '/v1/quotes/all': { get: { tags: ['Quotes'], summary: 'Get all quotes', security: [{ ApiKeyAuth: [] }], responses: { 200: { description: 'Quote collection' } } } },
    '/v1/quiz': { get: { tags: ['Quiz'], summary: 'Get a random quiz question', security: [{ ApiKeyAuth: [] }], responses: { 200: { description: 'Question without answer' } } } },
    '/v1/quiz/{id}': { get: { tags: ['Quiz'], summary: 'Get a question by ID', security: [{ ApiKeyAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'Question' }, 404: { description: 'Not found' } } } },
    '/v1/quiz/check': { post: { tags: ['Quiz'], summary: 'Check a quiz answer', security: [{ ApiKeyAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['id', 'answer'], properties: { id: { type: 'integer' }, answer: { type: 'integer', minimum: 0, maximum: 3 } } } } } }, responses: { 200: { description: 'Answer result' } } } },
    '/v1/tools/base64/encode': { post: { tags: ['Tools'], summary: 'Encode text as Base64', security: [{ ApiKeyAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['text'], properties: { text: { type: 'string' } } } } } }, responses: { 200: { description: 'Encoded text' } } } },
    '/v1/tools/base64/decode': { post: { tags: ['Tools'], summary: 'Decode Base64 text', security: [{ ApiKeyAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['text'], properties: { text: { type: 'string' } } } } } }, responses: { 200: { description: 'Decoded text' } } } },
    '/v1/tools/hash': { post: { tags: ['Tools'], summary: 'Create a SHA-256 hash', security: [{ ApiKeyAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['text'], properties: { text: { type: 'string', maxLength: 10000 } } } } } }, responses: { 200: { description: 'SHA-256 digest' } } } },
    '/v1/tools/uuid': { get: { tags: ['Tools'], summary: 'Generate a UUID v4', security: [{ ApiKeyAuth: [] }], responses: { 200: { description: 'UUID' } } } },
    '/v1/tools/url/encode': { post: { tags: ['Tools'], summary: 'URL encode text', security: [{ ApiKeyAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['text'], properties: { text: { type: 'string', maxLength: 10000 } } } } } }, responses: { 200: { description: 'Encoded URL component' } } } },
    '/v1/tools/url/decode': { post: { tags: ['Tools'], summary: 'URL decode text', security: [{ ApiKeyAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['text'], properties: { text: { type: 'string', maxLength: 10000 } } } } } }, responses: { 200: { description: 'Decoded URL component' } } } },
    '/v1/tools/json/format': { post: { tags: ['Tools'], summary: 'Validate and format JSON', security: [{ ApiKeyAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['text'], properties: { text: { type: 'string', maxLength: 100000 } } } } } }, responses: { 200: { description: 'Formatted JSON' }, 400: { description: 'Invalid JSON' } } } },
    '/auth/register': { post: { tags: ['Account'], summary: 'Create developer account', responses: { 201: { description: 'Account created; API key shown once' } } } },
    '/auth/login': { post: { tags: ['Account'], summary: 'Developer login', responses: { 200: { description: 'JWT session' } } } },
    '/auth/me': { get: { tags: ['Account'], summary: 'Get developer profile', security: [{ BearerAuth: [] }], responses: { 200: { description: 'Profile' } } } },
    '/auth/keys': {
      get: { tags: ['Account'], summary: 'List API keys', security: [{ BearerAuth: [] }], responses: { 200: { description: 'Key list' } } },
      post: { tags: ['Account'], summary: 'Create API key', security: [{ BearerAuth: [] }], responses: { 201: { description: 'New key shown once' } } }
    },
    '/auth/keys/{id}': { delete: { tags: ['Account'], summary: 'Revoke API key', security: [{ BearerAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'Key revoked' } } } },
    '/auth/dashboard': { get: { tags: ['Account'], summary: 'Dashboard statistics', security: [{ BearerAuth: [] }], responses: { 200: { description: 'Dashboard data' } } } },
    '/billing/plans': { get: { tags: ['Billing'], summary: 'List subscription plans', responses: { 200: { description: 'Available plans' } } } },
    '/billing/checkout': { post: { tags: ['Billing'], summary: 'Create a card checkout (sandbox adapter required)', security: [{ BearerAuth: [] }], responses: { 503: { description: 'Payment provider is not configured; no charge is made' } } } }
  }
};
