import { rel } from '../motor/algebra.js';
// Generador con semilla: mismas bases para todos, así los errores se pueden reproducir.
export function azar(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const de = (r, a) => a[Math.floor(r() * a.length)];
const sub = (r, a, p) => a.filter(() => r() < p);

export const ESQUEMAS = {
  negocio: {
    titulo: 'Negocio', tablas: {
      Articulo: ['idArticulo*', 'nombreArticulo', 'marca', 'rubro', 'precioUnitario'], Cliente: ['idCliente*', 'dni', 'localidad'],
      Factura: ['idFactura*', 'idCliente', 'idEmpleado', 'fecha'], Empleado: ['idEmpleado*', 'nombre', 'dirección', 'localidad', 'sueldo'],
      DetalleFactura: ['idFactura*', 'idArticulo*', 'cantidad', 'precioUnitario'] },
    gen(r) {
      const marcas = ['MMM', 'Mi Marca', 'ZZ'], arts = [15, 20, 100, 123, 7];
      const A = arts.map((id, i) => [id, 'Art' + id, i < 3 ? marcas[i] : de(r, marcas), i === 0 ? 'RRR' : i === 1 ? 'Bazar' : de(r, ['RRR', 'Bazar']), 10 * (i + 1)]);
      const fechas = ['2025-03-01', '2025-05-10', '2025-08-20', '2025-09-30'];
      const F = [1234, 3000, 1, 2, 3, 4, 5].map(id => [id, de(r, [1, 2, 3]), de(r, [1, 2, 3]), de(r, fechas)]);
      const m1 = de(r, marcas), m2 = de(r, marcas), ru = de(r, ['RRR', 'Bazar']), cual = de(r, [0, 1, 1, 2, 2, 3]); // a veces se compra sólo de un conjunto
      const pool = A.filter(a => cual === 0 || (cual === 1 ? a[2] === m1 : cual === 2 ? a[3] === ru : a[2] === m1 || a[2] === m2));
      const D = F.flatMap(f => { const s = sub(r, r() < .75 ? pool : A, .65); return (s.length ? s : [de(r, A)]).map(a => [f[0], a[0], 1 + Math.floor(r() * 4), a[4]]); });
      return { Articulo: A, Cliente: [[1, 44444444, 'La Plata'], [2, 30111222, 'Berisso'], [3, 28999000, 'Ensenada']], Factura: F, Empleado: [[1, 'Ana', 'C. 1', 'La Plata', 900], [2, 'Beto', 'C. 2', 'Berisso', 800], [3, 'Caro', 'C. 3', 'La Plata', 950]], DetalleFactura: D };
    } },
  banco: {
    titulo: 'Banco', tablas: {
      Clientes: ['nroCliente*', 'dni', 'apellido', 'nombre', 'dirección', 'localidad', 'teléfono'], Cuentas: ['nroCuenta*', 'nroSucursal', 'fechaApertura', 'tipo', 'saldo'],
      Cuentas_clientes: ['nroCuenta*', 'nroCliente*'], Movimientos: ['nroMovimiento*', 'nroCuenta', 'nroSucursal', 'fecha', 'hora', 'tipo', 'monto'],
      Sucursales: ['nroSucursal*', 'nombre', 'dirección', 'localidad', 'teléfono'] },
    gen(r) {
      const L = de(r, ['Rosario', 'Balcarce', 'Mar del Plata']), S = [[1, 'Centro', 'C1', 'Rosario', 1], [2, 'Puerto', 'C2', 'Balcarce', 2], [3, 'Norte', 'C3', 'Mar del Plata', 3], [4, 'Sur', 'C4', L, 4]];
      const ctas = [1111, 2222, 1234, 50, 60], C = ctas.map(n => [n, de(r, [1, 2, 3, 4]), de(r, ['2020-01-05', '2021-06-07', '2022-03-09']), de(r, ['CA', 'TTT']), 100 * (1 + Math.floor(r() * 5))]);
      const CC = ctas.flatMap(n => { const s = sub(r, [1, 2, 3], .4); return (s.length ? s : [de(r, [1, 2, 3])]).map(c => [n, c]); });
      const suc = S.filter(s => s[3] === L).map(s => s[0]); let m = 0;
      const M = ctas.flatMap(n => sub(r, [1, 2, 3], .6).map(() => [++m, n, r() < .85 ? de(r, suc) : de(r, [1, 2, 3, 4]), '2026-02-03', '10:00', de(r, ['TTT', 'DEP']), 500]));
      return { Clientes: [[1, 30111222, 'Paz', 'Ana', 'C. 1', 'Rosario', 11], [2, 28999000, 'Gil', 'Beto', 'C. 2', 'Balcarce', 22], [3, 33444555, 'Sosa', 'Caro', 'C. 3', 'Rosario', 33]], Cuentas: C, Cuentas_clientes: CC, Movimientos: M, Sucursales: S };
    } },
  envios: {
    titulo: 'Envíos', tablas: {
      Proveedores: ['idProveedor*', 'nombre', 'dni', 'localidad'], Productos: ['idProducto*', 'nombre', 'idProveedor', 'rubro'],
      Envíos: ['idEnvío*', 'idCliente', 'fechaSalida', 'fechaEntrega', 'dir_destino', 'cod_destino'], DetalleEnvío: ['idEnvío*', 'idProducto*', 'cantidad'] },
    gen(r) {
      const provs = r() < .5 ? ['PA', 'PB'] : [123, 456], P = [1, 2, 3, 4].map((id, i) => [id, 'Prod' + id, i < 2 ? provs[i] : i === 3 ? 'PC' : de(r, [...provs, 'PC']), 'R']);
      if (provs[0] === 'PA') P.push([5, 'Prod5', 123, 'R'], [6, 'Prod6', 456, 'R']); else P.push([5, 'Prod5', 'PA', 'R'], [6, 'Prod6', 'PB', 'R']);
      const E = [12345, 22222, 1, 2, 3, 4].map(id => [id, de(r, [1, 2, 3]), de(r, ['2024-01-10', '2024-04-15', '2024-07-20']), '2024-09-01', 'C. 1', de(r, [100, 200, 300])]);
      const u = de(r, ['PA', 'PB', 'PC', 123, 456]), solo = r() < .45, pool = P.filter(p => solo ? p[2] === u : provs.includes(p[2])); // a veces, de un solo proveedor
      return { Proveedores: ['PA', 'PB', 'PC', 123, 456].map(p => [p, 'N' + p, 1, 'La Plata']), Productos: P, Envíos: E, DetalleEnvío: E.flatMap(e => { const s = sub(r, r() < .8 ? pool : P, .7); return (s.length ? s : [de(r, P)]).map(p => [e[0], p[0], 1]); }) };
    } },
  alquiler: {
    titulo: 'Alquileres', tablas: {
      Categoria: ['idCat*', 'nombre', 'precioPorDía'], Sucursal: ['nroSucursal*', 'direcciónSucursal', 'teléfonoSucursal'], Articulo: ['nroArtículo*', 'idCat', 'nroSucursal'],
      Cliente: ['nroCliente*', 'nombreCliente', 'direcciónCliente', 'localidad', 'teléfonoCliente'], Alquiler: ['idAlquiler*', 'nroCliente', 'fechaAlquiler', 'fechaDevolución', 'devuelto', 'montoTotal'],
      Articulos_alquilados: ['idAlquiler*', 'nroArtículo*', 'precioAlquilerPorDía'] },
    gen(r) {
      const A = [[1, 10, 1], [2, 20, 1], [3, de(r, [10, 20, 30]), 1], [4, 30, 1]];
      const Q = [1111, 1, 2, 3, 4, 5].map(id => [id, de(r, [1, 2, 3]), de(r, ['2023-11-02', '2023-12-28', '2024-02-10', '2024-06-01']), '2024-07-01', 'S', 100 * (1 + Math.floor(r() * 4))]);
      const c1 = de(r, [10, 20, 30]), pool = A.filter(a => r() < .5 ? a[1] < 30 : a[1] === c1);
      return { Categoria: [[10, 'X', 5], [20, 'B', 6], [30, 'C', 7]], Sucursal: [[1, 'C. 1', 1]], Articulo: A, Cliente: [[1, 'Ana', 'C', 'LP', 1], [2, 'Beto', 'C', 'LP', 2], [3, 'Caro', 'C', 'LP', 3]], Alquiler: Q, Articulos_alquilados: Q.flatMap(q => { const s = sub(r, r() < .8 ? pool : A, .7); return (s.length ? s : [de(r, A)]).map(a => [q[0], a[0], 5]); }) };
    } }
};
export function base(esq, semilla) {
  const E = ESQUEMAS[esq], d = E.gen(azar(semilla));
  return Object.fromEntries(Object.entries(E.tablas).map(([t, at]) => [t, rel(at.map(a => a.replace('*', '')), d[t], t)]));
}

export const V = (s, x) => ({ s, x }); // paso de la solución + por qué
export const CONSULTAS = {
  'abr26a': { esq: 'banco', pide: 'Listar los clientes que realizaron todos sus movimientos en todas las sucursales de la localidad de "Mar del Plata".', patron: 'a3', opc: ['dni'],
    pistas: ['"Todas las sucursales" pide una división. "Todos <b>sus</b> movimientos" pide que no tenga ninguno afuera: una resta.', 'Sujeto: nroCliente. Elemento: nroSucursal. Se conectan con Cuentas_clientes ⋈ Movimientos.', 'La sucursal que importa es la del <b>movimiento</b>, no la de la cuenta.'],
    sol: banco('Mar del Plata', 'π dni, apellido, nombre') },
  'abr26b': { esq: 'banco', pide: 'Listar número de cuenta y fecha de apertura de las cuentas con saldo mayor al de la cuenta 1111 y que tengan movimientos de tipo "TTT".', patron: 'a4',
    pistas: ['"Mayor que el de la cuenta N": sacá el saldo de la 1111, renombralo con ρ y hacé ×.', 'Ojo con Cuentas ⋈ Movimientos directo: comparten también <b>tipo</b> y <b>nroSucursal</b>. Proyectá antes.'],
    sol: [V("Ref ← ρ (saldoRef) (π saldo (σ nroCuenta = 1111 (Cuentas)))", 'El saldo de la 1111: una fila, una columna, con nombre nuevo.'), V("Mayores ← π nroCuenta, fechaApertura (σ saldo > saldoRef (Cuentas × Ref))", 'El × le pega ese saldo a cada cuenta y la σ compara.'), V("ConTTT ← π nroCuenta (σ tipo = 'TTT' (Movimientos))", 'Proyecto a nroCuenta para que el ⋈ que sigue iguale solo eso.'), V("Res ← Mayores ⋈ ConTTT", 'Quedan las que cumplen las dos cosas.')] },
  'sep26a': { esq: 'banco', pide: 'Obtener el dni de los clientes que realizaron todos sus movimientos en todas las sucursales de la localidad de "Balcarce".', patron: 'a3', pistas: ['Es el mismo patrón que abril 2026: división menos los que tienen algo afuera.', 'CS ← π nroCliente, nroSucursal (Cuentas_clientes ⋈ Movimientos) es tu dividendo.'], sol: banco('Balcarce', 'π dni') },
  'sep26b': { esq: 'banco', pide: 'Obtener número de cuenta y fecha de apertura de las cuentas con saldo mayor al de la cuenta 2222 y que sean compartidas.', patron: 'a6', pistas: ['Compartida = aparece con dos clientes distintos en Cuentas_clientes.', 'Cuentas_clientes × una copia renombrada, misma cuenta y distinto cliente.'], sol: compartida(2222) },
  'oct26a': { esq: 'banco', pide: 'Obtener número de cuenta y fecha de apertura de las cuentas con saldo mayor al saldo de la cuenta con número 1234 y que las cuentas sean compartidas.', patron: 'a6', pistas: ['Son dos problemas separados: "mayor que el de N" y "compartidas". Resolvelos por separado y juntalos al final.', 'Para comparar dos filas de la misma tabla: tabla × copia renombrada con ρ.'], sol: compartida(1234) },
  'oct26b': { esq: 'banco', pide: 'Obtener dni de los clientes que realizaron todos sus movimientos en todas las sucursales de la localidad de "Rosario".', patron: 'a3', pistas: ['Dos palabras clave: "todos sus" (resta) y "todas las" (división).', 'Al final, juntá con Clientes para mostrar el dni.'], sol: banco('Rosario', 'π dni') },
  'mar26a': { esq: 'negocio', pide: 'Obtener los id de los clientes que compraron únicamente todos los artículos de la marca "Mi Marca".', patron: 'a3', pistas: ['Primero "todos" (÷). Después sacá a los que compraron algo de otra marca (−).', 'Dividendo: π idCliente, idArticulo (Factura ⋈ DetalleFactura).'], sol: unicos('idCliente', "marca = 'Mi Marca'", 'MiMarca', 'compró') },
  'mar26b': { esq: 'negocio', pide: 'Modificar el rubro de los artículos de marca "MMM" con el rubro del artículo con id 123.', patron: 'a7', tablas: ['Articulo'], pistas: ['Primero buscá el rubro del 123 y guardalo.', 'Después δ con una σ que elija solo los de marca MMM.'],
    sol: [V("RubroRef ← π rubro (σ idArticulo = 123 (Articulo))", 'El valor nuevo sale de otro registro: lo busco.'), V("δ rubro = RubroRef (σ marca = 'MMM' (Articulo))", 'La σ elige qué filas cambian. Sin σ cambiarían todas.')] },
  'dic25a': { esq: 'negocio', pide: 'Obtener los id de los empleados que vendieron únicamente todos los artículos del rubro "RRR".', patron: 'a3', pistas: ['Mismo patrón, cambia el sujeto: ahora es idEmpleado, que está en Factura.', 'No hace falta la tabla Empleado: piden solo el id.'], sol: unicos('idEmpleado', "rubro = 'RRR'", 'RRR', 'vendió') },
  'dic25b': { esq: 'negocio', pide: 'Dar de alta el artículo con id 1234, nombre "XXX", de la misma marca que el artículo con id 100, rubro "RRR" y precio unitario 123,40.', patron: 'a7', tablas: ['Articulo'], pistas: ['La marca no la sabés: sacala con una consulta.', 'Armá una relación con los valores fijos, hacé × con la marca y proyectá en el orden de la tabla.'],
    sol: [V("MarcaRef ← π marca (σ idArticulo = 100 (Articulo))", 'La marca del 100.'), V("Fijos ← ρ (idArticulo, nombreArticulo, rubro, precioUnitario) ({(1234, 'XXX', 'RRR', 123.40)})", 'Lo que sí conozco, con nombres de columna.'), V("Nuevo ← π idArticulo, nombreArticulo, marca, rubro, precioUnitario (Fijos × MarcaRef)", 'El × pega la marca. La π ordena las columnas igual que Articulo.'), V("Articulo ← Articulo ∪ Nuevo", 'Alta = unión y asignación.')] },
  'oct25a': { esq: 'negocio', pide: 'Obtener los id de los empleados que vendieron únicamente todos los artículos de la marca "MMM" en fechas superiores a la fecha de la factura con id 1234.', patron: 'a3',
    nota: 'El enunciado admite dos lecturas. Acá "únicamente" se mira sobre las ventas posteriores a esa fecha. Si preferís exigir que <b>nunca</b> haya vendido otra cosa, también es defendible: escribí en una línea qué lectura tomaste. El corrector acepta las dos.',
    pistas: ['Empezá por la fecha: quedate solo con las facturas posteriores a la 1234.', 'Con esas facturas, aplicá el patrón "únicamente todos" de siempre.'],
    sol: [V("Ref ← ρ (fechaRef) (π fecha (σ idFactura = 1234 (Factura)))", 'La fecha de referencia, renombrada.'), V("Post ← π idFactura, idEmpleado (σ fecha > fechaRef (Factura × Ref))", 'Solo las facturas posteriores.'), V("EA ← π idEmpleado, idArticulo (Post ⋈ DetalleFactura)", 'Dividendo: sujeto y elemento, nada más.'), V("MMM ← π idArticulo (σ marca = 'MMM' (Articulo))", 'Divisor.'), V("Todos ← EA ÷ MMM", 'Vendieron todos los MMM (y quizás algo más).'), V("Fuera ← π idEmpleado (EA − (EA ⋈ MMM))", 'Vendieron algo que no es MMM.'), V("Res ← Todos − Fuera", 'Todos y nada más.')],
    otras: ["Ref ← ρ (fechaRef) (π fecha (σ idFactura = 1234 (Factura)))\nPost ← π idFactura, idEmpleado (σ fecha > fechaRef (Factura × Ref))\nEA ← π idEmpleado, idArticulo (Post ⋈ DetalleFactura)\nMMM ← π idArticulo (σ marca = 'MMM' (Articulo))\nTot ← π idEmpleado, idArticulo (Factura ⋈ DetalleFactura)\nRes ← (EA ÷ MMM) − π idEmpleado (Tot − (Tot ⋈ MMM))",
      "Ref ← ρ (fechaRef) (π fecha (σ idFactura = 1234 (Factura)))\nPost ← π idFactura (σ fecha > fechaRef (Factura × Ref))\nTodo ← π idFactura, idEmpleado, idArticulo (Factura ⋈ DetalleFactura)\nMMM ← π idArticulo (σ marca = 'MMM' (Articulo))\nBien ← Todo ⋈ Post ⋈ MMM\nRes ← (π idEmpleado, idArticulo (Bien) ÷ MMM) − π idEmpleado (Todo − Bien)"] },
  'oct25b': { esq: 'negocio', pide: 'El cliente con DNI 44444444 compró 4 artículos con id 15 y 3 artículos de id 20. La factura debe tener id 3333, realizada por el mismo empleado de la factura 3000 en la fecha de hoy. Realizar lo necesario para incorporar la compra.', patron: 'a7', tablas: ['Factura', 'DetalleFactura'],
    pistas: ['Son <b>dos</b> altas: una en Factura y otra en DetalleFactura (una tupla por artículo).', 'No sabés ni el idCliente ni el idEmpleado ni los precios: cada uno sale de una consulta.', 'Acá podés escribir HOY para la fecha de hoy. En el examen poné la fecha.'],
    sol: [V("Cli ← π idCliente (σ dni = 44444444 (Cliente))", 'Tengo el DNI, necesito el id.'), V("Emp ← π idEmpleado (σ idFactura = 3000 (Factura))", 'El empleado de la 3000.'), V("Fijos ← ρ (idFactura, fecha) ({(3333, HOY)})", 'Lo que ya conozco.'), V("NuevaF ← π idFactura, idCliente, idEmpleado, fecha (Fijos × Cli × Emp)", 'Armo la tupla en el orden de Factura.'), V("Factura ← Factura ∪ NuevaF", 'Primera alta. Va antes que el detalle porque el detalle la referencia.'), V("Items ← ρ (idFactura, idArticulo, cantidad) ({(3333, 15, 4), (3333, 20, 3)})", 'Los dos renglones.'), V("NuevosD ← π idFactura, idArticulo, cantidad, precioUnitario (Items ⋈ Articulo)", 'El ⋈ trae el precio de cada artículo.'), V("DetalleFactura ← DetalleFactura ∪ NuevosD", 'Segunda alta. Sin esta, el ejercicio está incompleto.')] },
  'nov24a': { esq: 'alquiler', pide: 'Listar los id de los alquileres cuyos montos totales superan al monto total del alquiler 1111 y fueron realizados durante el verano 2023/2024.', patron: 'a4', pistas: ['El monto del 1111 va con ρ, y después × y σ.', 'Verano 2023/2024: del 21/12/2023 al 20/03/2024. Escribí las fechas que tomás.'],
    sol: [V("Ref ← ρ (montoRef) (π montoTotal (σ idAlquiler = 1111 (Alquiler)))", 'El monto de referencia.'), V("Verano ← σ fechaAlquiler ≥ 21/12/2023 ∧ fechaAlquiler ≤ 20/03/2024 (Alquiler)", 'Solo los del verano.'), V("Res ← π idAlquiler (σ montoTotal > montoRef (Verano × Ref))", 'Comparo cada uno contra la referencia.')] },
  'nov24b': { esq: 'alquiler', pide: 'Listar número de cliente para aquellos clientes que hayan alquilado únicamente todos los artículos de la categoría "X" y todos los artículos de la categoría "B".', patron: 'a3', pistas: ['Tener todos los de X y todos los de B es tener todos los de X ∪ B: un solo divisor.', '"Únicamente": nada fuera de ese conjunto.'],
    sol: [V("Cats ← π idCat (σ nombre = 'X' ∨ nombre = 'B' (Categoria))", 'Con ∨: una categoría no puede llamarse X y B a la vez.'), V("Conj ← π nroArtículo (Articulo ⋈ Cats)", 'Divisor: los artículos de las dos categorías juntas.'), V("CA ← π nroCliente, nroArtículo (Alquiler ⋈ Articulos_alquilados)", 'Dividendo.'), V("Todos ← CA ÷ Conj", 'Alquilaron todos los del conjunto.'), V("Fuera ← π nroCliente (CA − (CA ⋈ Conj))", 'Alquilaron algo de otra categoría.'), V("Res ← Todos − Fuera", '')] },
  'oct24a': { esq: 'envios', pide: 'Listar los idProducto que sólo tuvieron envíos con código de destino superior al código de destino del envío 22222.', patron: 'a5', pistas: ['"Sólo" sin "todos": no hay división. Son los que tuvieron envíos menos los que tuvieron alguno que no cumple.', 'Lo contrario de "superior" es "menor <b>o igual</b>".'],
    sol: soloRef('cod_destino', 'codRef', 22222, '≤') },
  'oct24b': { esq: 'envios', pide: 'Listar los idCliente que recibieron únicamente todos los productos del proveedor con id 123 y del proveedor con id 456 (de ambos proveedores).', patron: 'a3', pistas: ['Un solo divisor con los productos de los dos proveedores.', 'Después, la resta de siempre.'], sol: ambos('123', '456') },
  'sep24a': { esq: 'envios', pide: 'Listar los idCliente que recibieron únicamente todos los productos de los proveedores PA y PB (de ambos proveedores).', patron: 'a3', pistas: ['Divisor: productos con idProveedor PA ∨ PB.', 'Dividendo: π idCliente, idProducto (Envíos ⋈ DetalleEnvío).'], sol: ambos("'PA'", "'PB'") },
  'sep24b': { esq: 'envios', pide: 'Listar los idProducto que sólo tuvieron envíos con fecha de salida inferior a la fecha de salida del envío 12345.', patron: 'a5', pistas: ['Total de los que tuvieron envíos − los que tuvieron alguno con fecha mayor o igual.', 'La fecha de referencia va con ρ.'], sol: soloRef('fechaSalida', 'fechaRef', 12345, '≥') }
};
export function banco(L, muestra) {
  return [V(`Suc ← π nroSucursal (σ localidad = '${L}' (Sucursales))`, 'Divisor: las sucursales que hay que cubrir.'), V('CS ← π nroCliente, nroSucursal (Cuentas_clientes ⋈ Movimientos)', 'Dividendo: en qué sucursales se movió cada cliente. Se juntan por nroCuenta.'), V('Todas ← CS ÷ Suc', 'Pasaron por todas las de la localidad (y quizás por otras).'), V('Fuera ← π nroCliente (CS − (CS ⋈ Suc))', 'Tienen algún movimiento en otra localidad.'), V('Ids ← Todas − Fuera', 'Todas, y ninguna afuera.'), V(`Res ← ${muestra} (Ids ⋈ Clientes)`, 'Recién acá busco lo que piden mostrar.')];
}
export function compartida(n) {
  return [V('CC2 ← ρ CC2(nroCuenta2, nroCliente2) (Cuentas_clientes)', 'Una copia con otros nombres.'), V('Compartidas ← π nroCuenta (σ nroCuenta = nroCuenta2 ∧ nroCliente ≠ nroCliente2 (Cuentas_clientes × CC2))', 'Misma cuenta, distinto cliente. Sin el ≠, todas parecerían compartidas.'), V(`Ref ← ρ (saldoRef) (π saldo (σ nroCuenta = ${n} (Cuentas)))`, 'El saldo de referencia.'), V('Mayores ← π nroCuenta, fechaApertura (σ saldo > saldoRef (Cuentas × Ref))', ''), V('Res ← Mayores ⋈ Compartidas', 'Cumplen las dos condiciones.')];
}
export function unicos(suj, cond, nom, verbo) {
  return [V(`${nom} ← π idArticulo (σ ${cond} (Articulo))`, 'Divisor: el conjunto de "todos", solo con su clave.'), V(`Ventas ← π ${suj}, idArticulo (Factura ⋈ DetalleFactura)`, 'Dividendo: exactamente sujeto y elemento.'), V(`Todos ← Ventas ÷ ${nom}`, `Quién ${verbo} todos (y quizás algo más).`), V(`Fuera ← π ${suj} (Ventas − (Ventas ⋈ ${nom}))`, `Quién ${verbo} algo de afuera del conjunto.`), V('Res ← Todos − Fuera', 'Todos y nada más.')];
}
function ambos(a, b) {
  return [V(`Conj ← π idProducto (σ idProveedor = ${a} ∨ idProveedor = ${b} (Productos))`, 'Divisor único: los productos de los dos.'), V('CP ← π idCliente, idProducto (Envíos ⋈ DetalleEnvío)', 'Dividendo.'), V('Todos ← CP ÷ Conj', 'Recibieron todos los de ambos.'), V('Fuera ← π idCliente (CP − (CP ⋈ Conj))', 'Recibieron algo de otro proveedor.'), V('Res ← Todos − Fuera', '')];
}
function soloRef(at, ref, n, op) {
  return [V(`Ref ← ρ (${ref}) (π ${at} (σ idEnvío = ${n} (Envíos)))`, 'El valor de referencia.'), V(`PE ← π idProducto, ${at} (DetalleEnvío ⋈ Envíos)`, 'Cada producto con el dato de sus envíos.'), V(`NoCumplen ← π idProducto (σ ${at} ${op} ${ref} (PE × Ref))`, `Tuvieron al menos uno que no cumple. La negación lleva el igual: ${op}.`), V('Res ← π idProducto (PE) − NoCumplen', 'Resto desde los que tuvieron envíos, no desde Productos: uno sin envíos no debe aparecer.')];
}
export const solTexto = c => c.sol.map(p => p.s).join('\n');
