// Renders the home-screen icons (app/icons/*.png) with Playwright.
import fs from 'fs';
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = new URL('../app/icons/', import.meta.url).pathname;
const mark = `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>`;
const page = (size, maskable) => `<html><body style="margin:0;background:transparent">
  <div style="width:${size}px;height:${size}px;border-radius:${maskable ? 0 : size * 0.22}px;background:linear-gradient(140deg,#5b95ff,#2a55c4);display:grid;place-items:center">
  <div style="width:${size * (maskable ? 0.48 : 0.6)}px;height:${size * (maskable ? 0.48 : 0.6)}px">${mark.replace('<svg', '<svg width="100%" height="100%"')}</div></div></body></html>`;
const b = await chromium.launch();
for (const [name, size, mask] of [['icon-192.png', 192, false], ['icon-512.png', 512, false], ['icon-maskable-512.png', 512, true]]) {
  const p = await b.newPage({ viewport: { width: size, height: size } });
  await p.setContent(page(size, mask));
  await p.screenshot({ path: out + name, omitBackground: true });
}
await b.close();
console.log('icons written');
