import { withAuth } from 'next-auth/middleware';

export default withAuth({
  callbacks: { authorized: ({ token }) => !!token },
});

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/reports/:path*',
    '/types/:path*',
    '/api/reports/:path*',
    '/api/types/:path*',
    '/api/users/:path*',
    '/api/stats/:path*',
    '/api/me/:path*', 
    '/settings/:path*',
    '/api/users/:path*',
    '/users/:path*',    
  ],
};
