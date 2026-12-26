import assert from 'node:assert/strict';
import * as A from '../js/motor/arbol.js'; import * as H from '../js/motor/hash.js'; import * as T from '../js/motor/transac.js';
import { ejecutar, comparar } from '../js/motor/algebra.js'; import { CONSULTAS, base, solTexto } from '../js/contenido/consultas.js';
const fin = (s, M, o, e) => A.texto(A.secuencia(s, M, o, e).final);
const I = (k, ...h) => ({ k, h });
const S = (a, b) => (assert.equal(a, b), console.log('ok', b));
// Árboles contra las resoluciones de la cátedra y los resúmenes
S(fin(I([10,35,60,78,90],[2,4,6,7,9],[10,14,18],[35,40,44,55,58],[60,63,68],[78,85],[90,96]),6,[50]), '[60]([10|35|50]([2 4 6 7 9] [10 14 18] [35 40 44] [50 55 58]) [78|90]([60 63 68] [78 85] [90 96]))');
S(fin(I([10,35,60,78,90],[2,4,6,7,9],[10,14,18],[35,40,44,55,58],[60,63],[78,85,88],[90,96]),6,[-78,-63,-88]), '[10|35|58|78]([2 4 6 7 9] [10 14 18] [35 40 44 55] [58 60] [85 90 96])');
const abrA = I([25,60,85,90],[10,12,14],[31,35,40,49],[65,68,70,75,77],[85,89],[95,99]);
S(fin(abrA,6,[55,60,42]), '[70]([25|42|60]([10 12 14] [31 35 40] [42 49 55] [60 65 68]) [85|90]([70 75 77] [85 89] [95 99]))');
const abrB = I([72], I([30,50],[10,20],[30,40,48],[50,60]), I([80,95,100,135],[75,76,78],[80,85],[95,99],[110,120],[140,150]));
S(fin(abrB,6,[-30,-99,-72,-60]), '[80]([30|72]([10 20] [40 48 50] [75 76 78]) [95|135]([80 85] [95 110 120] [140 150]))');
const nov = I([75], I([10,25,40,50,65],[4,8],[10,12,17,20,22],[25,28],[40,42],[50,51],[65,71,73]), I([85,99],[75,77,78,81,83],[85,90],[99,111]));
S(fin(nov,6,[80,19,-85,-90,-75,-77]), '[40]([10|19|25]([4 8] [10 12 17] [19 20 22] [25 28]) [50|65|75|83]([40 42] [50 51] [65 71 73] [78 80 81] [83 99 111]))');
S(fin(I([45], I([20,30],[5,10],[20,25],[30,35,38]), I([55,70],[45,50],[55,65],[75,79])),6,[-55]), '[20|30|45|55]([5 10] [20 25] [30 35 38] [45 50] [65 75 79])');
S(fin(I([45], I([20,30],[5,10],[20,25],[30,35,38]), I([55,70,85],[45,50],[55,65],[75,79],[88,90,95])),6,[-79,-20,-45]), '[45]([20|35]([5 10] [25 30] [35 38]) [70|90]([50 55 65] [75 88] [90 95]))');
S(fin(I([10,20,50,70,90],[5,8],[10,15],[22,24,30,45,48],[50,55],[70,78],[92,100]),6,[40]), '[50]([10|20|40]([5 8] [10 15] [22 24 30] [40 45 48]) [70|90]([50 55] [70 78] [92 100]))');
S(fin(I([20,35,55,70],[5,10,16,19],[22,24,28],[38,40],[55,58],[75]),5,[-75,18]), '[35]([16|20]([5 10] [16 18 19] [22 24 28]) [55|58]([38 40] [55] [58]))');
// B*: P1 2023 (nota 10) ej. 5 cae en el mismo caso de propagación
const est = I([55], I([9,30,45],[2,4,5],[10,20,25],[32,35,40],[47,49,50]), I([75,90,115,140,155],[60,65,70],[80,82,84,86,88],[91,93,95,100,105],[117,120,122],[141,150,152],[160,170,180]));
S(fin(est,6,[85],true), '[75]([9|30|45|55]([2 4 5] [10 20 25] [32 35 40] [47 49 50] [60 65 70]) [85|91|115|140|155]([80 82 84] [86 88 90] [93 95 100 105] [117 120 122] [141 150 152] [160 170 180]))');
S(fin(I([60,70,80,90],[53,55],[62,65],[72,75,77,79],[82,84,86,88],[92,95]),5,[76],true), '[76]([60|70]([53 55] [62 65] [72 75]) [80|90]([77 79] [82 84 86 88] [92 95]))');
S(fin(I([40,75], I([20],[10],[30,35]), I([50],[40],[55]), I([85],[75,80],[90])),5,[-40]), '[40]([20]([10] [30 35]) [75|85]([55] [75 80] [90]))');
// Invariantes al azar
for (let v = 0; v < 400; v++) { const M = 4 + v % 3; let r = A.crear([]); const s = new Set();
  for (let j = 0; j < 60; j++) { const x = 1 + Math.floor(Math.random() * 60), del = Math.random() < .45; r = (del ? A.eliminar : A.insertar)(r, M, x).raiz; del ? s.delete(x) : s.add(x);
    const h = []; const ver = (n, lo, hi, d, raiz) => { assert(n.k.length <= M - 1); if (!raiz) assert(n.k.length >= A.minimo(M)); n.k.forEach(k => assert(k >= lo && k < hi)); if (!n.h) { h.push([d, ...n.k]); return; } assert.equal(n.h.length, n.k.length + 1); n.h.forEach((c, i) => ver(c, i ? n.k[i-1] : lo, n.k[i] ?? hi, d + 1)); }; ver(r, -1, 999, 0, true);
    assert.equal(new Set(h.map(z => z[0])).size, 1); assert.deepEqual(h.flatMap(z => z.slice(1)), [...s].sort((a, b) => a - b)); } }
