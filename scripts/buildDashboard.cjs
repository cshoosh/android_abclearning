const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const cache = {};
function loadLocalization(name) {
  if (cache[name]) return cache[name];
  const module = { exports: {} }; cache[name] = module.exports;
  const file = path.join(root, 'localization', name + '.ts');
  const source = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(source, { module, exports: module.exports, require: id => {
    if (id === './messages') return loadLocalization('messages');
    throw Error('Unexpected dashboard localization import');
  } }, { filename: file });
  return module.exports;
}
const { translateText } = loadLocalization('index');
const copy = require('../website/dashboard/copy.json');
const keys = [...new Set([...copy.messages, ...Object.values(copy.activities), ...Object.values(copy.errors)])];
const dictionary = {};
for (const locale of ['en', 'ur', 'ko', 'ar']) {
  dictionary[locale] = Object.fromEntries(keys.map(key => {
    const value = translateText(key, locale);
    if (locale !== 'en' && value === key) throw Error(`Dashboard copy missing ${locale}: ${key}`);
    return [key, value];
  }));
}
const destination = path.join(root, 'public/dashboard');
fs.mkdirSync(destination, { recursive: true });
for (const file of ['index.html', 'dashboard.css', 'dashboard.js', 'auth.js', 'reports.js']) fs.copyFileSync(path.join(root, 'website/dashboard', file), path.join(destination, file));
fs.writeFileSync(path.join(destination, 'translations.js'), 'export const dictionary = ' + JSON.stringify(dictionary) + ';\nexport const activityLabels = ' + JSON.stringify(copy.activities) + ';\nexport const errorLabels = ' + JSON.stringify(copy.errors) + ';\n');
console.log('Built localized dashboard in public/dashboard/.');
