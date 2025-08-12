import { withAuth } from 'next-auth/middleware';

export default withAuth({
  callbacks: { authorized: ({ token }) => !!token },
});

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/reports/:path*',
    '/api/reports/:path*',
    '/api/types/:path*',
    '/api/stats/:path*',
  ],
};
