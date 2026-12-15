import type { AstroCookies } from 'astro';

// Same folder Decap's media_folder points at (public/admin/config.yml), so
// bulk-uploaded photos show up in the CMS media library alongside the rest.
export const UPLOAD_DIR = 'public/images/uploads';

// Photos are shrunk in the browser before upload (2400px long edge), which
// lands well under this; the cap just keeps one request inside Netlify's
// function payload limit.
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export const MAX_PHOTOS_PER_COMMIT = 200;

export function isValidPhotoName(name: unknown): name is string {
  return typeof name === 'string' && /^[a-z0-9][a-z0-9-]{0,99}\.jpg$/.test(name);
}

/**
 * Prefers an explicit Bearer token — the uploader page refreshes it before
 * each request, so a long batch doesn't fail when the hour-long nf_jwt
 * cookie expires partway through — and falls back to the cookie.
 */
export function requestJwt(request: Request, cookies: AstroCookies): string | undefined {
  const header = request.headers.get('Authorization');
  if (header?.startsWith('Bearer ')) return header.slice('Bearer '.length);
  return cookies.get('nf_jwt')?.value;
}

/** GitHub signals secondary rate limits with 403 or 429 plus one of these hints. */
export function isRateLimited(response: Response, body: string): boolean {
  if (response.status === 429) return true;
  if (response.status !== 403) return false;
  return (
    response.headers.has('retry-after') ||
    response.headers.get('x-ratelimit-remaining') === '0' ||
    /rate limit/i.test(body)
  );
}
