// npm ci && npm run build in tools/lion-grove regenerates the self-contained offline game.
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('.', import.meta.url));
const strings = await build({
  absWorkingDir: dir,
  stdin: {
    contents: `
  import {friends,habitatCopy} from '../../features/friends-playground/friends';
  import {translateText} from '../../localization';
  export default Object.fromEntries(friends.map(friend=>[friend.id,Object.fromEntries(['en','ur','ko','ar'].map(lang=>[lang,
    Object.fromEntries(Object.entries(habitatCopy(friend)).map(([key,text])=>[key,translateText(text,lang)]))]))]));
`,
    resolveDir: dir,
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
});
const { default: localized } = await import(
  'data:text/javascript;base64,' + Buffer.from(strings.outputFiles[0].contents).toString('base64')
);
const shell = await readFile(new URL('src/shell.html', import.meta.url), 'utf8');
const license = await readFile(new URL('node_modules/three/LICENSE', import.meta.url), 'utf8');
for (const id of Object.keys(localized)) {
  const jungle = id === 'lion';
  // Use the native vector silhouette in the offline WebView game as well.
  const drawable = new URL(
    '../../modules/lion-grove/feature/src/main/res/drawable/grove_' + id + '.xml',
    import.meta.url,
  );
  const vector = await readFile(drawable, 'utf8');
  const movementPath = vector.match(/android:pathData="([^"]+)"/)?.[1];
  if (!movementPath) throw new Error('Missing movement icon for ' + id);
  const game = await build({
    absWorkingDir: dir,
    entryPoints: ['src/main.js'],
    bundle: true,
    minify: true,
    write: false,
    loader: { '.webp': 'dataurl', '.jpg': 'dataurl', '.glb': 'binary', '.mp3': 'binary' },
    target: 'es2020',
    alias: {
      'friend-backdrop':
        '../../assets/scenes/count-feed-' +
        { whale: 'ocean', yak: 'mountains', alligator: 'pond', lion: 'jungle' }[id] +
        '.jpg',
      'friend-floor': './src/art/' + (jungle ? 'moss' : id + '-floor') + '.jpg',
      'friend-model': './src/art/' + (jungle ? 'mascot' : id) + '.glb',
      'friend-sound-bank': './src/audio/' + (jungle ? 'jungle' : 'habitats') + '.mp3',
      'friend-sound-cues': './src/audio/' + (jungle ? 'cues' : 'habitats') + '.json',
    },
    define: { GROVE_STRINGS: JSON.stringify(localized[id]), GROVE_FRIEND: JSON.stringify(id) },
    legalComments: 'inline',
  });
  const script =
    '/*! ' + license + ' */\n' + game.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  await writeFile(
    new URL('../../assets/lion-grove/' + (jungle ? 'game' : id) + '.html', import.meta.url),
    shell.replace('{{movementPath}}', movementPath).replace('/*GAME*/', () => script),
  );
}
