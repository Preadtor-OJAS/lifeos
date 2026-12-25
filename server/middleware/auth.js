import { getAuth } from '@clerk/express';

/**
 * Protects API routes by requiring a verified Clerk session.
 * Returns a clean JSON 401 response instead of redirecting to HTML.
 */
export function requireApiAuth(req, res, next) {
  const auth = getAuth(req);

  if (!auth?.userId) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please sign in to continue.',
      error: {
        message: 'Authentication required',
        code: 'UNAUTHORIZED',
      },
    });
  }

  req.userId = auth.userId;
  return next();
}
