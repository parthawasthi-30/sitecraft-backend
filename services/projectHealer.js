// Makes every generated project runnable: fixes default exports, syntax,
// missing component files, and broken App.js.
import { checkSyntax } from './codeValidator.js';

const JS_RE = /\.(js|jsx)$/;

const ident = (s) => {
  const clean = String(s).replace(/[^A-Za-z0-9_]/g, '');
  const safe = clean.replace(/^[^A-Za-z_]+/, '') || 'Component';
  return safe.charAt(0).toUpperCase() + safe.slice(1);
};

const baseName = (p) => p.split('/').pop().replace(/\.(js|jsx|css)$/, '');
const isComponentPath = (p) => p.startsWith('/components/') && JS_RE.test(p);
const cleanText = (s) => String(s || '').replace(/[<>{}`'"\\]/g, '').trim() || 'Section';

// Turns "./components/Hero" (from "/App.js") into "/components/Hero"
function normalizePath(fromPath, target) {
  const parts = [...fromPath.split('/').slice(0, -1), ...target.split('/')];
  const out = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return '/' + out.join('/');
}

function resolveImport(fromPath, target, paths) {
  const resolved = normalizePath(fromPath, target);
  return [resolved, `${resolved}.js`, `${resolved}.jsx`].find((c) => paths.has(c)) ?? null;
}

// Removes stray "export default Name;" lines that duplicate or point to nothing
function fixDefaultExports(code) {
  const hasInlineDefault = /export\s+default\s+(async\s+)?(function|class)\b/.test(code);
  let seenDefault = false;
  const out = [];
  for (const line of code.split('\n')) {
    const m = line.match(/^\s*export\s+default\s+([A-Za-z_$][\w$]*)\s*;?\s*$/);
    if (m) {
      const declared = new RegExp(`\\b(function|const|let|var|class)\\s+${m[1]}\\b`).test(code);
      if (hasInlineDefault || seenDefault || !declared) continue;
      seenDefault = true;
    }
    out.push(line);
  }
  return out.join('\n');
}

// Adds "export default Name;" when the file declares Name but has no default export
function ensureDefaultExport(code, name) {
  if (/export\s+default\s/.test(code)) return code;
  if (new RegExp(`(function|const|let|class)\\s+${name}\\b`).test(code)) {
    return code.trimEnd() + `\n\nexport default ${name};\n`;
  }
  return null;
}

function stubComponent(name, description) {
  const title = name.replace(/([a-z])([A-Z])/g, '$1 $2');
  return `import React from 'react';

export default function ${name}() {
  return (
    <section className='py-16 px-6 md:px-12 bg-white'>
      <div className='max-w-7xl mx-auto'>
        <h2 className='text-3xl font-bold text-zinc-900 mb-4'>${title}</h2>
        <p className='text-zinc-600'>${cleanText(description)}</p>
      </div>
    </section>
  );
}
`;
}

const rank = (p) => (/Header/i.test(p) ? 0 : /Footer/i.test(p) ? 9 : 5);

function buildApp(files) {
  const comps = Object.keys(files)
    .filter(isComponentPath)
    .sort((a, b) => rank(a) - rank(b));
  const imports = comps.map((p) => `import ${ident(baseName(p))} from '.${p}';`);
  const renders = comps.map((p) => `      <${ident(baseName(p))} />`);
  const css = '/styles.css' in files ? "import './styles.css';\n" : '';

  return `import React from 'react';
${css}${imports.join('\n')}

export default function App() {
  return (
    <div className='min-h-screen bg-white text-zinc-900'>
${renders.join('\n')}
    </div>
  );
}
`;
}

export function healProject(files, plan) {
  const log = [];
  const healed = {};
  for (const [rawPath, content] of Object.entries(files || {})) {
    healed[rawPath.startsWith('/') ? rawPath : '/' + rawPath] = content;
  }

  const descriptionOf = (path) =>
    plan?.files?.find((f) => f.path === path)?.description || 'Content section';

  // 1. Per-file fixes: default exports and syntax
  let rebuildApp = !('/App.js' in healed);
  for (const path of Object.keys(healed)) {
    if (!JS_RE.test(path)) continue;
    const name = ident(baseName(path));
    const fixed = ensureDefaultExport(fixDefaultExports(healed[path] || ''), name);
    if (fixed !== null && checkSyntax(fixed).ok) {
      healed[path] = fixed;
      continue;
    }
    if (path === '/App.js') {
      rebuildApp = true;
      log.push('/App.js was invalid, will rebuild');
    } else {
      healed[path] = stubComponent(name, descriptionOf(path));
      log.push(`Replaced invalid ${path} with placeholder`);
    }
  }

  // 2. Missing imports: create placeholders so nothing crashes
  const paths = new Set(Object.keys(healed));
  for (const path of Object.keys(healed)) {
    if (!JS_RE.test(path)) continue;
    for (const m of healed[path].matchAll(/(?:from|import)\s+['"](\.{1,2}\/[^'"]+)['"]/g)) {
      const target = m[1];
      if (resolveImport(path, target, paths)) continue;

      const wanted = normalizePath(path, target);
      if (wanted.endsWith('.css')) {
        healed[wanted] = `/* ${wanted} - placeholder */\n`;
      } else {
        const filePath = JS_RE.test(wanted) ? wanted : `${wanted}.js`;
        healed[filePath] = stubComponent(ident(baseName(filePath)), descriptionOf(filePath));
        log.push(`Created placeholder for missing ${filePath}`);
      }
      paths.add(wanted.endsWith('.css') ? wanted : (JS_RE.test(wanted) ? wanted : `${wanted}.js`));
    }
  }

  // 3. Make sure styles.css exists
  if (!healed['/styles.css']) healed['/styles.css'] = '/* default styles */\n';

  // 4. Rebuild App.js from the components that actually exist
  if (rebuildApp) {
    healed['/App.js'] = buildApp(healed);
    log.push('Rebuilt /App.js from existing components');
  }

  return { files: healed, log };
}