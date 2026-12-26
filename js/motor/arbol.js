// Árboles B+ y B* con el criterio de la cátedra. Cada operación devuelve pasos con una foto del árbol.
let uid = 0;
export function crear(spec) {
  if (Array.isArray(spec)) return { id: 'n' + uid++, k: [...spec], h: null };
  return { id: 'n' + uid++, k: [...spec.k], h: spec.h.map(crear) };
}
export const clonar = n => ({ id: n.id, k: [...n.k], h: n.h ? n.h.map(clonar) : null });
export const texto = n => n.h ? `[${n.k.join('|')}](${n.h.map(texto).join(' ')})` : `[${n.k.join(' ')}]`;
export const maximo = M => M - 1;
export const minimo = M => Math.floor(M / 2) - 1;          // [M/2] - 1, parte entera (orden 5 → 1)
export const minimoEstrella = M => Math.floor(2 * M / 3) - 1; // [(2/3)M] - 1
const caja = k => `<b class="nd">${k.length ? k.join(' ') : 'vacío'}</b>`;

function camino(raiz, x) {
  const c = [{ n: raiz, i: -1 }];
  let n = raiz;
  while (n.h) {
    let i = 0;
    while (i < n.k.length && x >= n.k[i]) i++;
    n = n.h[i];
    c.push({ n, i });
  }
  return c;
}
function guia(c, x) {
  return c.slice(0, -1).map(({ n }) => {
    const i = n.k.filter(s => x >= s).length;
    if (n.k.includes(x)) return `en ${caja(n.k)} el ${x} es igual a un separador: bajo por su derecha`;
    if (i === 0) return `en ${caja(n.k)}, ${x} es menor que ${n.k[0]}: bajo por la izquierda`;
    if (i === n.k.length) return `en ${caja(n.k)}, ${x} es mayor que ${n.k[i - 1]}: bajo por la derecha`;
    return `en ${caja(n.k)}, ${x} está entre ${n.k[i - 1]} y ${n.k[i]}`;
  }).join('; ');
}

class Traza {
  constructor(raiz, M) { this.raiz = raiz; this.M = M; this.pasos = []; }
  foto(tipo, txt, foco = [], extra = {}) {
    this.pasos.push({ tipo, txt, foco: foco.map(n => n.id), arbol: clonar(this.raiz), ...extra });
  }
}

export function insertar(raiz, M, x) {
  const t = new Traza(clonar(raiz), M);
  const c = camino(t.raiz, x);
  const hoja = c.at(-1).n, max = maximo(M);
  t.foto('buscar', `<b>+${x}</b>. Busco la hoja: ${guia(c, x) || 'la raíz es la única hoja'}. Llego a ${caja(hoja.k)}.`, c.map(p => p.n), { op: '+' + x });
  if (hoja.k.includes(x)) { t.foto('repetida', `El ${x} ya está en la hoja: la clave no se repite.`, [hoja]); return t; }
  hoja.k.push(x); hoja.k.sort((a, b) => a - b);
  if (hoja.k.length <= max) {
    t.foto('entra', `La hoja tiene lugar (máximo ${max}). Entra directo: ${caja(hoja.k)}.`, [hoja], { decide: true });
    return t;
  }
  t.foto('overflow', `<b>Overflow</b>: quedan ${hoja.k.length} claves y el máximo es ${max}. Hay que partir la hoja.`, [hoja], { decide: true });
  let nivel = c.length - 1, n = hoja;
  while (n.k.length > max) {
    const corte = Math.floor(n.k.length / 2);
    const der = { id: 'n' + uid++, k: [], h: null };
    let sube, msg;
    if (!n.h) {
      der.k = n.k.splice(corte); sube = der.k[0];
      msg = `Parto la hoja: ${caja(n.k)} y ${caja(der.k)}. Sube una <b>copia</b> del ${sube} (la primera clave de la hoja derecha). El ${sube} sigue en la hoja.`;
    } else {
      der.k = n.k.splice(corte + 1); sube = n.k.pop(); der.h = n.h.splice(corte + 1);
      msg = `El nodo interno también se pasó del máximo. Se parte como en un árbol B: ${caja(n.k)}, <b>sube el ${sube} sin dejar copia</b>, y ${caja(der.k)}.`;
    }
    if (nivel === 0) {
      t.raiz = { id: 'n' + uid++, k: [sube], h: [n, der] };
      t.foto('raiz', msg + ` Como partí la raíz, aparece una raíz nueva ${caja([sube])} y el árbol crece un nivel.`, [n, der, t.raiz]);
      return t;
    }
    const padre = c[nivel - 1].n, i = padre.h.indexOf(n);
    padre.k.splice(i, 0, sube); padre.h.splice(i + 1, 0, der);
    const pasa = padre.k.length > max;
    t.foto('parte', msg + (pasa ? ` Ahora ${caja(padre.k)} tiene ${padre.k.length} claves: overflow arriba.` : ` En ${caja(padre.k)} entra, así que terminé.`), [n, der, padre]);
    n = padre; nivel--;
  }
  return t;
}

