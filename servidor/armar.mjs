// Copia a dist sólo lo que es público.
import fs from 'node:fs'; fs.rmSync('dist', { recursive: true, force: true }); for (const f of ['index.html', 'icono.svg', 'css', 'js']) fs.cpSync(f, 'dist/' + f, { recursive: true });
