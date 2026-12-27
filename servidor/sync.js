// Lógica del servidor, separada del almacenamiento para poder probarla.
import { createHash } from 'node:crypto'; import { limpiar, unir, canon } from '../js/union.js';
const resp = (d, status = 200) => Response.json(d, { status, headers: { 'cache-control': 'no-store' } });
export const manejador = ({ leer, escribir, esConflicto }) => async req => {
  const clave = /^Bearer ([\w-]{22})$/.exec(req.headers.get('authorization') || '')?.[1]; if (!clave) return resp({ error: 'clave' }, 401);
  if (!/^application\/json/.test(req.headers.get('content-type') || '')) return resp({ error: 'formato' }, 415);
  let o; try { const t = await req.text(); if (t.length > 3e5) return resp({ error: 'tamaño' }, 413); o = JSON.parse(t); } catch { return resp({ error: 'formato' }, 400); }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return resp({ error: 'formato' }, 400);
  const ruta = `avance/${createHash('sha256').update(clave).digest('hex')}.json`, mio = limpiar(o); // la clave nunca se guarda
  try {
    for (let i = 0; i < 5; i++) {
      const g = await leer(ruta), viejo = g ? limpiar(g.datos) : null, u = viejo ? unir(viejo, mio) : mio; if (viejo && canon(viejo) === canon(u)) return resp({ avance: u });
      try { await escribir(ruta, JSON.stringify(u), g?.etag); return resp({ avance: u }); } catch (e) { if (!esConflicto(e)) throw e; await new Promise(r => setTimeout(r, 60 + Math.random() * 200)); }
    }
    return resp({ error: 'ocupado' }, 503);
  } catch (e) { console.error('avance', e?.name, e?.message); return resp({ error: 'almacenamiento' }, 503); }
};
