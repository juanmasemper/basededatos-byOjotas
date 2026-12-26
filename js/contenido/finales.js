const ser3 = c => `<div data-w="txs:${c}"></div>`;
const REH = '<p>a) ¿En qué consiste la redispersión? ¿Cuándo se aplica?</p>', REHs = '<p>Consiste en armar una tabla más grande, de alrededor del doble y tamaño primo, y volver a ubicar todas las claves con la función nueva (de 7 a 17). Se aplica cuando la tabla se completa, cuando se supera la densidad fijada o cuando las cadenas de saturación son muy largas. Es costosa, porque se mueven todos los registros.</p>';
const EXTe = '<p>b) Dispersión extensible con cubetas de capacidad 2. Insertar LUIS y SARA.</p><div data-w="extini:oct26"></div>', EXTs = '<div data-w="ext:oct26"></div>';
const arb = k => `<div data-w="arbolquieto:${k}"></div>`;
export const TEMAS_F = { a: 'Álgebra', t: 'Transacciones', b: 'Árboles', d: 'Dispersión' };
const PL3 = '<p>Con tres transacciones, armar una planificación con el protocolo de bloqueo de dos fases básico donde se produzca un interbloqueo entre las tres.</p>';
export const FINALES = [
{ id: '2026-10', f: '13/10/2026', c: 'oct 26', ej: [
  { k: 'a', q: ['oct26a', 'oct26b'] },
  { k: 't', e: '<p>Bitácora con modificación inmediata. Mostrar la bitácora y qué se hace después del fallo.</p><div data-w="bitaini:oct26"></div>', s: '<div data-w="bita:oct26"></div>', ch: ['Un "comienza" por transacción', 'Solo los Write, con viejo y nuevo', 'Rehacer T1, deshacer T2', 'T3 no escribió: nada que deshacer'] },
  { k: 'd', e: REH + EXTe, s: REHs + EXTs, ch: ['Definición y al menos dos casos de cuándo', 'Bits de derecha a izquierda', 'Dupliqué solo cuando los valores eran iguales', 'Repartí las claves de nuevo'] }] },
{ id: '2026-09', f: 'Septiembre 2026', c: 'sep 26', ej: [
  { k: 'a', q: ['sep26a', 'sep26b'] },
  { k: 't', e: `${ser3('abr26')}<p>a) ¿Cuántas planificaciones serie hay? Mostrar una. b) Una serializable en cuanto a conflictos, interpolando las tres, y su serie equivalente. c) Una no serializable. (El enunciado no da valores: acá uso A = 30, B = 50, C = 10 para poder comprobar.)</p>`, s: '<p>a) 3! = 6. Por ejemplo, T1, T2, T3.</p><h3>b)</h3><div data-w="tx:abr26:ser"></div><h3>c)</h3><div data-w="tx:abr26:no"></div>', ch: ['3! = 6', 'Las tres intercaladas', 'Grafo sin ciclo y serie equivalente', 'Grafo con ciclo en la no serializable'] },
  { k: 'b', e: `<p>B+ de orden 6. a) Insertar 55, 60, 42.</p>${arb('abr26a')}<p>b) Eliminar 30, 99, 72, 60.</p>${arb('abr26b')}`, s: '<h3>a)</h3><div data-w="arbol:abr26a"></div><h3>b)</h3><div data-w="arbol:abr26b"></div>', ch: ['Máximo 5 y mínimo 2 escritos', 'Copié en hojas y subí en internos', 'El 72 no existe como dato', 'Un dibujo por operación'] }] },
{ id: '2026-04', f: '22/04/2026', c: 'abr 26', ej: [
  { k: 'a', q: ['abr26a', 'abr26b'] }, { k: 't', igual: '2026-09' }, { k: 'b', igual: '2026-09' }] },
{ id: '2026-03', f: '03/03/2026', c: 'mar 26', ej: [
  { k: 'a', q: ['mar26a', 'mar26b'] },
  { k: 't', e: `${ser3('mar26')}<p>Armar una planificación que no sea serie y que sea serializable en cuanto a conflictos. Indicar la serie equivalente.</p>`, s: '<div data-w="tx:mar26:ser"></div>', ch: ['No es serie', 'Lista de conflictos', 'Grafo sin ciclo', 'Serie equivalente escrita'] },
  { k: 'd', igual: '2026-10' }] },
{ id: '2025-12', f: '16/12/2025', c: 'dic 25', n: 'En la foto, el ejercicio 3 impreso (normalización) está tachado y reemplazado a mano por un árbol B+. El inciso b, eliminar 15, 40 y 80, no se llega a leer y no está incluido.', ej: [
  { k: 'a', q: ['dic25a', 'dic25b'] },
  { k: 't', e: `${ser3('dic25')}<p>Armar una serializable en cuanto a conflictos y dar la serie equivalente. (T1 usa J sin leerla: así está en el enunciado, por eso no se calculan valores.)</p>`, s: '<div data-w="tx:dic25:ser"></div>', ch: ['Intercalé las tres', 'Grafo sin ciclo', 'Serie equivalente'] },
  { k: 'b', e: `<p>B+ de orden 6. Insertar 40.</p>${arb('dic25')}`, s: '<div data-w="arbol:dic25"></div>', ch: ['Partí la hoja y copié', 'Partí la raíz y subí', 'El árbol ganó un nivel'] }] },
{ id: '2025-10', f: '14/10/2025', c: 'oct 25', n: 'El enunciado de transacciones deja elegir las transacciones: las de acá son un ejemplo mío.', ej: [
  { k: 'a', q: ['oct25a', 'oct25b'] },
  { k: 't', e: '<p>i) Dar tres transacciones y una planificación serializable en cuanto a conflictos. ii) Mostrar un problema de concurrencia. iii) Con 2PL básico y dos transacciones, mostrar un interbloqueo.</p>', s: '<h3>i)</h3><div data-w="tx:oct25:ser"></div><h3>ii)</h3><div data-w="problemas"></div><h3>iii)</h3><div data-w="inter:dos"></div>', ch: ['Grafo sin ciclo', 'Un problema con valores', 'Bloqueos escritos con BC, BE', 'Ciclo de espera señalado'] },
  { k: 'b', e: `<p>B+ de orden 6. a) Insertar 35.</p>${arb('oct25a')}<p>b) Eliminar 79, 20, 45. (Una hoja está tapada en la foto: supuse 45 50.)</p>${arb('oct25b')}`, s: '<h3>a)</h3><div data-w="arbol:oct25a"></div><h3>b)</h3><div data-w="arbol:oct25b"></div>', ch: ['Partí hoja y raíz', 'Presté o concatené según el mínimo', 'No borré separadores de más'] }] },
{ id: '2024-11', f: '25/11/2024', c: 'nov 24', ej: [
  { k: 'a', q: ['nov24a', 'nov24b'] },
  { k: 't', e: `${ser3('nov24')}<p>a) Una serie, con los valores finales. b) Una serializable interpolando las cuatro. c) Una no serializable. (T2 y T3 no escriben B: así está en el enunciado.)</p>`, s: '<h3>a)</h3><div data-w="tx:nov24:serie"></div><h3>b)</h3><div data-w="tx:nov24:ser"></div><h3>c)</h3><div data-w="tx:nov24:no"></div>', ch: ['Valores finales de la serie', 'Las cuatro intercaladas', 'Sin ciclo en b', 'Con ciclo en c'] },
  { k: 'b', e: `<p>B+ de orden 6. Insertar 80 y 19. Eliminar 85, 90, 75 y 77.</p>${arb('nov24')}`, s: '<div data-w="arbol:nov24"></div>', ch: ['Un dibujo por operación', 'Underflow resuelto en hojas', 'Underflow resuelto en internos'] }] },
{ id: '2024-10', f: '18/10/2024', c: 'oct 24', ej: [
  { k: 'a', q: ['oct24a', 'oct24b'] },
  { k: 't', e: PL3, s: '<div data-w="inter:tres"></div>', ch: ['Cada una bloquea lo suyo', 'Cada una pide lo de la siguiente', 'Ciclo de espera de tres'] },
  { k: 'd', e: '<p>a) Explicar dispersión y las soluciones a las colisiones.</p><p>b) Explicar la redispersión.</p><p>c) Dispersión extensible desde vacía, cubetas de capacidad 2. Insertar en este orden:</p><div data-w="extini:oct24"></div>', s: `<p>a) Una función transforma la clave en una dirección. Soluciones: saturación progresiva, saturación progresiva encadenada, dispersión doble y área de desborde separada.</p>${REHs}<h3>c)</h3><p>La tabla llega a 32 entradas. En papel podés agruparlas por terminación.</p><div data-w="ext:oct24"></div>`, ch: ['Cuatro soluciones nombradas', 'Cuándo redispersar', 'Dividí más de una vez cuando hizo falta', 'Valores de cubeta bien puestos'] }] },
{ id: '2024-09', f: '27/09/2024', c: 'sep 24', ej: [
  { k: 'a', q: ['sep24a', 'sep24b'] }, { k: 't', igual: '2024-10' },
  { k: 'b', e: `<p>a) B* de orden 6, política a derecha. Insertar 85.</p>${arb('sep24e')}<p>b) B+ de orden 6. Eliminar 55.</p>${arb('sep24')}`, s: '<h3>a)</h3><div data-w="arbol:sep24e"></div><h3>b)</h3><div data-w="arbol:sep24"></div>', ch: ['Miré el hermano derecho antes de partir', 'Dos nodos en tres', 'Resolví el underflow del interno', 'La altura final es correcta'] }] }
];
export const ejercicio = (f, i) => { const e = f.ej[i]; return e.igual ? { ...FINALES.find(x => x.id === e.igual).ej.find(x => x.k === e.k), repite: true } : e; };
