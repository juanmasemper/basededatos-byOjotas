// h: título de pantalla, b: cuerpo. q: preguntas {p, o, r (índice correcto), e (explicación)}
const ej = (...ids) => ids.map(i => `<div data-w="lab:${i}"></div>`).join('');
export default [
{ id: 'a1', t: 'Los nueve operadores', r: 'Qué hace cada símbolo, con tablas', m: 12, p: 2, s: [
  { h: 'Todo es agarrar tablas y sacar otra tabla', b: `<p class="idea">Cada operador recibe una o dos tablas y devuelve una tabla nueva. Resolver una consulta es encadenar pasos chicos.</p><div data-w="operadores"></div>` },
  { h: 'Escribilo por pasos, con nombres', b: `<p>No hagas una fórmula gigante. Guardá cada resultado con <code>←</code> y un nombre que diga qué es.</p><code class="ar">Berisso ← σ localidad = 'Berisso' (Cliente)
Res ← π nombre (Berisso)</code><p class="exa"><b>En el examen.</b> Un paso por renglón se corrige más fácil, y si te equivocás en uno, los otros siguen valiendo la pena.</p><p class="ojo"><b>Ojo con ⋈.</b> Iguala <b>todos</b> los atributos que se llamen igual. Cuentas y Movimientos comparten nroCuenta, <b>tipo y nroSucursal</b>: si los juntás directo, perdés filas. Proyectá antes lo que necesitás.</p>` }],
  q: [{ p: 'Necesitás las filas de Cliente de La Plata. ¿Qué usás?', o: ['π', 'σ', '÷'], r: 1, e: 'σ elige filas. π elige columnas.' },
    { p: 'Clientes que nunca compraron. ¿Qué operador es el central?', o: ['La diferencia (−)', 'La división (÷)', 'La unión (∪)'], r: 0, e: '"Los que no" casi siempre es: todos menos los que sí.' },
    { p: '¿Por qué no conviene Cuentas ⋈ Movimientos sin proyectar antes?', o: ['Porque ⋈ no acepta tablas grandes', 'Porque también iguala tipo y nroSucursal', 'Porque repite filas'], r: 1, e: 'El producto natural iguala todos los nombres en común, no solo la clave.' }] },
{ id: 'a2', t: 'La división', r: '"Todos los…" se resuelve con ÷', m: 10, p: 3, s: [
  { h: '"Todos los" es una división', b: `<p class="idea">A ÷ B responde: ¿quiénes están relacionados con <b>todos</b> los elementos de B?</p><p>Clientes que compraron <b>todos</b> los artículos MMM:</p><div data-w="mini:div"></div>` },
  { h: 'La receta para que no falle', b: `<ul><li><b>Dividendo</b>: exactamente dos columnas, <b>sujeto</b> y <b>elemento</b>. Ejemplo: idCliente, idArticulo.</li><li><b>Divisor</b>: una columna, la clave del <b>elemento</b>, filtrada.</li><li><b>Resultado</b>: el sujeto.</li></ul><code class="ar">Ventas ← π idCliente, idArticulo (Factura ⋈ DetalleFactura)
MMM ← π idArticulo (σ marca = 'MMM' (Articulo))
Todos ← Ventas ÷ MMM</code><p class="ojo"><b>El error que más resta.</b> Dejar una columna de más en el dividendo, por ejemplo idFactura. Ahí pasa a significar "todos los artículos <b>en la misma factura</b>", que es otra cosa.</p>` }],
  q: [{ p: 'Empleados que vendieron todos los artículos del rubro RRR. ¿Cuál es el dividendo?', o: ['π idEmpleado, idFactura, idArticulo (…)', 'π idEmpleado, idArticulo (Factura ⋈ DetalleFactura)', 'π idEmpleado (Factura)'], r: 1, e: 'Sujeto (idEmpleado) y elemento (idArticulo). Nada más.' },
    { p: 'Después de Ventas ÷ MMM, ¿puede quedar alguien que también compró otra marca?', o: ['Sí', 'No'], r: 0, e: 'La división pide tener todos los del divisor. No le importa si tenés de más.' }] },
{ id: 'a3', t: '"Únicamente todos"', r: 'El patrón que salió en los 9 finales', m: 20, p: 6, s: [
  { h: 'Salió en 9 de 9 finales', b: `<p class="idea">"Únicamente todos" son <b>dos</b> condiciones: tiene todos los del conjunto, y no tiene nada afuera.</p><p>Tocá las celdas y mirá quién queda. El conjunto son los artículos de marca MMM: a y b.</p><div data-w="matriz"></div>` },
  { h: 'Cinco renglones que sirven siempre', b: `<code class="ar">Conj ← π idArticulo (σ marca = 'MMM' (Articulo))
Par ← π idCliente, idArticulo (Factura ⋈ DetalleFactura)
Todos ← Par ÷ Conj
Fuera ← π idCliente (Par − (Par ⋈ Conj))
Res ← Todos − Fuera</code><ul><li><b>Todos</b>: tienen el conjunto completo.</li><li><b>Par ⋈ Conj</b>: las compras de adentro. <b>Par −</b> eso: las de afuera.</li><li><b>Fuera</b>: quienes tienen alguna de afuera.</li></ul><p class="exa"><b>Para memorizar.</b> Conjunto, Par, Todos, Fuera, Resta. Lo único que cambia de un final a otro son los nombres.</p>` },
  { h: 'Mirá uno resuelto, paso a paso', b: `<p>Marzo 2026: clientes que compraron <b>únicamente todos</b> los artículos de la marca "Mi Marca".</p><div data-w="sol:mar26a"></div>` },
  { h: 'La versión del banco', b: `<p>"Realizaron <b>todos sus</b> movimientos en <b>todas las</b> sucursales de Rosario" dice lo mismo con otras palabras:</p><ul><li>"todas las sucursales de Rosario": división.</li><li>"todos sus movimientos" ahí: ninguno en otra localidad, o sea, resta.</li></ul><div data-w="sol:oct26b"></div>` },
  { h: 'Dos conjuntos a la vez', b: `<p>"De los proveedores PA <b>y</b> PB": un solo divisor con los productos de los dos, usando <b>∨</b>.</p><p class="ojo"><b>Trampa.</b> Con ∧ el divisor queda vacío: ningún producto tiene dos proveedores a la vez.</p><div data-w="sol:sep24a"></div>` },
  { h: 'Ahora vos', b: `<p>Escribilo y tocá Corregir. Se prueba contra 60 bases de datos distintas.</p>${ej('dic25a')}` }],
  q: [{ p: 'Resolviste con la división y nada más. ¿Qué te falta para "únicamente todos"?', o: ['Nada', 'Restar a los que tienen algo fuera del conjunto', 'Una unión'], r: 1, e: 'Es el error clásico de los finales corregidos. Sin la resta, el ejercicio queda incompleto.' },
    { p: '"Únicamente todos los de la categoría X y todos los de la B". ¿Cómo filtrás la categoría?', o: ["nombre = 'X' ∧ nombre = 'B'", "nombre = 'X' ∨ nombre = 'B'"], r: 1, e: 'Una categoría no puede llamarse de dos formas. Con ∨ juntás los dos grupos.' },
    { p: '¿Qué da Par − (Par ⋈ Conj)?', o: ['Las relaciones con elementos de afuera del conjunto', 'Los que tienen todos', 'Las relaciones de adentro'], r: 0, e: 'Todo menos lo de adentro es lo de afuera.' }] },
{ id: 'a4', t: '"Mayor que el de la cuenta N"', r: 'Comparar contra un registro puntual', m: 12, p: 4, s: [
  { h: 'Traé el valor y pegáselo a todos', b: `<p class="idea">No podés comparar con un dato que está en otra fila. Entonces lo traés a la misma fila con ×.</p><p>Cuentas con saldo mayor al de la 1111:</p><div data-w="mini:ref"></div>` },
  { h: 'La receta', b: `<ol><li>Buscá el valor: σ por la clave, π del atributo.</li><li><b>Renombralo con ρ</b>.</li><li>× con la tabla.</li><li>σ que compare.</li></ol><p class="ojo"><b>Sin ρ no anda.</b> Quedarían dos columnas "saldo" y <code>saldo &gt; saldo</code> no significa nada.</p><p class="exa"><b>Si piden dos condiciones</b>, resolvé cada una por separado y al final juntalas con ⋈ o ∩.</p>` },
  { h: 'Ahora vos', b: ej('abr26b') }],
  q: [{ p: '¿Para qué sirve el ρ en este patrón?', o: ['Para ordenar', 'Para distinguir el valor de referencia del de cada fila', 'Para borrar repetidos'], r: 1, e: 'Dos columnas con el mismo nombre no se pueden comparar.' },
    { p: '¿Por qué × y no ⋈ con Ref?', o: ['Porque Ref no comparte ningún atributo con la tabla y queremos pegar el valor a todas las filas', 'Porque ⋈ es más lento'], r: 0, e: 'Es una sola fila que se copia al lado de cada una.' }] },
{ id: 'a5', t: '"Sólo" y "todos sus"', r: 'Cuando no hay división', m: 10, p: 3, s: [
  { h: 'No siempre "todos" es ÷', b: `<p class="idea">"Todos <b>los</b>" es división. "Todos <b>sus</b>" o "sólo" es resta.</p><p>"Productos que <b>sólo</b> tuvieron envíos con destino superior a X": no hay un conjunto que cubrir. Hay que descartar a los que tuvieron alguno que no cumple.</p><code class="ar">Res ← los que tuvieron envíos − los que tuvieron alguno que NO cumple</code>` },
  { h: 'Octubre 2024, paso a paso', b: `<div data-w="sol:oct24a"></div><p class="ojo"><b>La negación lleva el igual.</b> Lo contrario de &gt; es ≤. Si ponés &lt;, se te escapan los que son iguales.</p><p class="exa"><b>Restá desde los que tuvieron envíos</b>, no desde Productos. Si no, aparecen productos que nunca se enviaron.</p>` },
  { h: 'Ahora vos', b: ej('sep24b') }],
  q: [{ p: 'Lo contrario de "fecha inferior a F" es…', o: ['fecha &gt; F', 'fecha ≥ F'], r: 1, e: 'Si la fecha es igual a F, tampoco es inferior.' },
    { p: '"Clientes que tienen todos sus alquileres con monto mayor a 500". ¿Hay división?', o: ['Sí', 'No, es una resta'], r: 1, e: 'Todos sus: clientes con alquileres menos los que tienen alguno de 500 o menos.' }] },
{ id: 'a6', t: 'Cuentas compartidas', r: 'Una tabla contra su copia', m: 12, p: 4, s: [
  { h: 'Compartida: misma cuenta, dos clientes', b: `<p class="idea">Para comparar dos filas de la <b>misma</b> tabla, multiplicás la tabla por una copia renombrada.</p><p>Salió en septiembre y en octubre de 2026.</p><div data-w="mini:comp"></div>` },
  { h: 'El detalle que decide', b: `<p class="ojo"><b>No te olvides del ≠.</b> Sin <code>nroCliente ≠ nroCliente2</code>, cada fila se empareja consigo misma y todas las cuentas parecen compartidas.</p><p>Y si piden las que <b>no</b> son compartidas: todas menos las compartidas.</p>` },
  { h: 'Ahora vos', b: ej('oct26a') }],
  q: [{ p: '¿Qué pasa si sacás la condición nroCliente ≠ nroCliente2?', o: ['Da vacío', 'Aparecen todas las cuentas', 'No cambia nada'], r: 1, e: 'Cada fila coincide consigo misma.' }] },
{ id: 'a7', t: 'Altas y modificaciones', r: '∪ para agregar, δ para cambiar', m: 12, p: 3, s: [
  { h: 'Alta: unión y asignación', b: `<p class="idea">Dar de alta es <code>Tabla ← Tabla ∪ {nueva fila}</code>. Lo que no te dan, lo buscás con una consulta.</p><p>Diciembre 2025: el artículo nuevo tiene "la misma marca que el 100".</p><div data-w="sol:dic25b"></div>` },
  { h: 'Modificación: δ con una σ', b: `<div data-w="sol:mar26b"></div><p class="ojo"><b>La σ no es optativa.</b> Sin ella cambiarías todas las filas de la tabla.</p>` },
  { h: 'Una compra son dos altas', b: `<p>Octubre 2025: hay que cargar la Factura <b>y</b> el DetalleFactura.</p><div data-w="sol:oct25b"></div>` }],
  q: [{ p: '"Incorporar una compra de 2 artículos". ¿Qué tablas tocás?', o: ['Solo Factura', 'Factura y DetalleFactura', 'Solo DetalleFactura'], r: 1, e: 'Una fila en Factura y dos en DetalleFactura.' },
    { p: '¿Importa el orden de las columnas al hacer ∪?', o: ['Sí, tiene que coincidir con la tabla', 'No'], r: 0, e: 'Por eso la última π ordena los atributos.' }] }
];
