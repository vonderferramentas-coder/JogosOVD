import { cp, mkdir, rm } from 'node:fs/promises';

const output = new URL('../dist/', import.meta.url);
const root = new URL('../', import.meta.url);
const entries = [
  'assets', 'caca-palavras', 'jogo-da-memoria', 'quiz', 'verdadeiro-ou-falso', 'ligue-os-pares', 'agrupe-por-categoria', 'toque-relampago', 'pausa-certa',
  'index.html', 'style.css', 'fonts.css', 'theme.css', 'time-up.js', 'pool.js', 'sound.js', 'visitor.js', 'gate.js', 'gate.css', 'intro.js', 'settings.css', 'settings.js', 'totem-scale.js',
  'manifest.webmanifest', 'pwa.js', 'sw.js'
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await Promise.all(entries.map(entry => cp(new URL(entry, root), new URL(entry, output), {
  recursive: true,
  filter: source => !source.endsWith('.psd')
})));
