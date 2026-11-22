
import { randomUUID } from 'node:crypto';
import { put } from '@vercel/blob';
import { currentUser, sameOrigin } from '../../../lib/auth';

export const runtime = 'nodejs';

const MAX_BYTES = 2 * 1024 * 1024;

const response = (body: object, status = 200) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });

function imageType(
  bytes: Buffer
): { extension: string; mime: string } | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return { extension: 'jpg', mime: 'image/jpeg' };
  }

  if (
    bytes.length >= 8 &&
    bytes.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    )
  ) {
    return { extension: 'png', mime: 'image/png' };
  }

  if (
    bytes.length >= 12 &&
    bytes.toString('ascii', 0, 4) === 'RIFF' &&
    bytes.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { extension: 'webp', mime: 'image/webp' };
  }

  return null;
}

export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) {
      return response({ error: 'Origin not allowed' }, 403);
    }

    const user = await currentUser();

    if (!user) {
      return response({ error: 'Sign in required' }, 401);
    }

    if (!['Admin', 'Editor'].includes(user.role)) {
      return response({ error: 'Editor access required' }, 403);
    }

    // Supports OIDC and legacy token authentication.
    if (
      !process.env.BLOB_STORE_ID &&
      !process.env.BLOB_READ_WRITE_TOKEN
    ) {
      return response(
        { error: 'Blob store is not connected to this environment.' },
        503
      );
    }

    const form = await req.formData();
    const file = form.get('file');

    if (!(file instanceof File)) {
      return response({ error: 'Select a photo.' }, 400);
    }

    if (file.size < 1 || file.size > MAX_BYTES) {
      return response(
        { error: 'Image must be smaller than 2 MB.' },
        413
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const actual = imageType(bytes);

    if (!actual || file.type !== actual.mime) {
      return response(
        { error: 'Only real JPG, PNG or WebP images are supported.' },
        400
      );
    }

    const uploaded = await put(
      `games/${randomUUID()}.${actual.extension}`,
      bytes,
      {
        access: 'public',
        contentType: actual.mime,
        addRandomSuffix: false,
      }
    );

    return response({ url: uploaded.url });
  } catch (error) {
    console.error('Cover upload failed:', error);
    return response(
      { error: 'Unable to upload cover. Try again.' },
      500
    );
  }
}
