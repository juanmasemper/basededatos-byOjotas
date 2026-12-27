// Sincroniza el avance entre aparatos con una clave privada. Sin internet, todo sigue andando.
import { estado, incorporar, alCambiar } from './estado.js'; import { limpiar, canon } from './union.js';
const K = 'final-bd-sync'; let clave = null, ultimo = null, enCurso = null, tm = null, falla = '', hora = 0, sucio = true; const oyentes = [];
try { clave = localStorage.getItem(K); } catch { /* sin almacenamiento */ }
const valida = c => /^[\w-]{22}$/.test(c || ''); if (!valida(clave)) clave = null;
export const conectado = () => !!clave, alSincronizar = f => oyentes.push(f), esClave = valida, enlace = () => `${location.origin}/#/sync/${clave}`;
export const estadoSync = () => !clave ? '' : falla ? falla : hora ? `Sincronizado a las ${new Date(hora).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false })}.` : 'Conectando…';
const avisar = cambio => oyentes.forEach(f => f(cambio));
export function nuevaClave() { return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
export async function conectar(c) { clave = c; ultimo = null; hora = 0; falla = ''; try { localStorage.setItem(K, c); } catch { /* idem */ } if (enCurso) await enCurso; return sincronizar(); }
export function desconectar() { clave = null; clearTimeout(tm); hora = 0; falla = ''; try { localStorage.removeItem(K); } catch { /* idem */ } }
export function sincronizar(saliendo) {
  if (!clave) return Promise.resolve(false); if (enCurso) { sucio = true; return enCurso; }
  clearTimeout(tm); sucio = false; const c = clave, cuerpo = limpiar(estado), corte = new AbortController(), t = setTimeout(() => corte.abort(), 12000), txt = JSON.stringify(cuerpo);
  return enCurso = (async () => {
    try {
      const r = await fetch('/api/avance', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + c }, body: txt, cache: 'no-store', keepalive: !!saliendo && txt.length < 6e4, signal: saliendo ? undefined : corte.signal });
      if (!r.ok) throw new Error(r.status); const { avance } = await r.json(); if (c !== clave) return false;
      const cambio = incorporar(avance); ultimo = canon(limpiar(avance)); hora = Date.now(); falla = ''; avisar(cambio); return true;
    } catch { if (c === clave) { falla = 'No pude conectarme. Tu avance está guardado en este aparato y se sincroniza cuando vuelva la conexión.'; avisar(false); } return false; }
    finally { clearTimeout(t); enCurso = null; if (sucio && clave) programar(); }
  })();
}
const pendiente = () => clave && canon(limpiar(estado)) !== ultimo;
function programar() { clearTimeout(tm); if (clave) tm = setTimeout(() => pendiente() && sincronizar(), 10000); }
alCambiar(programar); addEventListener('online', () => sincronizar());
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (pendiente()) sincronizar(true); } else if (Date.now() - hora > 20000) sincronizar(); });
addEventListener('storage', e => { if (e.key === K) { clave = valida(e.newValue) ? e.newValue : null; avisar(false); } else if (e.key === 'final-bd-v1' && e.newValue) try { if (incorporar(JSON.parse(e.newValue))) avisar(true); } catch { /* dato ajeno */ } });
