import { cp, readFile, stat, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';

export async function packageTodos(source, output) {
  for (const path of ['index.html', 'game/index.html', 'firebase-sync.js', 'manifest.webmanifest', 'icon.svg']) {
    if (!(await stat(resolve(source, path))).isFile()) throw new Error(`Missing Todos file: ${path}`);
  }
  await cp(source, output, {
    recursive: true,
    filter: path => !['.git', '.github', 'node_modules', 'CNAME', '.DS_Store'].includes(basename(path)),
  });
  for (const path of ['index.html', 'game/index.html', 'manifest.webmanifest']) {
    const target = resolve(output, path);
    const content = await readFile(target, 'utf8');
    await writeFile(target, content.replaceAll('/Todos/', '/todos/'));
  }
}
