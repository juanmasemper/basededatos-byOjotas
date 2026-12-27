import { get, put, BlobPreconditionFailedError } from '@vercel/blob'; import { manejador } from '../servidor/sync.js';
export const POST = manejador({
  async leer(ruta) { const r = await get(ruta, { access: 'private', useCache: false }); return r?.statusCode === 200 ? { datos: await new Response(r.stream).json(), etag: r.blob.etag } : null; },
  escribir: (ruta, txt, etag) => put(ruta, txt, { access: 'private', contentType: 'application/json', ...(etag ? { allowOverwrite: true, ifMatch: etag } : {}) }),
  esConflicto: e => e instanceof BlobPreconditionFailedError || /already exists/i.test(e?.message || '')
});
