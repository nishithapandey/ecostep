/**
 * Lightweight static file server for production deployment (Cloud Run / Docker).
 *
 * Serves the Vite production build (`dist/`) and handles SPA client-side
 * routing by falling back to `index.html` for unmatched routes.
 *
 * Uses only Node.js built-in modules — zero extra dependencies.
 *
 * Security:
 * - Path traversal prevention via `path.resolve` boundary check
 * - Proper Content-Type headers via extension mapping
 * - No directory listing
 * - Security headers on every response (X-Content-Type-Options, X-Frame-Options, etc.)
 *
 * @module server
 */

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const DIST_DIR = resolve(__dirname, 'dist');
const PORT = parseInt(process.env.PORT, 10) || 8080;

/** MIME types for common static assets. */
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

/** Security headers applied to every response. */
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(self)',
  'X-XSS-Protection': '1; mode=block',
};

/**
 * Serves a file from the dist directory.
 * @param {string} filePath - Absolute path to the file.
 * @param {import('node:http').ServerResponse} res
 * @returns {Promise<boolean>} Whether the file was served successfully.
 */
async function serveFile(filePath, res) {
  try {
    const data = await readFile(filePath);
    const ext = extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control':
        ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
      ...SECURITY_HEADERS,
    });
    res.end(data);
    return true;
  } catch {
    return false;
  }
}

/**
 * Request handler with path traversal protection and SPA fallback.
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 */
async function handleRequest(req, res) {
  // Only allow GET and HEAD methods
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, SECURITY_HEADERS);
    res.end('Method Not Allowed');
    return;
  }

  // Parse URL path, strip query string
  const urlPath = decodeURIComponent(
    new URL(req.url, `http://localhost`).pathname
  );

  // Resolve file path and prevent path traversal
  const filePath = resolve(
    DIST_DIR,
    urlPath === '/' ? 'index.html' : `.${urlPath}`
  );
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403, SECURITY_HEADERS);
    res.end('Forbidden');
    return;
  }

  // Try to serve the exact file
  if (await serveFile(filePath, res)) return;

  // SPA fallback — serve index.html for client-side routing
  const indexPath = join(DIST_DIR, 'index.html');
  if (await serveFile(indexPath, res)) return;

  res.writeHead(404, SECURITY_HEADERS);
  res.end('Not Found');
}

const server = createServer(handleRequest);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`EcoStep server running on http://0.0.0.0:${PORT}`);
});