console.log('ok invariantes B+');
// Extensible
const ver = e => Object.fromEntries(e.dir.map((d, i) => [H.bits(i, e.g), e.cub[d].l + ':' + e.cub[d].k.join(',')]));
let H1 = { ANA: '00001010', EMA: '00000111', JOSE: '00001011', RAUL: '00101000', LUIS: '11110011', SARA: '00110000' };
assert.deepEqual(ver(H.secuenciaExt(H.conUnBit(['ANA','RAUL'],['EMA','JOSE']), H1, ['LUIS','SARA']).final), { '000':'2:RAUL,SARA','001':'2:','010':'2:ANA','011':'3:JOSE,LUIS','100':'2:RAUL,SARA','101':'2:','110':'2:ANA','111':'3:EMA' });
console.log('ok extensible = P1 2023 corregido con 10');
H1 = { ANA: '00001000', EMA: '00000111', JOSE: '00001011', RAUL: '00101100', LUIS: '11110000', SARA: '00110011' };
console.log('2026', ver(H.secuenciaExt(H.conUnBit(['ANA','RAUL'],['EMA','JOSE']), H1, ['LUIS','SARA']).final));
const H2 = { Carlos:'11001011', Marta:'01101110', Carmen:'10001001', Irma:'11111011', Lía:'00000011', Sol:'00101000', Lena:'10011001', Rita:'01011011', Tomy:'01101010' };
const o24 = H.secuenciaExt(H.vacio(), H2, Object.keys(H2)); console.log('oct24 profundidad', o24.final.g, o24.final.cub);
const d = H.doble(7,[45,20,23,959],45); console.log(d.map(p=>p.txt.replace(/<.*?>/g,'')).slice(-6));
// Transacciones: abril 2026 con A=30 B=50 C=10
const tx = ['r(A); B := A * 4; w(B)','r(C); r(A); r(B); C := C + B + A; w(C)','A := 10; w(A); r(B); B := B - A; w(B)'].map(T.leerTx), ini = { A: 30, B: 50, C: 10 };
const esp = { '012':[10,110,160],'021':[10,110,130],'102':[10,110,90],'120':[10,40,90],'201':[10,40,60],'210':[10,40,60] };
for (const p of T.permutaciones([0,1,2])) assert.deepEqual(Object.values(T.correr(tx, T.ordenSerie(tx,p), ini).bd), esp[p.join('')]); console.log('ok 6 series');
const oct = ['r(X); r(Y); X := X * Y; w(X); COMMIT','r(Z); r(X); Z := Z + X; w(Z); r(H)','r(Y); r(Z); Z := Z - Y'].map(T.leerTx);
const b = T.bitacora(oct,[0,0,1,0,2,0,0,1,1,1,2,1,2],{X:10,Y:20,Z:50,H:40}); assert.deepEqual(b.final,{X:200,Y:20,Z:50,H:40}); assert.equal(b.alFallo.Z,250); console.log('ok bitácora', b.log.map(l=>l.s).join(' '));
// Álgebra: cada solución contra una verificación independiente en JS, sobre 400 bases
const cols = (t, B) => { const r = B[t]; return r.f.map(f => Object.fromEntries(r.at.map((a, i) => [a.n, f[i]]))); };
const uniq = a => [...new Set(a)], set = a => JSON.stringify(uniq(a.map(x => JSON.stringify(x))).sort());
const unic = (pares, conj) => uniq(pares.map(p => p[0])).filter(s => { const m = pares.filter(p => p[0] === s).map(p => p[1]); return conj.every(c => m.includes(c)) && m.every(x => conj.includes(x)); });
const bco = (L, f) => B => { const cc = cols('Cuentas_clientes', B), m = cols('Movimientos', B), s = cols('Sucursales', B).filter(x => x.localidad === L).map(x => x.nroSucursal); const u = unic(cc.flatMap(c => m.filter(x => x.nroCuenta === c.nroCuenta).map(x => [c.nroCliente, x.nroSucursal])), s); return cols('Clientes', B).filter(c => u.includes(c.nroCliente)).map(f); };
const comp = n => B => { const c = cols('Cuentas', B), cc = cols('Cuentas_clientes', B), r = c.find(x => x.nroCuenta === n).saldo; return c.filter(x => x.saldo > r && cc.filter(y => y.nroCuenta === x.nroCuenta).length > 1).map(x => [x.nroCuenta, x.fechaApertura]); };
const neg = (suj, cond, post) => B => { const F = cols('Factura', B), D = cols('DetalleFactura', B), r = F.find(f => f.idFactura === 1234).fecha; return unic(F.filter(f => !post || f.fecha > r).flatMap(f => D.filter(d => d.idFactura === f.idFactura).map(d => [f[suj], d.idArticulo])), cols('Articulo', B).filter(cond).map(a => a.idArticulo)).map(x => [x]); };
const env = provs => B => { const E = cols('Envíos', B), D = cols('DetalleEnvío', B); return unic(E.flatMap(e => D.filter(d => d.idEnvío === e.idEnvío).map(d => [e.idCliente, d.idProducto])), cols('Productos', B).filter(p => provs.includes(p.idProveedor)).map(p => p.idProducto)).map(x => [x]); };
const solo = (n, ok) => B => { const E = cols('Envíos', B), D = cols('DetalleEnvío', B), r = E.find(e => e.idEnvío === n); return uniq(D.map(d => d.idProducto)).filter(p => D.filter(d => d.idProducto === p).every(d => ok(E.find(e => e.idEnvío === d.idEnvío), r))).map(x => [x]); };
const ind = {
  abr26a: bco('Mar del Plata', c => [c.dni, c.apellido, c.nombre]), sep26a: bco('Balcarce', c => [c.dni]), oct26b: bco('Rosario', c => [c.dni]), sep26b: comp(2222), oct26a: comp(1234),
  abr26b: B => { const c = cols('Cuentas', B), r = c.find(x => x.nroCuenta === 1111).saldo; return c.filter(x => x.saldo > r && cols('Movimientos', B).some(m => m.nroCuenta === x.nroCuenta && m.tipo === 'TTT')).map(x => [x.nroCuenta, x.fechaApertura]); },
  mar26a: neg('idCliente', a => a.marca === 'Mi Marca'), dic25a: neg('idEmpleado', a => a.rubro === 'RRR'), oct25a: neg('idEmpleado', a => a.marca === 'MMM', true),
  nov24a: B => { const q = cols('Alquiler', B), r = q.find(x => x.idAlquiler === 1111).montoTotal; return q.filter(x => x.montoTotal > r && x.fechaAlquiler >= '2023-12-21' && x.fechaAlquiler <= '2024-03-20').map(x => [x.idAlquiler]); },
  nov24b: B => unic(cols('Alquiler', B).flatMap(q => cols('Articulos_alquilados', B).filter(a => a.idAlquiler === q.idAlquiler).map(a => [q.nroCliente, a.nroArtículo])), cols('Articulo', B).filter(a => a.idCat < 30).map(a => a.nroArtículo)).map(x => [x]),
  oct24b: env([123, 456]), sep24a: env(['PA', 'PB']), oct24a: solo(22222, (e, r) => e.cod_destino > r.cod_destino), sep24b: solo(12345, (e, r) => e.fechaSalida < r.fechaSalida) };
