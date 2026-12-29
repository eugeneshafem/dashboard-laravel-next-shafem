// Makes the English version of the panel (/en) from the Ukrainian one.
// The code is written once, in Ukrainian. This script copies it, takes the translations from en.json and puts /en into the links:
//   app/(uk)/…                                    → app/(en)/en/…
//   components, config, data, hooks, lib, types   → en/…
// Both folders are generated and are not in git. next.config.ts runs the script on every dev start and build.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const DICTIONARY = 'i18n/en.json';
const CODE = ['components', 'config', 'data', 'hooks', 'lib', 'types'];
const FOLDERS = [['app/(uk)', 'app/(en)/en'], ...CODE.map((name) => [name, `en/${name}`])];

const CYRILLIC = /[а-яіїєґё]/i;
// CLIENT: content languages of the English version are English, German and Polish instead of Ukrainian, Russian and English
const SWAP = { uk: 'en', ru: 'de', en: 'pl', UA: 'EN', RU: 'DE', EN: 'PL' };
const CONTENT = { ru: 'de', en: 'pl' };

const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');

function listFiles(folder) {
  return fs
    .readdirSync(path.join(ROOT, folder), { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => path.relative(path.join(ROOT, folder), path.join(entry.parentPath, entry.name)));
}

/** Names of the sections: /orders, /products… Links that start with them get /en. */
function sectionPattern() {
  const names = fs
    .readdirSync(path.join(ROOT, 'app/(uk)'), { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('['))
    .map((entry) => entry.name.replaceAll('.', '\\.'));
  return new RegExp(`^/(${names.join('|')})(?=[/?#]|$)`);
}

/** Changes that do not need the dictionary: quotes, the number sign, addresses of the shop. */
const adapt = (text) =>
  text
    .replaceAll('«', '“')
    .replaceAll('»', '”')
    .replace(/№\s?/g, '#')
    .replaceAll('/ru/', '/de/')
    .replaceAll('/ua/', '/en/');

/** English text of a record: has letters besides {tags}. */
const hasWords = (text) => /[a-z]{2}/i.test(text.replace(/\{.*?\}|<.*?>/g, ''));

function translateFile(file, dictionary, sections, missing) {
  // Pieces of code that are different in the English version: currencies, format of prices
  let original = read(file);
  for (const [from, to] of Object.entries(dictionary.code[file] ?? {})) {
    if (!original.includes(from)) missing.add(`${file}, code: ${from}`);
    original = original.replaceAll(from, () => to);
  }
  const amounts = dictionary.amounts[file];
  const source = ts.createSourceFile(file, original, ts.ScriptTarget.Latest, true);
  const code = source.text;
  const own = dictionary.files[file] ?? {};
  // Functions like text(uk, ru, en): the place of the language among the arguments
  const helpers = new Map();

  /** `language`: de or pl inside a text of a record in this language, otherwise English. */
  function translate(text, language) {
    if (language) {
      const ready = dictionary[language][text];
      if (ready === undefined && (language === 'de' ? CYRILLIC.test(text) : hasWords(text))) {
        missing.add(`${language}, ${file}: ${text}`);
      }
      return ready ?? adapt(text);
    }
    const found = own[text] ?? dictionary.texts[text];
    if (found !== undefined) return found;
    if (CYRILLIC.test(text)) missing.add(`${file}: ${text}`);
    return adapt(text);
  }

  const inQuotes = (text) => JSON.stringify(text);
  const inTemplate = (text) => text.replace(/[\\`]|\$\{/g, '\\$&');

  function literal(node, language) {
    const { text, parent } = node;
    if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isLiteralTypeNode(parent)) {
      const [, folder] = /^@\/(\w+)\//.exec(text) ?? [];
      if (CODE.includes(folder)) return inQuotes(text.replace('@/', '@/en/'));
    }
    if (SWAP[text]) return inQuotes(SWAP[text]);
    if (text === 'ua') return inQuotes('en');
    const next = sections.test(text) ? `/en${text}` : translate(text, language);
    if (next === text) return undefined;
    return ts.isJsxAttribute(parent) ? `{${inQuotes(next)}}` : inQuotes(next);
  }

  function template(node, language) {
    const spans = node.templateSpans;
    const text = node.head.text + spans.map((span, index) => `{${index}}${span.literal.text}`).join('');
    const next = sections.test(text) ? `/en${text}` : translate(text, language);
    if (next === text) return undefined;
    // The order of the values may be different in English
    const parts = next.split(/\{(\d+)\}/);
    return `\`${parts.map((part, index) => (index % 2 ? `\${${emit(spans[part].expression, language)}}` : inTemplate(part))).join('')}\``;
  }

  function jsxText(node, language) {
    const [, before, text, after] = /^(\s*)([^]*?)(\s*)$/.exec(node.text);
    const flat = text.replace(/\s+/g, ' ');
    const next = translate(flat, language);
    return next === flat ? undefined : before + next + after;
  }

  /** Prices in dollars: round sums are divided, so the totals of the orders stay right. */
  function amount(node) {
    const { parent } = node;
    const isAmount =
      (ts.isPropertyAssignment(parent) && amounts.names.includes(parent.name.text) && node.text >= 100) ||
      (ts.isCallExpression(parent) && amounts.call === parent.expression.getText());
    return isAmount ? String(node.text / dictionary.dollars) : undefined;
  }

  function replacement(node, language) {
    if (ts.isIdentifier(node)) return Object.hasOwn(SWAP, node.text) ? SWAP[node.text] : undefined;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return literal(node, language);
    if (ts.isTemplateExpression(node)) return template(node, language);
    if (ts.isJsxText(node)) return jsxText(node, language);
    if (amounts && ts.isNumericLiteral(node)) return amount(node);
    // { uk: 'Хром', ru: 'Хром', en: 'Chrome' } → { en: 'Chrome', de: 'Chrom', pl: 'Chrom' }
    if (ts.isPropertyAssignment(node) && CONTENT[node.name.text]) {
      return `${emit(node.name)}: ${emit(node.initializer, CONTENT[node.name.text])}`;
    }
    const names = ts.isCallExpression(node) && helpers.get(node.expression.getText());
    if (names) {
      const values = node.arguments.map((item, index) => emit(item, CONTENT[names[index]] ?? language));
      return `${node.expression.getText()}(${values.join(', ')})`;
    }
    return undefined;
  }

  function emit(node, language) {
    const changed = replacement(node, language);
    if (changed !== undefined) return changed;
    const start = ts.isJsxText(node) ? node.pos : node.getStart();
    const children = [];
    ts.forEachChild(node, (child) => void children.push(child));
    let result = '';
    let done = start;
    for (const child of children.sort((a, b) => a.pos - b.pos)) {
      const from = ts.isJsxText(child) ? child.pos : child.getStart();
      if (from < done) continue;
      result += code.slice(done, from) + emit(child, language);
      done = child.end;
    }
    return result + code.slice(done, node.end);
  }

  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const { name, initializer } of statement.declarationList.declarations) {
      if (!initializer || !ts.isArrowFunction(initializer)) continue;
      const names = initializer.parameters.map((parameter) => parameter.name.getText());
      if (names.includes('uk') && names.includes('ru')) helpers.set(name.getText(), names);
    }
  }
  return `// Generated from ${file}: do not edit.\n${emit(source)}\n`;
}

/** Rewrites only the files that changed, so the dev server reloads only them. */
export function buildEnglish() {
  const dictionary = JSON.parse(read(DICTIONARY));
  const sections = sectionPattern();
  const missing = new Set();
  for (const [from, to] of FOLDERS) {
    const files = listFiles(from);
    for (const name of files) {
      const target = path.join(ROOT, to, name);
      const text = /\.tsx?$/.test(name)
        ? translateFile(`${from}/${name}`.split(path.sep).join('/'), dictionary, sections, missing)
        : read(`${from}/${name}`);
      if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === text) continue;
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, text);
    }
    if (!fs.existsSync(path.join(ROOT, to))) continue;
    for (const name of listFiles(to)) if (!files.includes(name)) fs.rmSync(path.join(ROOT, to, name));
  }
  if (missing.size) {
    console.warn(`English version: ${missing.size} texts are not in ${DICTIONARY}, they are not translated:`);
    for (const text of missing) console.warn(`  ${text}`);
  }
  return missing.size;
}

/** Dev server: the English version follows the changes of the code. */
export function watchEnglish() {
  let timer;
  const rebuild = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        buildEnglish();
      } catch (error) {
        console.error('English version was not updated:', error);
      }
    }, 200);
  };
  for (const folder of ['i18n', ...FOLDERS.map(([from]) => from)]) {
    fs.watch(path.join(ROOT, folder), { recursive: true }, rebuild).unref();
  }
}

// node i18n/build-en.mjs
if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = buildEnglish() ? 1 : 0;
