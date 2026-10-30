import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const ruta = (...partes) => join(raiz, ...partes);

test('web/index.html y web/manifest.webmanifest existen', () => {
  assert.ok(existsSync(ruta('web', 'index.html')));
  assert.ok(existsSync(ruta('web', 'manifest.webmanifest')));
});

test('el manifiesto es JSON válido con name y start_url', () => {
  const manifiesto = JSON.parse(readFileSync(ruta('web', 'manifest.webmanifest'), 'utf8'));
  assert.ok(manifiesto.name);
  assert.ok(manifiesto.start_url);
});

const ficheros = [
  ...readdirSync(ruta('web', 'js'))
    .filter((f) => f.endsWith('.js'))
    .map((f) => join('web', 'js', f)),
  join('functions', 'api', 'food.js'),
];

for (const fichero of ficheros) {
  test(`${fichero.replaceAll('\\', '/')} no tiene errores de sintaxis`, () => {
    execFileSync(process.execPath, ['--check', ruta(fichero)], { stdio: 'pipe' });
  });
}