export function eliminar(raiz, M, x) {
  const t = new Traza(clonar(raiz), M);
  const c = camino(t.raiz, x), hoja = c.at(-1).n, min = minimo(M);
  const sep = c.slice(0, -1).some(p => p.n.k.includes(x));
  t.foto('buscar', `<b>−${x}</b>. Bajo siempre hasta la hoja: ${guia(c, x) || 'la raíz es la única hoja'}. Llego a ${caja(hoja.k)}.`, c.map(p => p.n), { op: '−' + x });
  if (!hoja.k.includes(x)) {
    t.foto('noexiste', sep
      ? `El ${x} <b>no está en la hoja</b>: arriba aparece solo como separador. En un B+ las claves viven en las hojas, así que no hay nada que borrar y el árbol no cambia.`
      : `El ${x} no está en la hoja, así que no existe en el árbol. No cambia nada.`, [hoja], { decide: true });
    return t;
  }
  hoja.k.splice(hoja.k.indexOf(x), 1);
  if (c.length === 1 || hoja.k.length >= min) {
    t.foto('sale', `Lo borro de la hoja: queda ${caja(hoja.k)}, ${hoja.k.length} ${hoja.k.length === 1 ? 'clave' : 'claves'}, cumple el mínimo (${min}).` + (sep ? ` El ${x} de arriba <b>se deja</b>: como separador sigue siendo válido.` : ''), [hoja], { decide: true });
    return t;
  }
  t.foto('underflow', `<b>Underflow</b>: la hoja queda ${caja(hoja.k)} y el mínimo es ${min}. Miro a los hermanos (hijos del mismo padre): primero el derecho, después el izquierdo.`, [hoja]);
  let n = hoja, nivel = c.length - 1;
  while (nivel > 0 && n.k.length < min) {
    const p = c[nivel - 1].n, i = p.h.indexOf(n), der = p.h[i + 1], izq = p.h[i - 1];
    const porque = [];
    if (der && der.k.length > min) {
      const viejo = p.k[i]; let msg;
      if (!n.h) {
        const d = der.k.shift(); n.k.push(d); p.k[i] = der.k[0];
        msg = `El hermano derecho tiene de sobra: <b>me presta el ${d}</b>. Quedan ${caja(n.k)} y ${caja(der.k)}. El separador ${viejo} pasa a ser ${p.k[i]}, la primera clave del nodo derecho.`;
      } else {
        n.k.push(viejo); p.k[i] = der.k.shift(); n.h.push(der.h.shift());
        msg = `El hermano derecho tiene de sobra: <b>redistribuyo</b>. Baja el ${viejo} del padre, sube el ${p.k[i]}, y el primer hijo del hermano pasa a colgar de ${caja(n.k)}.`;
      }
      t.foto('prestaDer', msg, [n, der, p], { decide: true });
      return t;
    }
    porque.push(der ? `el derecho ${caja(der.k)} está en el mínimo` : 'no tiene hermano derecho');
    if (izq && izq.k.length > min) {
      const viejo = p.k[i - 1]; let msg;
      if (!n.h) {
        const d = izq.k.pop(); n.k.unshift(d); p.k[i - 1] = d;
        msg = `Primero, ${porque[0]}. El izquierdo tiene de sobra: <b>me presta el ${d}</b>. Quedan ${caja(izq.k)} y ${caja(n.k)}. El separador ${viejo} pasa a ser ${d}.`;
      } else {
        n.k.unshift(viejo); p.k[i - 1] = izq.k.pop(); n.h.unshift(izq.h.pop());
        msg = `Primero, ${porque[0]}. El izquierdo tiene de sobra: <b>redistribuyo</b>. Baja el ${viejo}, sube el ${p.k[i - 1]}, y el último hijo del hermano pasa a ${caja(n.k)}.`;
      }
      t.foto('prestaIzq', msg, [n, izq, p], { decide: true });
      return t;
    }
    porque.push(izq ? `el izquierdo ${caja(izq.k)} está en el mínimo` : 'no tiene hermano izquierdo');
    const conDer = !!der, a = conDer ? n : izq, b = conDer ? der : n, j = conDer ? i : i - 1;
    const s = p.k.splice(j, 1)[0]; p.h.splice(j + 1, 1);
    let msg = `Nadie puede prestar (${porque.join('; ')}). <b>Concateno con el ${conDer ? 'derecho' : 'izquierdo'}</b>: `;
    if (!a.h) { a.k.push(...b.k); msg += `${caja(a.k)}. En hojas, el separador ${s} del padre se elimina.`; }
    else { a.k.push(s, ...b.k); a.h.push(...b.h); msg += `como son nodos internos, el ${s} del padre <b>baja</b> y forma parte del nodo nuevo ${caja(a.k)}.`; }
    if (nivel === 1 && p.k.length === 0) {
      t.raiz = a;
      t.foto('raizCae', msg + ' La raíz quedó vacía y desaparece: el árbol baja un nivel.', [a], { decide: true, decideComo: conDer ? 'concatDer' : 'concatIzq' });
      return t;
    }
    const mal = nivel - 1 > 0 && p.k.length < min;
    t.foto(conDer ? 'concatDer' : 'concatIzq', msg + (mal ? ` El padre queda ${caja(p.k)}: <b>underflow arriba</b>, sigo.` : ` El padre queda ${caja(p.k)}, está bien.`), [a, p], { decide: true });
    n = p; nivel--;
  }
  return t;
}

