import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const ruta = (...partes) => join(raiz, ...partes);
const leer = (...partes) => readFileSync(ruta(...partes), 'utf8');

test('package.json tiene los scripts test y e2e', () => {
  const pkg = JSON.parse(leer('package.json'));
  assert.equal(pkg.scripts.test, 'node --test');
  assert.equal(pkg.scripts.e2e, 'playwright test');
});

test('@playwright/test está solo en devDependencies', () => {
  const pkg = JSON.parse(leer('package.json'));
  assert.ok(pkg.devDependencies['@playwright/test']);
  assert.equal(Object.keys(pkg.dependencies ?? {}).length, 0);
});

test('playwright.config.js configura Chromium 390x844 y servidor de web/', () => {
  assert.ok(existsSync(ruta('playwright.config.js')));
  const c = leer('playwright.config.js');
  assert.match(c, /testDir:\s*'\.\/e2e'/);
  assert.match(c, /width:\s*390/);
  assert.match(c, /height:\s*844/);
  assert.match(c, /python -m http\.server/);
  assert.match(c, /reuseExistingServer:\s*true/);
});

test('e2e/ejemplo.spec.js existe y usa @playwright/test', () => {
  assert.ok(existsSync(ruta('e2e', 'ejemplo.spec.js')));
  const s = leer('e2e', 'ejemplo.spec.js');
  assert.match(s, /@playwright\/test/);
  assert.match(s, /pageerror/);
});

test('e2e/ no contiene ficheros *.test.js', () => {
  const malos = readdirSync(ruta('e2e')).filter((f) => f.endsWith('.test.js'));
  assert.deepEqual(malos, []);
});

test('docs/PRUEBAS.md existe con sus secciones y variables', () => {
  assert.ok(existsSync(ruta('docs', 'PRUEBAS.md')));
  const g = leer('docs', 'PRUEBAS.md');
  for (const t of [
    'npm test',
    'npm run e2e',
    'npm install',
    'npx playwright install chromium',
    'python',
    'hodie-test',
    'supabase/schema.sql',
    'Confirm email',
    '.env.test',
    'SUPABASE_URL',
    'SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_KEY',
  ]) {
    assert.ok(g.includes(t), `la guía debe mencionar ${t}`);
  }
});

test('docs/PRUEBAS.md no contiene claves ni URLs reales de Supabase', () => {
  const g = leer('docs', 'PRUEBAS.md');
  assert.doesNotMatch(g, /eyJ[A-Za-z0-9_-]{10,}/);
  assert.doesNotMatch(g, /https:\/\/[a-z0-9]{10,}\.supabase\.co/);
});

test('.gitignore ignora node_modules/, test-results/ y .env.test', () => {
  const lineas = leer('.gitignore').split(/\r?\n/).map((l) => l.trim());
  for (const e of ['node_modules/', 'test-results/', '.env.test']) {
    assert.ok(lineas.includes(e), `.gitignore debe incluir ${e}`);
  }
});

test('no hay package-lock.json ni web/package.json', () => {
  assert.equal(existsSync(ruta('package-lock.json')), false);
  assert.equal(existsSync(ruta('web', 'package.json')), false);
});
