import { cp, readFile, stat, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { createHash } from 'node:crypto';

export async function packageTodos(source, output, legacyOutput) {
  for (const path of ['index.html', 'game/index.html', 'firebase-sync.js', 'manifest.webmanifest', 'icon.svg']) {
    if (!(await stat(resolve(source, path))).isFile()) throw new Error(`Missing Todos file: ${path}`);
  }
  await cp(source, output, {
    recursive: true,
    filter: path => !['.git', '.github', 'node_modules', 'CNAME', '.DS_Store'].includes(basename(path)),
  });
  // Cache-bust the copied Firebase module when the upstream source changes.
  const syncVersion = createHash('sha256').update(await readFile(resolve(output, 'firebase-sync.js'))).digest('hex').slice(0, 12);
  for (const path of ['index.html', 'game/index.html', 'manifest.webmanifest']) {
    const target = resolve(output, path);
    const content = await readFile(target, 'utf8');
    let packaged = content.replaceAll('/Todos/', '/todos/');
    if (path.endsWith('.html')) {
      // Public copies never expose editing controls, including before Firebase loads.
      packaged = packaged.replace('</head>', '<style>form.add,.drag-handle,.icon,.christmas-edit,.clear{display:none!important}.check{pointer-events:none;cursor:default}</style></head>');
      packaged = packaged.replace(/(src="(?:\.\.\/)?firebase-sync\.js)(?:\?[^\"]*)?"/g, `$1?v=${syncVersion}"`);
    }
    await writeFile(target, packaged);
  }
  // Older installed shortcuts still launch at /Todos/ with a capital T.
  // Case-insensitive volumes already stored that route in the canonical copy.
  if (legacyOutput) {
    const legacy = await stat(legacyOutput).catch(() => null);
    const packaged = await stat(output);
    if (!legacy || legacy.ino !== packaged.ino || legacy.dev !== packaged.dev) {
      await cp(output, legacyOutput, { recursive: true });
    }
  }
}
