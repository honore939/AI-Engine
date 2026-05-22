/**
 * TypeScript → JavaScript converter
 * Uses @babel/core + @babel/preset-typescript to strip all TS syntax.
 * Renames .ts → .js  and  .tsx → .jsx
 */
const fs   = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ── 1. Install babel deps if missing ──────────────────────────────────────────
const deps = [
  '@babel/core',
  '@babel/preset-typescript',
  '@babel/preset-react',
  '@babel/preset-env',
];
try {
  require('@babel/core');
} catch {
  console.log('Installing Babel…');
  execSync(`npm install --save-dev ${deps.join(' ')}`, { cwd: path.resolve(__dirname, '..'), stdio: 'inherit' });
}

const babel = require('@babel/core');

// ── 2. Config ─────────────────────────────────────────────────────────────────
const SRC_DIR  = path.resolve(__dirname, '..', 'src');
const EXTS     = new Set(['.ts', '.tsx']);

const BABEL_CONFIG = {
  presets: [
    ['@babel/preset-env', { targets: { esmodules: true }, modules: false }],
    ['@babel/preset-react', { runtime: 'automatic' }],
    ['@babel/preset-typescript', { allExtensions: true, isTSX: true }],
  ],
};

// ── 3. Walk src/ ──────────────────────────────────────────────────────────────
function walk(dir) {
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) { walk(full); continue; }

    const ext = path.extname(full);
    if (!EXTS.has(ext)) continue;

    const src  = fs.readFileSync(full, 'utf-8');
    const newExt = ext === '.tsx' ? '.jsx' : '.js';
    const dest = full.slice(0, -ext.length) + newExt;

    let out;
    try {
      out = babel.transformSync(src, {
        ...BABEL_CONFIG,
        filename: full,       // lets babel detect .tsx
      }).code;
    } catch (e) {
      console.error(`  ✗ babel error in ${full}: ${e.message}`);
      continue;
    }

    fs.writeFileSync(dest, out, 'utf-8');
    fs.unlinkSync(full);
    console.log(`  ✔ ${path.relative(SRC_DIR, full)}  →  ${path.relative(SRC_DIR, dest)}`);
  }
}

console.log('\n── Converting src/ ──');
walk(SRC_DIR);

// ── 4. Convert vite.config.ts → vite.config.js ───────────────────────────────
const viteSrc  = path.resolve(__dirname, '..', 'vite.config.ts');
const viteDest = path.resolve(__dirname, '..', 'vite.config.js');
if (fs.existsSync(viteSrc)) {
  const raw = fs.readFileSync(viteSrc, 'utf-8');
  const out = babel.transformSync(raw, {
    ...BABEL_CONFIG,
    filename: 'vite.config.ts',
  }).code;
  fs.writeFileSync(viteDest, out, 'utf-8');
  fs.unlinkSync(viteSrc);
  console.log('\n  ✔ vite.config.ts → vite.config.js');
}

// ── 5. Remove tsconfig files ──────────────────────────────────────────────────
for (const f of ['tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json']) {
  const fp = path.resolve(__dirname, '..', f);
  if (fs.existsSync(fp)) { fs.unlinkSync(fp); console.log(`  ✔ deleted ${f}`); }
}

// ── 6. Remove TypeScript deps from package.json ───────────────────────────────
const pkgPath = path.resolve(__dirname, '..', 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));

const tsPackages = [
  'typescript',
  '@types/react',
  '@types/react-dom',
  '@types/node',
  'ts-node',
  '@typescript-eslint/eslint-plugin',
  '@typescript-eslint/parser',
];

for (const dep of tsPackages) {
  delete (pkg.devDependencies  || {})[dep];
  delete (pkg.dependencies     || {})[dep];
}

// Remove vite-env.d.ts reference if present
if (pkg.files) pkg.files = pkg.files.filter(f => !f.endsWith('.d.ts'));

fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf-8');
console.log('\n  ✔ Removed TypeScript packages from package.json');
console.log('\n── Done! Run:  npm run dev  ──\n');
