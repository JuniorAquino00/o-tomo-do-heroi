import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';

/**
 * Middleware para servir arquivos pré-comprimidos (Brotli ou Gzip)
 * Verifica se existe versão comprimida do arquivo e serve ela se o cliente suportar
 */
export function servePrecompressed(publicDir: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const acceptEncoding = req.headers['accept-encoding'] || '';
    
    // Ignora requisições que não são GET
    if (req.method !== 'GET') {
      return next();
    }

    // Ignora requisições para API
    if (req.path.startsWith('/api')) {
      return next();
    }

    const filePath = path.join(publicDir, req.path);
    
    // Tenta servir Brotli primeiro (melhor compressão)
    if (acceptEncoding.includes('br')) {
      const brotliPath = filePath + '.br';
      if (fs.existsSync(brotliPath)) {
        res.setHeader('Content-Encoding', 'br');
        res.setHeader('Content-Type', getContentType(req.path));
        return res.sendFile(brotliPath);
      }
    }
    
    // Tenta servir Gzip
    if (acceptEncoding.includes('gzip')) {
      const gzipPath = filePath + '.gz';
      if (fs.existsSync(gzipPath)) {
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Content-Type', getContentType(req.path));
        return res.sendFile(gzipPath);
      }
    }
    
    // Se não houver versão comprimida, continua normalmente
    next();
  };
}

function getContentType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const contentTypes: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject',
  };
  
  return contentTypes[ext] || 'application/octet-stream';
}

/**
 * Middleware para adicionar headers de cache
 */
export function setCacheHeaders() {
  return (req: Request, res: Response, next: NextFunction) => {
    // Cache assets por 1 ano (arquivos com hash no nome)
    if (req.path.match(/\.(js|css|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot)$/)) {
      if (req.path.includes('-') && req.path.includes('.')) {
        // Arquivos com hash (ex: index-D-q-sDKy.js)
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        // Outros assets
        res.setHeader('Cache-Control', 'public, max-age=86400'); // 1 dia
      }
    } else if (req.path.endsWith('.html') || req.path === '/') {
      // HTML sem cache (sempre revalidar)
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    }
    
    next();
  };
}

