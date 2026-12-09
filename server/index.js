import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const distDirectory = resolve(projectRoot, 'dist');
const MAX_BODY_BYTES = 32 * 1024;
const MAX_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 2000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_REQUESTS = 20;
const rateLimitBuckets = new Map();

function loadLocalEnvironment() {
  const envPath = join(projectRoot, '.env');
  if (!existsSync(envPath)) return;

  for (const rawLine of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const separator = line.indexOf('=');
    if (separator < 1) continue;

    const name = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (name && process.env[name] === undefined) {
      process.env[name] = value;
    }
  }
}

loadLocalEnvironment();

function setSecurityHeaders(response) {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader('X-Frame-Options', 'DENY');
}

function sendJson(response, statusCode, payload) {
  setSecurityHeaders(response);
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;

  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error('Request body is too large.');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    const error = new Error('Request body must be valid JSON.');
    error.statusCode = 400;
    throw error;
  }
}

function isRateLimited(request) {
  const address = request.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = rateLimitBuckets.get(address);

  if (!bucket || now - bucket.startedAt >= RATE_LIMIT_WINDOW_MS) {
    rateLimitBuckets.set(address, { startedAt: now, count: 1 });
    return false;
  }

  bucket.count += 1;
  return bucket.count > RATE_LIMIT_REQUESTS;
}

setInterval(() => {
  const now = Date.now();
  for (const [address, bucket] of rateLimitBuckets) {
    if (now - bucket.startedAt >= RATE_LIMIT_WINDOW_MS) {
      rateLimitBuckets.delete(address);
    }
  }
}, RATE_LIMIT_WINDOW_MS).unref();

function buildConversation(messages) {
  return messages
    .slice(-MAX_MESSAGES)
    .map((message) => {
      if (
        !message ||
        !['user', 'bot'].includes(message.role) ||
        typeof message.text !== 'string'
      ) {
        throw new Error('Each message must contain a valid role and text.');
      }

      const text = message.text.trim();
      if (!text || text.length > MAX_MESSAGE_LENGTH) {
        throw new Error('Each message must contain between 1 and 2,000 characters.');
      }

      return `${message.role === 'user' ? 'User' : 'Assistant'}: ${text}`;
    })
    .join('\n');
}

async function handleChat(request, response) {
  if (isRateLimited(request)) {
    return sendJson(response, 429, {
      error: 'Too many chatbot requests. Please wait a little and try again.',
    });
  }

  if (!process.env.GEMINI_API_KEY) {
    return sendJson(response, 503, {
      error: 'The chatbot is not configured yet. Set GEMINI_API_KEY on the server.',
    });
  }

  let body;
  try {
    body = await readJsonBody(request);
  } catch (error) {
    return sendJson(response, error.statusCode || 400, { error: error.message });
  }

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    return sendJson(response, 400, { error: 'At least one chat message is required.' });
  }

  let conversation;
  try {
    conversation = buildConversation(body.messages);
  } catch (error) {
    return sendJson(response, 400, { error: error.message });
  }

  const input = [
    'You are Owusua, a helpful cybersecurity-awareness assistant for the ISTAD project.',
    'Give concise, practical, safety-conscious answers. Never ask users to disclose passwords, API keys, one-time codes, or other secrets.',
    'Use the conversation transcript to understand the latest question.',
    '',
    'Conversation:',
    conversation,
    '',
    'Assistant:',
  ].join('\n');

  try {
    const upstreamResponse = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
        input,
        store: false,
      }),
      signal: AbortSignal.timeout(30000),
    });

    const payload = await upstreamResponse.json().catch(() => ({}));
    if (!upstreamResponse.ok) {
      console.error('Gemini API request failed with HTTP status:', upstreamResponse.status);
      const statusCode = upstreamResponse.status === 429 ? 429 : 502;
      return sendJson(response, statusCode, {
        error: upstreamResponse.status === 429
          ? 'The AI service is busy. Please try again shortly.'
          : 'The AI service could not complete the request. Check the server API key and model configuration.',
      });
    }

    const outputText = payload.output_text ||
      (payload.steps || [])
        .filter((step) => step.type === 'model_output')
        .flatMap((step) => step.content || [])
        .filter((part) => part.type === 'text' && typeof part.text === 'string')
        .map((part) => part.text)
        .join('\n');

    if (typeof outputText !== 'string' || !outputText.trim()) {
      return sendJson(response, 502, {
        error: 'The AI service returned no text. Please try again.',
      });
    }

    return sendJson(response, 200, { text: outputText.trim() });
  } catch (error) {
    console.error('Gemini API connection failed:', error.name || 'UnknownError');
    return sendJson(response, 502, {
      error: 'The AI service is temporarily unreachable. Please try again later.',
    });
  }
}

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

function serveFrontend(request, response, pathname) {
  if (!existsSync(distDirectory)) {
    return sendJson(response, 503, {
      error: 'Frontend build not found. Run npm run build before starting the production server.',
    });
  }

  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return sendJson(response, 400, { error: 'Invalid URL path.' });
  }

  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const requestedPath = resolve(distDirectory, normalize(relativePath));
  if (requestedPath !== distDirectory && !requestedPath.startsWith(distDirectory + sep)) {
    return sendJson(response, 403, { error: 'Forbidden.' });
  }

  let filePath = requestedPath;
  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    filePath = join(distDirectory, 'index.html');
  }

  if (!existsSync(filePath)) {
    return sendJson(response, 404, { error: 'Not found.' });
  }

  setSecurityHeaders(response);
  const extension = extname(filePath).toLowerCase();
  response.writeHead(200, {
    'Content-Type': contentTypes[extension] || 'application/octet-stream',
    'Cache-Control': filePath.includes(`${sep}assets${sep}`)
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
  });

  if (request.method === 'HEAD') {
    return response.end();
  }

  createReadStream(filePath).pipe(response);
}

const server = createServer(async (request, response) => {
  const requestUrl = new URL(request.url || '/', 'http://localhost');
  const pathname = requestUrl.pathname;

  if (pathname === '/api/chat') {
    if (request.method !== 'POST') {
      return sendJson(response, 405, { error: 'Method not allowed.' });
    }
    return handleChat(request, response);
  }

  if (pathname.startsWith('/api/')) {
    return sendJson(response, 404, { error: 'API route not found.' });
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return sendJson(response, 405, { error: 'Method not allowed.' });
  }

  return serveFrontend(request, response, pathname);
});

const port = Number(process.env.PORT || 3001);
server.listen(port, '0.0.0.0', () => {
  console.log(`ISTAD PassCheck server listening on port ${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
