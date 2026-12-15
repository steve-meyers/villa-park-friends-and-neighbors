import type { APIRoute } from 'astro';
import { REPO_OWNER, REPO_NAME, jsonResponse, githubHeaders, verifyLoggedIn } from '../../../lib/newsletter-repo';
import { UPLOAD_DIR, MAX_PHOTOS_PER_COMMIT, isValidPhotoName, requestJwt } from '../../../lib/photo-upload';

export const prerender = false;

const API_BASE = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`;

class GitHubError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

interface UploadedPhoto {
  name: string;
  sha: string;
}

async function github<T>(token: string, path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: init.method ?? 'GET',
    headers: { ...githubHeaders(token), 'Content-Type': 'application/json' },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (!response.ok) {
    throw new GitHubError(
      response.status,
      `GitHub returned ${response.status} on ${init.method ?? 'GET'} ${path}: ${await response.text()}`
    );
  }
  return response.json();
}

/** Picks a name not already in the folder (or earlier in this batch) by adding -2, -3, … */
function uniqueName(name: string, taken: Set<string>): string {
  const base = name.replace(/\.jpg$/, '');
  let candidate = name;
  for (let n = 2; taken.has(candidate); n++) candidate = `${base}-${n}.jpg`;
  taken.add(candidate);
  return candidate;
}

/**
 * Step 2 of a bulk upload: puts every blob from /api/photos/blob into
 * UPLOAD_DIR as one commit on main, so a batch of photos triggers a single
 * Netlify build rather than one per photo.
 */
async function commitPhotos(token: string, photos: UploadedPhoto[]): Promise<string[]> {
  // The CMS commits straight to main too, so main can move between reading
  // its head and updating the ref. A non-fast-forward (422) just means
  // "start over from the new head".
  for (let attempt = 0; attempt < 3; attempt++) {
    const ref = await github<{ object: { sha: string } }>(token, '/git/ref/heads/main');
    const headSha = ref.object.sha;
    const headCommit = await github<{ tree: { sha: string } }>(token, `/git/commits/${headSha}`);

    let existing: { name: string }[] = [];
    try {
      existing = await github<{ name: string }[]>(token, `/contents/${UPLOAD_DIR}?ref=${headSha}`);
    } catch (err) {
      if (!(err instanceof GitHubError && err.status === 404)) throw err;
    }
    const taken = new Set(existing.map((entry) => entry.name));
    const named = photos.map((photo) => ({ ...photo, name: uniqueName(photo.name, taken) }));

    const tree = await github<{ sha: string }>(token, '/git/trees', {
      method: 'POST',
      body: {
        base_tree: headCommit.tree.sha,
        tree: named.map((photo) => ({
          path: `${UPLOAD_DIR}/${photo.name}`,
          mode: '100644',
          type: 'blob',
          sha: photo.sha,
        })),
      },
    });

    const count = named.length === 1 ? '1 photo' : `${named.length} photos`;
    const commit = await github<{ sha: string }>(token, '/git/commits', {
      method: 'POST',
      body: {
        message: `Upload ${count} to ${UPLOAD_DIR}\n\n${named.map((photo) => `- ${photo.name}`).join('\n')}`,
        tree: tree.sha,
        parents: [headSha],
      },
    });

    try {
      await github(token, '/git/refs/heads/main', { method: 'PATCH', body: { sha: commit.sha } });
      return named.map((photo) => `/${UPLOAD_DIR.replace(/^public\//, '')}/${photo.name}`);
    } catch (err) {
      if (!(err instanceof GitHubError && err.status === 422)) throw err;
    }
  }
  throw new Error('The site was being edited at the same moment, three times in a row. Please try again.');
}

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

  let body: { photos?: unknown };
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid request body.' }, 400);
  }

  const photos = body.photos;
  if (!Array.isArray(photos) || photos.length === 0) {
    return jsonResponse({ error: 'No photos to save.' }, 400);
  }
  if (photos.length > MAX_PHOTOS_PER_COMMIT) {
    return jsonResponse({ error: `Upload at most ${MAX_PHOTOS_PER_COMMIT} photos at a time.` }, 400);
  }
  const valid = photos.every(
    (photo) =>
      photo &&
      isValidPhotoName(photo.name) &&
      typeof photo.sha === 'string' &&
      /^[0-9a-f]{40}$/.test(photo.sha)
  );
  if (!valid) {
    return jsonResponse({ error: 'Photo names must be lowercase letters, numbers, and hyphens, ending in .jpg.' }, 400);
  }

  try {
    const paths = await commitPhotos(token, photos as UploadedPhoto[]);
    return jsonResponse({ ok: true, paths }, 200);
  } catch (err) {
    return jsonResponse({ error: err instanceof Error ? err.message : String(err) }, 502);
  }
};
