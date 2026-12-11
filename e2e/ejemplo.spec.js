import { test, expect } from '@playwright/test';

test('la PWA carga sin errores de página', async ({ page }) => {
  const errores = [];
  page.on('pageerror', (e) => errores.push(e.message));

  const respuesta = await page.goto('/');

  expect(respuesta.status()).toBe(200);
  expect((await page.title()).trim()).not.toBe('');
  expect(errores).toEqual([]);
});
