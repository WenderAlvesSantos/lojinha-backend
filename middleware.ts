import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Configurar CORS para permitir requests do frontend Angular
  const response = NextResponse.next();

  const origin = request.headers.get('origin');
  
  // Permitir localhost em dev e seu domínio em produção
  const allowedOrigins = [
    'http://localhost:4200',
    'http://localhost:3000',
    'https://lojinha-kaka-app.vercel.app',
    'https://lojinha-backend-xblh.vercel.app',
    process.env.NEXT_PUBLIC_FRONTEND_URL
  ].filter(Boolean);

  if (origin && allowedOrigins.includes(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin);
  }

  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  response.headers.set('Access-Control-Max-Age', '86400');

  // Handle preflight requests
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, { status: 200, headers: response.headers });
  }

  return response;
}

export const config = {
  matcher: '/api/:path*',
};