export function insertarEstrella(raiz, M, x) { // política a derecha
  const t = new Traza(clonar(raiz), M), max = maximo(M), min = minimoEstrella(M);
  const c = camino(t.raiz, x), hoja = c.at(-1).n;
  t.foto('buscar', `<b>+${x}</b>. Busco la hoja: ${guia(c, x)}. Llego a ${caja(hoja.k)}.`, c.map(p => p.n), { op: '+' + x });
  hoja.k.push(x); hoja.k.sort((a, b) => a - b);
  if (hoja.k.length <= max) { t.foto('entra', `Hay lugar: ${caja(hoja.k)}.`, [hoja]); return t; }
  t.foto('overflow', `<b>Overflow</b>: ${hoja.k.length} claves, máximo ${max}. En un B*, antes de partir miro al hermano que dice la política.`, [hoja]);
  let n = hoja, nivel = c.length - 1;
  while (n.k.length > max) {
    if (nivel === 0) {
      const m = Math.floor(n.k.length / 2), der = { id: 'n' + uid++, k: n.k.splice(m + 1), h: n.h ? n.h.splice(m + 1) : null }, s = n.k.pop();
      t.raiz = { id: 'n' + uid++, k: [s], h: [n, der] };
      t.foto('raiz', `La raíz no tiene hermanos: se parte como en un árbol B. Sube el ${s}.`, [n, der, t.raiz]);
      return t;
    }
    const p = c[nivel - 1].n, i = p.h.indexOf(n), der = p.h[i + 1], izq = p.h[i - 1], her = der || izq, esDer = !!der;
    const intro = esDer ? `Miro el hermano derecho ${caja(her.k)}` : `No hay hermano derecho; por excepción miro el izquierdo ${caja(her.k)}`;
    if (her.k.length < max) {
      if (esDer) { const b = p.k[i]; her.k.unshift(b); p.k[i] = n.k.pop(); if (n.h) her.h.unshift(n.h.pop());
        t.foto('redistribuye', `${intro}: tiene lugar. <b>Redistribuyo</b>: baja el ${b}, sube el ${p.k[i]}.`, [n, her, p]); }
      else { const b = p.k[i - 1]; her.k.push(b); p.k[i - 1] = n.k.shift(); if (n.h) her.h.push(n.h.shift());
        t.foto('redistribuye', `${intro}: tiene lugar. <b>Redistribuyo</b>: baja el ${b} al hermano, sube el ${p.k[i - 1]}${n.h ? ', y el primer hijo pasa al hermano' : ''}.`, [n, her, p]); }
      return t;
    }
    const a = esDer ? n : her, b = esDer ? her : n, j = esDer ? i : i - 1;
    const seq = [...a.k, p.k[j], ...b.k], hijos = a.h ? [...a.h, ...b.h] : null;
    a.k = seq.slice(0, min); const s1 = seq[min]; b.k = seq.slice(min + 1, 2 * min + 1); const s2 = seq[2 * min + 1];
    const nuevo = { id: 'n' + uid++, k: seq.slice(2 * min + 2), h: null };
    if (hijos) { a.h = hijos.slice(0, min + 1); b.h = hijos.slice(min + 1, 2 * min + 2); nuevo.h = hijos.slice(2 * min + 2); }
    p.k.splice(j, 1, s1, s2); p.h.splice(j + 2, 0, nuevo);
    t.foto('dosEnTres', `${intro}: también está lleno. <b>Parto 2 nodos en 3</b>. Secuencia con el separador incluido: ${seq.join(' ')}. Con mínimo ${min}: ${caja(a.k)}, sube ${s1}, ${caja(b.k)}, sube ${s2}, ${caja(nuevo.k)}.` + (p.k.length > max ? ` El padre queda ${caja(p.k)}: overflow arriba.` : ''), [a, b, nuevo, p]);
    n = p; nivel--;
  }
  return t;
}

export function secuencia(spec, M, ops, estrella) {
  let raiz = crear(spec);
  const pasos = [{ tipo: 'inicio', txt: 'Árbol del enunciado. Antes de empezar, anotá máximo y mínimo de claves.', foco: [], arbol: clonar(raiz) }];
  for (const o of ops) {
    const t = estrella ? insertarEstrella(raiz, M, o) : o > 0 ? insertar(raiz, M, o) : eliminar(raiz, M, -o);
    pasos.push(...t.pasos); raiz = t.raiz;
  }
  return { pasos, final: raiz };
}
