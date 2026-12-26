const I = (k, ...h) => ({ k, h });
const A1 = I([25, 60, 85, 90], [10, 12, 14], [31, 35, 40, 49], [65, 68, 70, 75, 77], [85, 89], [95, 99]);
const A2 = I([72], I([30, 50], [10, 20], [30, 40, 48], [50, 60]), I([80, 95, 100, 135], [75, 76, 78], [80, 85], [95, 99], [110, 120], [140, 150]));
export const ARBOLES = {
  hero: { spec: A1, M: 6, ops: [55, 60, 42] },
  abr26a: { spec: A1, M: 6, ops: [55, 60, 42] }, abr26b: { spec: A2, M: 6, ops: [-30, -99, -72, -60] },
  nov24: { spec: I([75], I([10, 25, 40, 50, 65], [4, 8], [10, 12, 17, 20, 22], [25, 28], [40, 42], [50, 51], [65, 71, 73]), I([85, 99], [75, 77, 78, 81, 83], [85, 90], [99, 111])), M: 6, ops: [80, 19, -85, -90, -75, -77] },
  oct25a: { spec: I([20, 30, 40, 50, 75], [5, 10], [20, 25], [30, 32, 34, 37, 39], [45, 49], [55, 65], [75, 79]), M: 6, ops: [35] },
  oct25b: { spec: I([45], I([20, 30], [5, 10], [20, 25], [30, 35, 38]), I([55, 70, 85], [45, 50], [55, 65], [75, 79], [88, 90, 95])), M: 6, ops: [-79, -20, -45] },
  dic25: { spec: I([10, 20, 50, 70, 90], [5, 8], [10, 15], [22, 24, 30, 45, 48], [50, 55], [70, 78], [92, 100]), M: 6, ops: [40] },
  sep24: { spec: I([45], I([20, 30], [5, 10], [20, 25], [30, 35, 38]), I([55, 70], [45, 50], [55, 65], [75, 79])), M: 6, ops: [-55] },
  sep24e: { spec: I([55], I([9, 30, 45], [2, 4, 5], [10, 20, 25], [32, 35, 40], [47, 49, 50]), I([75, 90, 115, 140, 155], [60, 65, 70], [80, 82, 84, 86, 88], [91, 93, 95, 100, 105], [117, 120, 122], [141, 150, 152], [160, 170, 180])), M: 6, ops: [85], estrella: true },
  clase: { spec: I([10, 35, 60, 78, 90], [2, 4, 6, 7, 9], [10, 14, 18], [35, 40, 44, 55, 58], [60, 63], [78, 85, 88], [90, 96]), M: 6, ops: [-78, -63, -88] },
  promo24: { spec: I([45], I([25, 35], [10, 15], [25, 30], [38, 40]), I([55, 65, 80], [48, 50, 52], [55, 60], [65, 70], [80, 90])), M: 6, ops: [-45, -25] },
  uno: { spec: I([30, 60], [10, 20], [30, 40, 50], [60, 70, 80, 90, 95]), M: 6, ops: [45, 65] }
};
const HB = { ANA: '00001000', EMA: '00000111', JOSE: '00001011', RAUL: '00101100', LUIS: '11110000', SARA: '00110011' };
export const EXT = {
  oct26: { ini: [['ANA', 'RAUL'], ['EMA', 'JOSE']], H: HB, claves: ['LUIS', 'SARA'] },
  oct24: { H: { Carlos: '11001011', Marta: '01101110', Carmen: '10001001', Irma: '11111011', 'Lía': '00000011', Sol: '00101000', Lena: '10011001', Rita: '01011011', Tomy: '01101010' }, claves: ['Carlos', 'Marta', 'Carmen', 'Irma', 'Lía', 'Sol', 'Lena', 'Rita', 'Tomy'] },
  tp: { H: { UTN: '00001011', UNSA: '01010010', UNER: '10101100', UNS: '00011010', UNSL: '01100101', UNLU: '11000111' }, claves: ['UTN', 'UNSA', 'UNER', 'UNS', 'UNSL', 'UNLU'] }
};
const ABR = ['r(A); B := A * 4; w(B)', 'r(C); r(A); r(B); C := C + B + A; w(C)', 'A := 10; w(A); r(B); B := B - A; w(B)'];
export const TXS = {
  abr26: { t: ABR, ini: { A: 30, B: 50, C: 10 }, ser: '0021101112222', no: '0022211220111' },
  nov24: { t: ['r(A); B := A * 4; w(B)', 'r(B); r(D); B := B + D', 'A := 10; w(A); r(B); B := B - A', 'r(B); B := B * 10; w(B)'], ini: { A: 10, B: 20, D: 100 }, ser: '0022033122311', no: '3001221122033' },
  dic25: { t: ['r(Z); r(E); E := E + Z + J; w(E)', 'r(E); r(H); r(J); J := J + E + H; w(J)', 'r(J); J := J + 20; w(J)'], ser: '221020001111' },
  mar26: { t: ['r(A); r(B); A := A + B; w(A)', 'r(A); r(C); C := C + 5; w(C)', 'r(B); r(C); B := B + C; w(B)'], ser: '211000110222', no: '200100222111' },
  oct25: { t: ['r(A); A := A + 10; w(A)', 'r(A); r(B); B := B + A; w(B)', 'r(C); r(B); C := C + B; w(C)'], ini: { A: 1, B: 2, C: 3 }, ser: '02001112221' },
  dos: { t: ['r(A); A := A + 100; w(A)', 'r(A); A := A * 2; w(A)'], ini: { A: 25 }, ser: null, no: '010101' }
};
export const BITA = {
  oct26: { t: ['r(X); r(Y); X := X * Y; w(X); COMMIT', 'r(Z); r(X); Z := Z + X; w(Z); r(H)', 'r(Y); r(Z); Z := Z - Y'], o: '0010200111212', ini: { X: 10, Y: 20, Z: 50, H: 40 }, extra: 'Para sumar: T3 había leído Z = 250, un valor de T2 sin confirmar (lectura sucia).' },
  promo24: { t: ['r(X); T := X * 2; w(T)', 'r(Y); Y := Y + 4; w(Y); r(Z); Z := Z * Y', 'r(X); Y := X + 10; w(Y); COMMIT'], o: '000211122211', ini: { X: 100, Y: 20, Z: 10 }, extra: 'El enunciado no da el valor inicial de T: escribilo como "valor viejo". Fijate por qué el orden importa: primero se deshace T2 (Y = 20) y después se rehace T3 (Y = 110).' }
};
export const INTER = {
  tres: { n: 3, intro: 'Tres transacciones con 2PL básico: cada una lee un dato y escribe el que lee la siguiente. BC = bloqueo compartido, BE = exclusivo.', p: [
    { i: 0, s: 'BC1[A]; Read(A)', t: 'T1 bloquea A en modo compartido y lo lee.' }, { i: 1, s: 'BC2[B]; Read(B)', t: 'T2 hace lo mismo con B.' }, { i: 2, s: 'BC3[C]; Read(C)', t: 'T3 hace lo mismo con C. Hasta acá, todo bien.' },
    { i: 0, s: 'BE1[B] <b>espera</b>', esp: 1, x: 'B', t: 'T1 quiere escribir B, pero lo tiene T2: <b>espera</b>. Arco T1 → T2.' }, { i: 1, s: 'BE2[C] <b>espera</b>', esp: 2, x: 'C', t: 'T2 quiere escribir C, pero lo tiene T3: <b>espera</b>. Arco T2 → T3.' },
    { i: 2, s: 'BE3[A] <b>espera</b>', esp: 0, x: 'A', t: 'T3 quiere escribir A, pero lo tiene T1: <b>espera</b>. Se cierra el ciclo T1 → T2 → T3 → T1. Nadie puede soltar lo suyo, porque en 2PL si soltás un bloqueo ya no podés pedir otro. <b>Interbloqueo.</b>' }] },
  dos: { n: 2, intro: 'Con dos transacciones alcanza con que cada una tenga lo que quiere la otra.', p: [
    { i: 0, s: 'BE1[A]; Read(A); Write(A)', t: 'T1 toma A en exclusivo.' }, { i: 1, s: 'BE2[B]; Read(B); Write(B)', t: 'T2 toma B en exclusivo.' }, { i: 0, s: 'BE1[B] <b>espera</b>', esp: 1, x: 'B', t: 'T1 pide B: lo tiene T2, espera.' }, { i: 1, s: 'BE2[A] <b>espera</b>', esp: 0, x: 'A', t: 'T2 pide A: lo tiene T1, espera. Ciclo T1 → T2 → T1: <b>interbloqueo</b>.' }] }
};
export const MINI = {
  opera: { Cliente: { at: ['idCliente', 'nombre', 'localidad'], f: [[1, 'Ana', 'Berisso'], [2, 'Beto', 'La Plata'], [3, 'Caro', 'Berisso']] }, Factura: { at: ['idFactura', 'idCliente', 'monto'], f: [[10, 1, 500], [11, 1, 900], [12, 2, 300]] }, Compra: { at: ['idCliente', 'articulo'], f: [[1, 'a'], [1, 'b'], [2, 'a'], [3, 'a'], [3, 'b'], [3, 'c']] }, Pedidos: { at: ['articulo'], f: [['a'], ['b']] } },
  div: { t: { Compra: { at: ['idCliente', 'idArticulo'], f: [[1, 15], [1, 20], [2, 15], [3, 15], [3, 20], [3, 99]] }, Articulo: { at: ['idArticulo', 'marca'], f: [[15, 'MMM'], [20, 'MMM'], [99, 'ZZ']] } }, p: [
    { s: "MMM ← π idArticulo (σ marca = 'MMM' (Articulo))", x: 'Divisor: qué artículos hay que tener. Solo la clave.' }, { s: 'Res ← Compra ÷ MMM', x: 'Quedan el 1 y el 3. El 2 no, porque le falta el 20. Y ojo: el 3 pasa <b>aunque también compró el 99</b>.' }] },
  interdiv: { t: { Compra: { at: ['idCliente', 'idArticulo'], f: [[1, 15], [1, 20], [2, 15], [3, 15], [3, 20], [3, 30]] }, Articulo: { at: ['idArticulo', 'marca'], f: [[15, 'MMM'], [20, 'MMM'], [30, 'MMM'], [99, 'ZZ']] } }, p: [
    { s: 'C15 ← π idCliente (σ idArticulo = 15 (Compra))', x: 'Una lista: los que compraron el 15.' }, { s: 'C20 ← π idCliente (σ idArticulo = 20 (Compra))', x: 'Otra lista: los que compraron el 20.' }, { s: 'Ambos ← C15 ∩ C20', x: '<b>Intersección</b>: están en las dos listas. Quedan el 1 y el 3: compraron el 15 <b>y</b> el 20.' },
    { s: "MMM ← π idArticulo (σ marca = 'MMM' (Articulo))", x: 'Ahora el conjunto completo: la marca MMM tiene <b>tres</b> artículos.' }, { s: 'Todos ← Compra ÷ MMM', x: '<b>División</b>: queda solo el 3. El 1 no pasa, porque le falta el 30.' }] },
  ref: { t: { Cuentas: { at: ['nroCuenta', 'saldo'], f: [[1111, 300], [50, 500], [60, 100], [70, 900]] } }, p: [
    { s: 'Ref ← ρ (saldoRef) (π saldo (σ nroCuenta = 1111 (Cuentas)))', x: 'Una sola fila y una sola columna, con <b>nombre nuevo</b>.' }, { s: 'Todo ← Cuentas × Ref', x: 'El × le pega ese 300 a cada cuenta. Ahora los dos saldos están en la misma fila.' }, { s: 'Res ← π nroCuenta (σ saldo > saldoRef (Todo))', x: 'Comparo dentro de cada fila.' }] },
  comp: { t: { Cuentas_clientes: { at: ['nroCuenta', 'nroCliente'], f: [[50, 1], [50, 2], [60, 3]] } }, p: [
    { s: 'CC2 ← ρ CC2(nroCuenta2, nroCliente2) (Cuentas_clientes)', x: 'La misma tabla con otros nombres.' }, { s: 'Todo ← Cuentas_clientes × CC2', x: 'Cada fila contra cada fila: 3 × 3 = 9.' }, { s: 'Igual ← σ nroCuenta = nroCuenta2 (Todo)', x: 'Misma cuenta. Pero acá cada fila todavía aparece emparejada consigo misma.' }, { s: 'Dist ← σ nroCliente ≠ nroCliente2 (Igual)', x: 'Con distinto cliente. La 60 desaparece: tiene un solo titular.' }, { s: 'Compartidas ← π nroCuenta (Dist)', x: 'Solo la 50 es compartida.' }] }
};
const o = (y, n, x, s, ...u) => ({ y, n, x, s, u });
export const OPERA = [
  o('σ', 'filas', '<b>Selección</b>: se queda con las filas que cumplen.', "σ localidad = 'Berisso' (Cliente)", 'Cliente'), o('π', 'columnas', '<b>Proyección</b>: se queda con columnas y borra repetidos.', 'π localidad (Cliente)', 'Cliente'),
  o('⋈', 'juntar', '<b>Producto natural</b>: une filas que coinciden en <b>todos</b> los atributos con el mismo nombre. Caro no tiene facturas y desaparece.', 'Cliente ⋈ Factura', 'Cliente', 'Factura'), o('×', 'todo con todo', '<b>Producto cartesiano</b>: cada fila con cada fila. Solo no sirve: va seguido de una σ.', 'Compra × ρ (pedido) (Pedidos)', 'Compra', 'Pedidos'),
  o('−', 'los que no', '<b>Diferencia</b>: están en la primera y no en la segunda. Las dos con las mismas columnas. Acá: clientes sin facturas.', 'π idCliente (Cliente) − π idCliente (Factura)', 'Cliente', 'Factura'), o('∩', 'ambos', '<b>Intersección</b>: están en las dos.', "π idCliente (σ articulo = 'a' (Compra)) ∩ π idCliente (σ articulo = 'b' (Compra))", 'Compra'),
  o('∪', 'o / altas', '<b>Unión</b>: están en una o en la otra, sin repetir. También sirve para dar de alta.', "Cliente ∪ {(4, 'Dani', 'Ensenada')}", 'Cliente'), o('÷', 'todos', '<b>División</b>: los que se relacionan con <b>todos</b> los del divisor.', 'Compra ÷ Pedidos', 'Compra', 'Pedidos'), o('ρ', 'renombrar', '<b>Renombre</b>: mismos datos, otros nombres. Clave para comparar una tabla con ella misma.', 'ρ F2(id2, cli2, montoRef) (Factura)', 'Factura')
];
export const PROBLEMAS = [
  { n: 'Actualización perdida', v: 'X en la BD', d: 'X = 80. T1 resta 5, T2 suma 4. Tendría que quedar 79.', f: [['Read(X)', '', '80'], ['', 'Read(X)', '80'], ['X := X − 5', '', '80'], ['Write(X)', '', '75'], ['', 'X := X + 4', '75'], ['', 'Write(X)', '84']], m: 'Las dos leyeron 80. T2 pisó lo que escribió T1: la resta se perdió.' },
  { n: 'Lectura sucia', v: 'X en la BD', d: 'T2 lee algo que T1 escribió y todavía no confirmó.', f: [['Read(X)', '', '80'], ['X := X − 5', '', '80'], ['Write(X)', '', '75'], ['', 'Read(X)', '75'], ['ABORT', '', '80 (se deshace)'], ['', 'usa X = 75', '80']], m: 'T2 trabajó con 75, un valor que oficialmente nunca existió.' },
  { n: 'Análisis inconsistente', v: 'Valores', d: 'A = 500, B = 500. T1 pasa 100 de A a B. T2 muestra A + B, que siempre debería dar 1000.', f: [['Read(A); A := A − 100; Write(A)', '', 'A = 400'], ['', 'Read(A)', 'lee 400'], ['', 'Read(B)', 'lee 500'], ['', 'Mostrar(A + B)', '900'], ['Read(B); B := B + 100; Write(B)', '', 'B = 600']], m: 'T2 leyó A después del cambio y B antes: mostró 900, un total que nunca fue real.' }
];
