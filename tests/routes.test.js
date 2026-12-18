import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { createServer } from 'vite';

let server, AppRoutes;
before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  ({ AppRoutes } = await server.ssrLoadModule('/src/App.jsx'));
});
after(async () => { await server?.close(); });

function renderRoute(path) {
  const originalError = console.error;
  console.error = (message, ...args) => {
    if (typeof message === 'string' && message.startsWith('Warning: useLayoutEffect does nothing on the server')) return;
    originalError(message, ...args);
  };
  try {
    return renderToStaticMarkup(React.createElement(MemoryRouter, { initialEntries: [path] }, React.createElement(AppRoutes)));
  } finally {
    console.error = originalError;
  }
}
for (const [path, expected] of [
  ['/', '배운 것을 기록하고'], ['/notes', '노트 목록'], ['/notes/new', '새 노트 작성'],
  ['/notes/example', '노트를 불러오는 중'], ['/notes/example/edit', '노트를 불러오는 중'],
  ['/about', '배움노트 소개'], ['/missing', '페이지를 찾을 수 없습니다'],
]) {
  test('route renders: ' + path, () => assert.ok(renderRoute(path).includes(expected)));
}
