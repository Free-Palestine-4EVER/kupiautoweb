import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  // A list of all locales that are supported
  locales: ['bs', 'hr', 'sr', 'en'],

  // Used when no locale matches
  defaultLocale: 'bs'
});

export const config = {
  // Match only internationalized pathnames
  matcher: ['/', '/(bs|hr|sr|en)/:path*']
};