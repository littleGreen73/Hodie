import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = new URL('../', import.meta.url);
const ruta = (nombre) => fileURLToPath(new URL(nombre, raiz));

function leerPackage() {
  return JSON.parse(readFileSync(ruta('package.json'), 'utf8'));
}

test('package.json en la raíz es JSON válido', () => {
  assert.doesNotThrow(() => leerPackage());
});

test('package.json es módulo ES y privado', () => {
  const pkg = leerPackage();
  assert.equal(pkg.type, 'module');
  assert.equal(pkg.private, true);
});

test('package.json declara los scripts test y e2e', () => {
  const { scripts } = leerPackage();
  assert.equal(scripts.test, 'node --test');
  assert.equal(typeof scripts.e2e, 'string');
  assert.ok(scripts.e2e.length > 0);
});

test('package.json no tiene dependencias y declara Playwright como desarrollo', () => {
  const pkg = leerPackage();
  assert.deepEqual(pkg.dependencies ?? {}, {});
  assert.ok(pkg.devDependencies?.['@playwright/test']);
});

test('.gitignore contiene node_modules/ y test-results/', () => {
  const lineas = readFileSync(ruta('.gitignore'), 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim());
  assert.ok(lineas.includes('node_modules/'));
  assert.ok(lineas.includes('test-results/'));
});

test('no existe package-lock.json en la raíz', () => {
  assert.equal(existsSync(ruta('package-lock.json')), false);
});
