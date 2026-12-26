import { expect, test } from 'bun:test';
import { cpSync, mkdtempSync, readlinkSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

test('a nested note keeps its URL in the archive, page and feed', async () => {
  const root = mkdtempSync(join(tmpdir(), 'strykr-notes-'));
  try {
    for (const path of ['src', 'public', 'astro.config.mjs', 'package.json', 'tsconfig.json'])
      cpSync(path, join(root, path), { recursive: true });
    symlinkSync(readlinkSync('notes'), join(root, 'notes'), 'dir');
    symlinkSync(resolve('node_modules'), join(root, 'node_modules'), 'dir');
    await Bun.write(
      join(root, 'notes/guides/example.mdx'),
      `---
title: Nested example
description: A note inside a folder.
category: Development
date: 2026-01-01
---

Nested note body.
`,
    );
    await Bun.$`bun run build`.cwd(root).quiet();
    const read = (path) => Bun.file(join(root, 'dist', path)).text();
    expect(await read('notes/index.html')).toContain('href="/notes/guides/example/"');
    expect(await read('notes/guides/example/index.html')).toContain('Nested note body.');
    expect(await read('rss.xml')).toContain(
      '<link>https://strykr.dev/notes/guides/example/</link>',
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 30000);
