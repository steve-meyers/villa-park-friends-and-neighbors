import type { APIRoute } from 'astro';
import { REPO_OWNER, REPO_NAME, jsonResponse, githubHeaders, verifyLoggedIn } from '../../../lib/newsletter-repo';
import { MAX_PHOTO_BYTES, requestJwt, isRateLimited } from '../../../lib/photo-upload';

export const prerender = false;

/**
 * Step 1 of a bulk upload: stores one photo's bytes in the repo as a Git blob
 * and returns its SHA. Nothing lands on main until /api/photos/commit stitches
 * all of a batch's blobs into a single commit — blobs that never get committed
 * (e.g. the admin closes the tab midway) are just garbage-collected by GitHub.
 */
export const POST: APIRoute = async ({ request, cookies }) => {
  const jwt = requestJwt(request, cookies);
  if (!jwt || !(await verifyLoggedIn(request, jwt))) {
    return jsonResponse({ error: 'You need to be logged in to upload photos.' }, 401);
  }

  const token = import.meta.env.GITHUB_CONTENT_TOKEN;
  if (!token) {
    return jsonResponse(
      { error: 'The server is not configured to save to the repo yet (missing GITHUB_CONTENT_TOKEN).' },
      500
    );
  }

  const bytes = Buffer.from(await request.arrayBuffer());
  if (bytes.length === 0) {
    return jsonResponse({ error: 'The photo was empty.' }, 400);
  }
  if (bytes.length > MAX_PHOTO_BYTES) {
    return jsonResponse({ error: 'The photo is too large to upload, even after shrinking.' }, 413);
  }
  // The uploader always re-encodes to JPEG, so anything else is unexpected.
  if (!(bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)) {
    return jsonResponse({ error: 'Only JPEG photos can be uploaded.' }, 400);
  }

  const response = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/git/blobs`, {
    method: 'POST',
    headers: { ...githubHeaders(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ content: bytes.toString('base64'), encoding: 'base64' }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    if (isRateLimited(response, errorBody)) {
      const retryAfter = Number(response.headers.get('retry-after')) || 30;
      return jsonResponse({ error: 'GitHub is rate-limiting uploads.', retryAfter }, 429);
    }
    return jsonResponse({ error: `GitHub returned ${response.status} while storing the photo: ${errorBody}` }, 502);
  }

  const data: { sha: string } = await response.json();
  return jsonResponse({ sha: data.sha }, 200);
};
