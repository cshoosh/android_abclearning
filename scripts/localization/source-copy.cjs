const ts = require('typescript');
const fs = require('node:fs');
const path = require('node:path');

const sourceDirectories = [
  'app',
  'components',
  'features',
  'data',
  'domain',
  'hooks',
  'services',
  'store',
];
const copyNames = new Set([
  'title',
  'subtitle',
  'label',
  'description',
  'message',
  'dialogTitle',
  'prompt',
  'hint',
  'text',
  'name',
  'word',
  'tab',
  'accessibilityLabel',
  'accessibilityHint',
  'placeholder',
  'headerTitle',
]);

function extractCopy(source, file = 'example.tsx') {
  const tree = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const nativeTextNames = new Set();
  for (const statement of tree.statements) {
    if (
      ts.isImportDeclaration(statement) &&
      statement.moduleSpecifier.text === 'react-native'
    ) {
      const bindings = statement.importClause?.namedBindings;
      if (bindings && ts.isNamedImports(bindings)) {
        for (const binding of bindings.elements) {
          if ((binding.propertyName ?? binding.name).text === 'Text')
            nativeTextNames.add(binding.name.text);
        }
      }
    }
  }
  const result = [];
  function visit(node) {
    if (
      ts.isJsxText(node) ||
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateExpression(node)
    ) {
      const parent = node.parent;
      let context = parent;
      while (
        context &&
        (ts.isConditionalExpression(context) ||
          ts.isParenthesizedExpression(context) ||
          ts.isJsxExpression(context))
      )
        context = context.parent;
      const name =
        context &&
        (ts.isPropertyAssignment(context) || ts.isJsxAttribute(context))
          ? context.name.getText(tree).replace(/['"]/g, '')
          : '';
      const explicit =
        ts.isJsxText(node) ||
        copyNames.has(name) ||
        (context &&
          ts.isCallExpression(context) &&
          /^(translateText|translateLearningWord|translateColorShapeName)$/.test(
            context.expression.getText(tree),
          ) &&
          context.arguments[0] === node);
      const template = ts.isTemplateExpression(node);
      const value = ts.isJsxText(node)
        ? node.text.replace(/\s+/g, ' ').trim()
        : template
          ? node.head.text +
            node.templateSpans
              .map(
                (span) =>
                  '${' +
                  span.expression.getText(tree) +
                  '}' +
                  span.literal.text,
              )
              .join('')
          : node.text;
      const technical =
        ts.isImportDeclaration(parent) ||
        ts.isExportDeclaration(parent) ||
        ts.isLiteralTypeNode(parent) ||
        (ts.isPropertyAssignment(parent) && parent.name === node) ||
        /^([./#]|https?:|\w+:\/\/)/.test(value) ||
        (context &&
          ts.isCallExpression(context) &&
          /^(require|console\..*)$/.test(context.expression.getText(tree))) ||
        (context &&
          ts.isNewExpression(context) &&
          context.expression.getText(tree) === 'Error') ||
        /[\u0600-\u06ff\uac00-\ud7af]/.test(value) ||
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ||
        /^(CREATE TABLE|SELECT |INSERT )/.test(value) ||
        (ts.isJsxAttribute(context) &&
          context.parent.parent.tagName.getText(tree) === 'meta');
      // Include prose assigned to variables/arrays as well as direct UI literals.
      const prose = /^[A-Za-z][a-zA-Z’',!?]*(?:\s|\$\{).*[a-zA-Z]/.test(value);
      let ancestor = node.parent;
      while (
        ancestor &&
        !ts.isJsxAttribute(ancestor) &&
        !ts.isSourceFile(ancestor)
      )
        ancestor = ancestor.parent;
      const nativeAttribute =
        ancestor &&
        ts.isJsxAttribute(ancestor) &&
        /^(accessibility(Label|Hint)|placeholder)$/.test(
          ancestor.name.getText(tree),
        ) &&
        /^(Pressable|View|Image|Svg|TextInput|Animated\.View)$/.test(
          ancestor.parent.parent.tagName.getText(tree),
        );
      let localized = false;
      for (
        let current = node.parent;
        current && current !== ancestor;
        current = current.parent
      ) {
        if (
          ts.isCallExpression(current) &&
          /^(translateText|translateColorShapeName|translateLearningWord)$/.test(
            current.expression.getText(tree),
          )
        )
          localized = true;
      }
      let nativeText = false;
      for (let current = node.parent; current; current = current.parent) {
        if (
          ts.isJsxElement(current) &&
          nativeTextNames.has(current.openingElement.tagName.getText(tree))
        ) {
          nativeText = true;
          break;
        }
      }
      const unlocalized = Boolean(
        (nativeAttribute || nativeText) && !localized,
      );
      const hasEnglish = template
        ? /[A-Za-z]{2}/.test(
            node.head.text +
              node.templateSpans.map((span) => span.literal.text).join(''),
          )
        : /[A-Za-z]{2}/.test(value);
      if (
        !technical &&
        hasEnglish &&
        (explicit || prose || /^[A-Z][a-z]+$/.test(value))
      ) {
        result.push({
          unlocalized,
          segments: template
            ? [
                node.head.text,
                ...node.templateSpans.map((span) => span.literal.text),
              ]
            : undefined,
          contentKey:
            name === 'en' && ts.isPropertyAssignment(parent.parent?.parent)
              ? parent.parent.parent.name.getText(tree).replace(/['\"]/g, '')
              : undefined,
          file,
          line:
            tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1,
          value,
          template,
        });
      }
      if (template) return; // The whole message, not interpolation fragments, is the translation unit.
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  return result;
}

function collectCopy(root = path.resolve(__dirname, '../..')) {
  const result = [];
  function walk(directory) {
    if (!fs.existsSync(directory)) return;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const absolute = path.join(directory, entry.name);
      if (entry.isDirectory()) walk(absolute);
      else if (
        /\.tsx?$/.test(entry.name) &&
        !/\.(test|d)\.tsx?$/.test(entry.name)
      ) {
        result.push(
          ...extractCopy(
            fs.readFileSync(absolute, 'utf8'),
            path.relative(root, absolute),
          ),
        );
      }
    }
  }
  sourceDirectories.forEach((directory) => walk(path.join(root, directory)));
  return result;
}
module.exports = { extractCopy, collectCopy };
