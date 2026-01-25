import createMiddleware from 'next-intl/middleware';
import { routing } from './navigation';

export default async function middleware(request: any) {
    console.log('[Middleware] Processing request:', request.url);
    const handleMiddleware = createMiddleware(routing);
    const response = await handleMiddleware(request);
    console.log('[Middleware] Response status:', response?.status);
    return response;
}

export const config = {
    // Match only internationalized pathnames
    // Match all pathnames except for
    // - … if they start with `/api`, `/_next` or `/_vercel`
    // - … the ones containing a dot (e.g. `favicon.ico`)
    matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
