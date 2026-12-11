// Pruebas de la web de documentación (SPEC-902). Las recoge `npm test` (node --test).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, GUIDES, wrapGuide, titleOf } from './build.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = Object.values(GUIDES);
const leer = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

test('cada guía publicada existe y solo enlaza a páginas publicadas', () => {
  for (const src of Object.keys(GUIDES)) {
    for (const [, target] of leer(src).matchAll(/\]\(([^)#:\s]+)(?:#[^)]*)?\)/g)) {
      assert.ok(PAGES.includes(target), `${src} enlaza ${target}, que no se publica`);
    }
  }
});

test('FR-004 / SC-005: ninguna página publicada lleva claves, URL de Supabase ni correos', () => {
  const textos = [...Object.keys(GUIDES).map(leer), leer('docs-site/index.md'), leer('docs-site/_layouts/default.html'), leer('docs-site/_config.yml')];
  for (const t of textos) {
    assert.doesNotMatch(t, /eyJ[A-Za-z0-9_-]{10,}/);
    assert.doesNotMatch(t, /https:\/\/[a-z0-9]{15,}\.supabase\.co/);
    // git@github.com (remoto de ejemplo) no es un correo personal.
    assert.doesNotMatch(t.replaceAll('git@github.com', ''), /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/);
  }
});

test('FR-010: la portada no muestra versiones ni precios, y vision.md no se publica', () => {
  assert.doesNotMatch(leer('docs-site/index.md'), /€|precio|Estándar|Pro \(/i);
  assert.ok(!Object.keys(GUIDES).includes('docs/vision.md'));
  assert.ok(!Object.keys(GUIDES).includes('README.md'));
});

test('FR-011: cabecera con la brújula y pie con la firma de Rumbo Norte', () => {
  const html = leer('docs-site/_layouts/default.html');
  assert.match(html, /rumbo-norte-brujula-claro\.svg/);
  assert.match(html, /rumbo-norte-brujula-oscuro\.svg/);
  assert.match(html, /Rumbo Norte/);
  assert.match(html, /Ver o editar esta página en GitHub/);
});

test('wrapGuide añade front matter y protege Liquid', () => {
  const out = wrapGuide('﻿# Título "raro"\r\nUsa {{ x }} y {% if %}.\r\n', 'X.md');
  assert.match(out, /^---\ntitle: "Título \\"raro\\""\nsource_path: "X.md"\n---\n\{% raw %\}\n# Título/);
  assert.match(out, /\{% endraw %\}\n$/);
  assert.doesNotMatch(out, /\r/);
  assert.throws(() => wrapGuide('# a\n{% endraw %}', 'Y.md'));
  assert.equal(titleOf('sin título', 'fallback'), 'fallback');
});

test('build publica las guías y el diseño, y nada de la app ni de los datos', () => {
  const out = build(fs.mkdtempSync(path.join(os.tmpdir(), 'docs-site-')));
  try {
    for (const page of PAGES) assert.match(fs.readFileSync(path.join(out, page), 'utf8'), /^---\ntitle: /);
    for (const f of ['index.md', '_config.yml', '_layouts/default.html', 'assets/site.css', 'assets/rumbo-norte-icono.svg', 'assets/fonts/bricolage-grotesque-800.ttf']) {
      assert.ok(fs.existsSync(path.join(out, f)), f);
    }
    const all = fs.readdirSync(out, { recursive: true }).map(String);
    assert.ok(!all.some((f) => /build\.mjs|\.test\.js|config\.js$|schema\.sql|vision\.md/.test(f)), all.join(', '));
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
  assert.throws(() => build(ROOT));
});

test('el workflow de Pages solo publica desde main y limita los permisos', () => {
  const wf = leer('.github/workflows/pages.yml').replace(/\r\n/g, '\n');
  const [head, jobs] = wf.split('\njobs:\n');
  assert.match(head, /permissions:\n  contents: read\n/);
  assert.doesNotMatch(wf, /pull_request_target|secrets\.|write-all/);
  const [b, deploy] = jobs.split('\n  deploy:\n');
  assert.doesNotMatch(b, /pages: write|id-token: write/);
  assert.match(deploy, /if: github\.event_name != 'pull_request' && github\.ref == 'refs\/heads\/main'/);
  assert.match(deploy, /pages: write\n      id-token: write/);
});