for (const [id, c] of Object.entries(CONSULTAS)) { let con = 0, dist = new Set();
  for (let s = 1; s <= 400; s++) { const B = base(c.esq, s), R = ejecutar(solTexto(c), B);
    if (ind[id]) { assert.equal(set(R.res.f), set(ind[id](B)), id + ' semilla ' + s); if (R.res.f.length) con++; }
    else if (id === 'mar26b') { const v = cols('Articulo', B), r = v.find(a => a.idArticulo === 123).rubro; assert.equal(set(R.env.Articulo.f), set(v.map(a => [a.idArticulo, a.nombreArticulo, a.marca, a.marca === 'MMM' ? r : a.rubro, a.precioUnitario]))); con++; }
    else if (id === 'dic25b') { const m = cols('Articulo', B).find(a => a.idArticulo === 100).marca; assert.equal(set(R.env.Articulo.f), set([...B.Articulo.f, [1234, 'XXX', m, 'RRR', 123.4]])); con++; }
    else if (id === 'oct25b') { const F = cols('Factura', B); assert.equal(set(R.env.Factura.f), set([...B.Factura.f, [3333, 1, F.find(f => f.idFactura === 3000).idEmpleado, '2026-12-01']])); assert.equal(set(R.env.DetalleFactura.f), set([...B.DetalleFactura.f, [3333, 15, 4, 10], [3333, 20, 3, 20]])); con++; }
    else assert.fail(id); }
  // ¿las 60 bases del corrector detectan los errores clásicos?
  let mal = 0; const t = solTexto(c).replace(/− Fuera/, '').replace('∧ nroCliente ≠ nroCliente2', '').replace('≤ codRef', '< codRef').replace('≥ fechaRef', '> fechaRef').replace('> montoRef', '≥ montoRef');
  if (t !== solTexto(c)) { for (let s = 1; s <= 60; s++) if (comparar(t, solTexto(c), base(c.esq, s), c.tablas)) mal++; assert(mal > 0, id + ' no detecta'); }
  console.log('ok', id.padEnd(7), 'no vacías', con + '/400', 'detecta error clásico en', mal + '/60'); }
