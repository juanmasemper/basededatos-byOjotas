// Dispersión extensible con los bits de derecha a izquierda (criterio del TP y del final 18/10/2024).
export const sufijo = (h, n) => n ? h.slice(-n) : '';
const copia = e => ({ g: e.g, dir: [...e.dir], cub: Object.fromEntries(Object.entries(e.cub).map(([i, c]) => [i, { l: c.l, k: [...c.k] }])), n: e.n });
export const vacio = () => ({ g: 0, dir: [0], cub: { 0: { l: 0, k: [] } }, n: 1 });
export const conUnBit = (a, b) => ({ g: 1, dir: [0, 1], cub: { 0: { l: 1, k: a }, 1: { l: 1, k: b } }, n: 2 });
export const bits = (i, g) => g ? i.toString(2).padStart(g, '0') : '—';
export function insertarExt(e0, H, clave, cap = 2) {
  const e = copia(e0), pasos = [], h = H[clave];
  const foto = (tipo, txt, foco) => pasos.push({ tipo, txt, foco, estado: copia(e), clave });
  const donde = () => e.dir[e.g ? parseInt(sufijo(h, e.g), 2) : 0];
  let c = donde();
  foto('buscar', `<b>${clave}</b> = ${marcar(h, e.g)}. La tabla dice ${e.g}: tomo ${e.g === 0 ? 'ningún bit, hay una sola entrada' : `${e.g} ${e.g === 1 ? 'bit' : 'bits'} de la derecha → <b>${sufijo(h, e.g)}</b>`}.`, c);
  while (e.cub[c].k.length >= cap) {
    const l = e.cub[c].l;
    if (l === e.g) {
      e.dir = [...e.dir, ...e.dir]; e.g++;
      foto('duplica', `La cubeta está llena y su valor (${l}) es <b>igual</b> al de la tabla (${l}): primero <b>duplico la tabla</b>, que pasa a ${e.g} y tiene ${e.dir.length} entradas.`, c);
    } else foto('mismatabla', `La cubeta está llena, pero su valor (${l}) es <b>menor</b> que el de la tabla (${e.g}): alcanza con dividir la cubeta, <b>sin duplicar la tabla</b>.`, c);
    const id = e.n++, viejas = e.cub[c].k;
    e.cub[c] = { l: l + 1, k: [] }; e.cub[id] = { l: l + 1, k: [] };
    e.dir.forEach((d, i) => { if (d === c && (i >> l) & 1) e.dir[i] = id; });
    const uno = x => H[x][H[x].length - 1 - l] === '1';
    viejas.forEach(x => e.cub[uno(x) ? id : c].k.push(x));
    const separa = e.cub[c].k.length && e.cub[id].k.length;
    c = donde();
    const lleno = e.cub[c].k.length >= cap;
    foto('divide', `<b>Divido la cubeta</b>: las dos pasan a valer ${l + 1} y reparto mirando ${l + 1} bits: ${viejas.map(x => `${x} ${marcar(H[x], l + 1)}`).join(', ')}.` + (lleno ? ` ${separa ? '' : 'Fueron todas al mismo lado. '}La cubeta de ${clave} <b>sigue llena</b>: repito.` : ''), c);
  }
  e.cub[c].k.push(clave); e.cub[c].k.sort();
  foto('entra', `Hay lugar: <b>${clave}</b> entra en la cubeta ${sufijo(h, e.cub[c].l) ? `de los que terminan en ${sufijo(h, e.cub[c].l)}` : 'única'}.`, c);
  return { pasos, estado: e };
}
const marcar = (h, n) => n ? `<code>${h.slice(0, -n)}<mark>${h.slice(-n)}</mark></code>` : `<code>${h}</code>`;
export function secuenciaExt(e, H, claves) {
  const pasos = [{ tipo: 'inicio', txt: 'Estado inicial.', foco: null, estado: copia(e) }];
  for (const k of claves) { const r = insertarExt(e, H, k); pasos.push(...r.pasos); e = r.estado; }
  return { pasos, final: e };
}
// Dispersión estática
const primo = n => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return n > 1; };
export const primoSiguiente = n => { let p = 2 * n + 1; while (!primo(p)) p++; return p; };
export const suma = x => [...String(x)].reduce((a, d) => a + +d, 0);
export function doble(n, claves, limite, h2 = x => Math.floor(x / 10)) {
  let tabla = Array(n).fill(null); const pasos = [];
  const foto = (tipo, txt, foco) => pasos.push({ tipo, txt, foco, tabla: [...tabla] });
  const poner = x => {
    const s = suma(x); let d = s % n, msg = `h(${x}) = ${s}${s >= n ? `, ${s} mod ${n} = ${d}` : ''}. `;
    if (tabla[d] !== null) {
      const p = h2(x); msg += `La ${d} está ocupada por ${tabla[d]}: colisión. h2(${x}) = ${p}, desplazamiento. `;
      let vueltas = 0;
      while (tabla[d] !== null && vueltas++ < n) { const v = d; d = (d + p) % n; msg += `(${v} + ${p}) mod ${n} = ${d}${tabla[d] !== null ? ', ocupada. ' : ', libre. '}`; }
      if (tabla[d] !== null) return null;
    } else msg += 'Libre. ';
    tabla[d] = x; return [msg, d];
  };
  foto('inicio', `Tabla vacía de ${n} direcciones, 1 registro cada una. La densidad no puede superar el ${limite} %.`, -1);
  for (const x of claves) {
    let r = poner(x);
    const DE = tabla.filter(v => v !== null).length / n, pct = Math.trunc(DE * 100);
    foto(DE * 100 > limite ? 'supera' : 'entra', `${r[0]}DE = ${tabla.filter(v => v !== null).length}/${n} = ${pct} %.` + (DE * 100 > limite ? ` <b>Supera el ${limite} %: hay que redispersar.</b>` : ' Cumple.'), r[1]);
    if (DE * 100 > limite) {
      const viejos = tabla.filter(v => v !== null), m = n; n = primoSiguiente(n); tabla = Array(n).fill(null);
      foto('nueva', `Duplico: 2 × ${m} = ${2 * m}. Primer primo siguiente: <b>${n}</b>. Tabla nueva de ${n} direcciones.`, -1);
      viejos.forEach(v => { const q = poner(v); foto('mueve', 'Reubico, en el orden de la tabla vieja. ' + q[0], q[1]); });
      const q = viejos.length; foto('listo', `Listo: DE = ${q}/${n} = ${Math.trunc(q / n * 100)} %.`, -1);
    }
  }
  return pasos;
}
