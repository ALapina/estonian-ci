// Writes dist/sw.js from src/sw.js after the build (DESIGN.md 9.3): fills in the base path, the app shell to
// precache (library, progress, settings, about, voices, series pages, assets) and a version that changes
// whenever a precached file changes. Text pages and audio are not precached: they are cached when read or
// when the reader saves a text for offline.

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Files under dist/ that form the app shell. */
const SHELL = [
  /^index\.html$/,
  /^about\/index\.html$/,
  /^voices\/index\.html$/,
  /^progress\/index\.html$/,
  /^settings\/index\.html$/,
  /^s\/[^/]+\/index\.html$/,
  /^_astro\//,
  /^icons\//,
  /^favicon\.svg$/,
  /^manifest\.webmanifest$/,
];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

export default function serviceWorker() {
  let base = '/';
  return {
    name: 'estonian-ci-service-worker',
    hooks: {
      'astro:config:done': ({ config }) => {
        base = `${config.base.replace(/\/+$/, '')}/`;
      },
      'astro:build:done': ({ dir, logger }) => {
        const root = fileURLToPath(dir);
        const files = walk(root)
          .map((path) => relative(root, path).split(sep).join('/'))
          .filter((path) => SHELL.some((re) => re.test(path)))
          .sort();
        const hash = createHash('sha256');
        for (const file of files) hash.update(file).update(readFileSync(join(root, file)));
        const version = hash.digest('hex').slice(0, 12);
        const urls = files.map((file) => base + file.replace(/(^|\/)index\.html$/, '$1'));
        const template = readFileSync(new URL('../src/sw.js', import.meta.url), 'utf8');
        const sw = template
          .replace("'__VERSION__'", JSON.stringify(version))
          .replace("'__BASE__'", JSON.stringify(base))
          .replace('__PRECACHE__', JSON.stringify(urls, null, 2));
        writeFileSync(join(root, 'sw.js'), sw);
        logger.info(`sw.js: version ${version}, ${urls.length} files precached`);
      },
    },
  };
}