// Enunciados generados: corren sin error, dan resultados y coinciden con una verificación por fuerza bruta
const { nueva } = await import('../js/contenido/generador.js'); const pat = {}; const distintos = new Set();
for (let n = 0; n < 180; n++) { const c = CONSULTAS[nueva(n)]; distintos.add(c.pide); let con = 0; const cuerpo = x => x.sol.map(p => p.s.replace(/^[^←]*←/, '')).join(); for (const [id, r] of Object.entries(CONSULTAS)) if (!/^g\d/.test(id)) assert.notEqual(cuerpo(r), cuerpo(c), 'repite ' + id);
  for (let s = 1; s <= 60; s++) { const B = base(c.esq, s), R = ejecutar(solTexto(c), B); if (R.res.f.length) con++; const P = c.pide;
    let e = null; const ids = f => f.map(x => [x]);
    if (/negocio/.test(c.esq) && /únicamente/.test(P)) { const ms = [...P.matchAll(/marca "([^"]+)"/g)].map(x => x[1]), ru = P.match(/rubro "([^"]+)"/)?.[1]; e = neg(/clientes/.test(P) ? 'idCliente' : 'idEmpleado', a => ru ? a.rubro === ru : ms.includes(a.marca))(B); }
    else if (c.esq === 'envios' && /únicamente/.test(P)) { const p = P.match(/proveedor (\w+)/)[1]; e = env([/^\d/.test(p) ? +p : p])(B); }
    else if (c.esq === 'alquiler' && /únicamente/.test(P)) { const k = { X: 10, B: 20, C: 30 }[P.match(/categoría "(\w)"/)[1]]; e = ids(unic(cols('Alquiler', B).flatMap(q => cols('Articulos_alquilados', B).filter(a => a.idAlquiler === q.idAlquiler).map(a => [q.nroCliente, a.nroArtículo])), cols('Articulo', B).filter(a => a.idCat === k).map(a => a.nroArtículo))); }
    else if (/todas las sucursales/.test(P)) e = bco(P.match(/"([^"]+)"/)[1], x => /dni y/.test(P) ? [x.dni, x.teléfono] : /apellido/.test(P) ? [x.apellido, x.nombre] : [x.dni])(B);
    else if (/saldo/.test(P)) { const C = cols('Cuentas', B), r = C.find(x => x.nroCuenta === +P.match(/cuenta (\d+)/)[1]).saldo, sup = /superior/.test(P); e = C.filter(x => sup ? x.saldo > r : x.saldo < r).filter(x => { if (/movimientos/.test(P)) return cols('Movimientos', B).some(m => m.nroCuenta === x.nroCuenta && m.tipo === P.match(/"(\w+)"/)[1]); const t = cols('Cuentas_clientes', B).filter(y => y.nroCuenta === x.nroCuenta).length > 1; return /no sean/.test(P) ? !t : t; }).map(x => [x.nroCuenta, /movimientos/.test(P) ? x.fechaApertura : x.saldo]); }
    else if (/todos sus alquileres/.test(P)) { const Q = cols('Alquiler', B), r = Q.find(q => q.idAlquiler === +P.match(/alquiler (\d+)/)[1]).montoTotal, sup = /superior/.test(P); e = ids(uniq(Q.map(q => q.nroCliente)).filter(k => Q.filter(q => q.nroCliente === k).every(q => sup ? q.montoTotal > r : q.montoTotal < r))); }
    else if (/sólo tuvieron/.test(P)) { const E = cols('Envíos', B), r = E.find(q => q.idEnvío === +P.match(/envío (\d+)/)[1]), k = /código/.test(P) ? 'cod_destino' : 'fechaSalida', sup = /superior/.test(P); e = ids(uniq(E.map(q => q.idCliente)).filter(z => E.filter(q => q.idCliente === z).every(q => sup ? q[k] > r[k] : q[k] < r[k]))); }
    else if (/^Dar de alta/.test(P)) assert.equal(R.env.Articulo.f.length, B.Articulo.f.length + 1);
    else if (/^Modificar/.test(P)) { const C = cols('Cuentas', B), r = C.find(x => x.nroCuenta === +P.match(/número (\d+)/)[1]).nroSucursal; assert.equal(set(R.env.Cuentas.f), set(C.map(x => [x.nroCuenta, x.tipo === P.match(/"(\w+)"/)[1] ? r : x.nroSucursal, x.fechaApertura, x.tipo, x.saldo]))); }
    else if (/compró/.test(P)) assert.equal(R.env.DetalleFactura.f.length, B.DetalleFactura.f.length + 2); else assert.fail(P);
    if (e) assert.equal(set(R.res.f), set(e), P + ' semilla ' + s); }
  const k = c.patron + ' ' + c.esq; (pat[k] ??= []).push(con); }
console.log('ok generados:', distintos.size, 'enunciados distintos de 180; no vacías/60 (mínimo por tipo):', Object.fromEntries(Object.entries(pat).map(([k, v]) => [k, Math.min(...v)])));
const D = await import('../js/contenido/datos.js');
for (const [k, d] of Object.entries(D.TXS)) for (const m of ['ser', 'no']) if (d[m]) { const tx = d.t.map(T.leerTx), o = [...d[m]].map(Number), n = tx.length; assert(tx.every((t, i) => o.filter(x => x === i).length === t.length), k + m); const c = T.ciclo(n, T.aristas(T.conflictos(tx, o))); assert.equal(!!c, m === 'no', k + m); assert.equal(T.enBloque(tx, o).length, 0, k + m); }
for (const k of ['oct26', 'promo24']) { const d = D.BITA[k], tx = d.t.map(T.leerTx), o = [...d.o].map(Number); assert(tx.every((t, i) => o.filter(x => x === i).length === t.length), k); const b = T.bitacora(tx, o, d.ini); console.log('bitácora', k, b.log.map(l => l.s).join(' '), JSON.stringify(b.final)); }
