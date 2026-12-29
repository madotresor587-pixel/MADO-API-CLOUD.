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
    { name: 'Tools' }, { name: 'AI' }, { name: 'Movies' }, { name: 'Music' }, { name: 'Weather' }, { name: 'Countries' }, { name: 'Currency' }, { name: 'Time' }, { name: 'Email' }, { name: 'E-commerce' }, { name: 'Security' }, { name: 'Catalog' }, { name: 'Account' },
    { name: 'Billing' }
  ],
  paths: {
    '/health': { get: { tags: ['System'], summary: 'Service health', responses: { 200: { description: 'Service status' } } } },
    '/info': { get: { tags: ['System'], summary: 'API information', responses: { 200: { description: 'Service information' } } } },
    '/v1/ai/chat': { post: { tags: ['AI'], summary: 'Generate an AI response', security: [{ ApiKeyAuth: [] }], requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['prompt'], properties: { prompt: { type: 'string', maxLength: 8000 } } } } } }, responses: { 200: { description: 'AI answer' }, 503: { description: 'AI provider not configured' } } } },
    '/v1/movies/search': { get: { tags: ['Movies'], summary: 'Search movie metadata in French', security: [{ ApiKeyAuth: [] }], parameters: [{ in: 'query', name: 'q', required: true, schema: { type: 'string', maxLength: 120 } }], responses: { 200: { description: 'French-localized movie metadata' }, 503: { description: 'Movie provider not configured' } } } },
    '/v1/movies/{id}': { get: { tags: ['Movies'], summary: 'Get movie details in French', security: [{ ApiKeyAuth: [] }], parameters: [{ in: 'path', name: 'id', required: true, schema: { type: 'integer' } }], responses: { 200: { description: 'Movie details' }, 404: { description: 'Movie not found' } } } },
    "/v1/ai/translate": {"post":{"tags":["AI"],"summary":"Translate text with AI","security":[{"ApiKeyAuth":[]}],"requestBody":{"required":true,"content":{"application/json":{"schema":{"type":"object","required":["text"],"properties":{"text":{"type":"string","maxLength":8000},"targetLanguage":{"type":"string","default":"fr"}}}}}},"responses":{"200":{"description":"Translation"},"503":{"description":"AI provider not configured"}}}},
    "/v1/ai/summarize": {"post":{"tags":["AI"],"summary":"Summarize text with AI","security":[{"ApiKeyAuth":[]}],"requestBody":{"required":true,"content":{"application/json":{"schema":{"type":"object","required":["text"],"properties":{"text":{"type":"string","maxLength":20000},"maxWords":{"type":"integer","minimum":30,"maximum":500,"default":150}}}}}},"responses":{"200":{"description":"Summary"},"503":{"description":"AI provider not configured"}}}},
    "/v1/tools/qr": {"get":{"tags":["Tools"],"summary":"Generate a QR image URL","security":[{"ApiKeyAuth":[]}],"parameters":[{"in":"query","name":"text","required":true,"schema":{"type":"string","maxLength":2000}},{"in":"query","name":"size","schema":{"type":"integer","minimum":100,"maximum":1000,"default":300}}],"responses":{"200":{"description":"QR image URL"}}}},
    "/v1/countries": {"get":{"tags":["Countries"],"summary":"Search countries or list countries","security":[{"ApiKeyAuth":[]}],"parameters":[{"in":"query","name":"name","schema":{"type":"string"}}],"responses":{"200":{"description":"Country data"},"404":{"description":"Country not found"}}}},
    "/v1/weather": {"get":{"tags":["Weather"],"summary":"Get current weather and a 3-day forecast","security":[{"ApiKeyAuth":[]}],"parameters":[{"in":"query","name":"city","required":true,"schema":{"type":"string","maxLength":100}}],"responses":{"200":{"description":"Weather data"},"404":{"description":"City not found"}}}},
    "/v1/currency/convert": {"get":{"tags":["Currency"],"summary":"Convert currencies using reference rates","security":[{"ApiKeyAuth":[]}],"parameters":[{"in":"query","name":"from","required":true,"schema":{"type":"string","example":"EUR"}},{"in":"query","name":"to","required":true,"schema":{"type":"string","example":"XOF"}},{"in":"query","name":"amount","required":true,"schema":{"type":"number"}}],"responses":{"200":{"description":"Conversion result"},"400":{"description":"Unsupported currency"}}}},
    "/v1/time": {"get":{"tags":["Time"],"summary":"Get local time for an IANA timezone","security":[{"ApiKeyAuth":[]}],"parameters":[{"in":"query","name":"timezone","required":true,"schema":{"type":"string","example":"Africa/Abidjan"}}],"responses":{"200":{"description":"Local time"},"400":{"description":"Unknown timezone"}}}},
    "/v1/email/check": {"get":{"tags":["Email"],"summary":"Check email syntax and MX records","security":[{"ApiKeyAuth":[]}],"parameters":[{"in":"query","name":"email","required":true,"schema":{"type":"string","format":"email"}}],"responses":{"200":{"description":"Syntax and DNS MX status"}}}},
    "/v1/commerce/discount": {"post":{"tags":["E-commerce"],"summary":"Calculate a discount","security":[{"ApiKeyAuth":[]}],"requestBody":{"required":true,"content":{"application/json":{"schema":{"type":"object","required":["price","percent"],"properties":{"price":{"type":"number","minimum":0},"percent":{"type":"number","minimum":0,"maximum":100}}}}}},"responses":{"200":{"description":"Discount calculation"}}}},
    "/v1/commerce/tax": {"post":{"tags":["E-commerce"],"summary":"Calculate tax amount and total","security":[{"ApiKeyAuth":[]}],"requestBody":{"required":true,"content":{"application/json":{"schema":{"type":"object","required":["amount","rate"],"properties":{"amount":{"type":"number","minimum":0},"rate":{"type":"number","minimum":0,"maximum":100}}}}}},"responses":{"200":{"description":"Tax calculation"}}}},
    "/v1/security/password": {"get":{"tags":["Security"],"summary":"Generate a cryptographically random password","security":[{"ApiKeyAuth":[]}],"parameters":[{"in":"query","name":"length","schema":{"type":"integer","minimum":12,"maximum":64,"default":20}}],"responses":{"200":{"description":"Generated password"}}}},
    "/v1/security/jwt/decode": {"post":{"tags":["Security"],"summary":"Decode JWT without verifying its signature","security":[{"ApiKeyAuth":[]}],"requestBody":{"required":true,"content":{"application/json":{"schema":{"type":"object","required":["token"],"properties":{"token":{"type":"string"}}}}}},"responses":{"200":{"description":"Decoded but unverified JWT"},"400":{"description":"Malformed token"}}}},
    "/v1/tools/json/validate": {"post":{"tags":["Tools"],"summary":"Validate JSON","security":[{"ApiKeyAuth":[]}],"requestBody":{"required":true,"content":{"application/json":{"schema":{"type":"object","required":["text"],"properties":{"text":{"type":"string","maxLength":100000}}}}}},"responses":{"200":{"description":"Valid JSON"},"400":{"description":"Invalid JSON"}}}},
    "/v1/tools/convert": {"get":{"tags":["Tools"],"summary":"Convert common measurement units","security":[{"ApiKeyAuth":[]}],"parameters":[{"in":"query","name":"value","required":true,"schema":{"type":"number"}},{"in":"query","name":"from","required":true,"schema":{"type":"string"}},{"in":"query","name":"to","required":true,"schema":{"type":"string"}}],"responses":{"200":{"description":"Converted value"},"400":{"description":"Unsupported conversion"}}}},
    "/v1/tools/slug": {"post":{"tags":["Tools"],"summary":"Create a URL-friendly slug","security":[{"ApiKeyAuth":[]}],"requestBody":{"required":true,"content":{"application/json":{"schema":{"type":"object","required":["text"],"properties":{"text":{"type":"string","maxLength":500}}}}}},"responses":{"200":{"description":"Slug"}}}},
    '/v1/music/search': { get: { tags: ['Music'], summary: 'Search public music metadata', security: [{ ApiKeyAuth: [] }], parameters: [{ in: 'query', name: 'q', required: true, schema: { type: 'string', maxLength: 120 } }], responses: { 200: { description: 'Track metadata' }, 502: { description: 'Music provider unavailable' } } } },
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
