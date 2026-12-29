import { readMedia } from '../../../core/images.js';

export async function GET(request, { params }) {
  const { file } = await params;
  const data = await readMedia(file);
  if (!data) return new Response('Not found', { status: 404 });
  return new Response(data, { headers: {
    'Content-Type': file.endsWith('.jpg') ? 'image/jpeg' : 'image/webp',
    'Cache-Control': 'public, max-age=31536000, immutable', // a new upload always gets a new name
  } });
}
