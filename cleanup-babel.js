const fs = require('fs');
const path = require('path');

function cleanBabelHelpers(code) {
  // Remove Babel helper functions at the top
  code = code.replace(/^function\s+_[a-zA-Z0-9]+\([^)]*\)\s*\{[\s\S]*?\n\}/gm, '');
  code = code.replace(/^function\s+_[a-zA-Z0-9]+\([^)]*\)\s*\{[\s\S]*?\n\}\s*\n/gm, '');
  
  // Remove jsx-runtime imports
  code = code.replace(/import\s*\{\s*jsx\s+as\s+_jsx,?\s*jsxs\s+as\s+_jsxs,?\s*Fragment\s+as\s+_Fragment\s*\}\s+from\s+["']react\/jsx-runtime["'];?\n/g, '');
  code = code.replace(/import\s*\{\s*jsx\s+as\s+_jsx,?\s*jsxs\s+as\s+_jsxs\s*\}\s+from\s+["']react\/jsx-runtime["'];?\n/g, '');
  code = code.replace(/import\s*\{\s*jsx\s+as\s+_jsx\s*\}\s+from\s+["']react\/jsx-runtime["'];?\n/g, '');
  
  return code;
}

const srcDir = './src';
let count = 0;

function walkDir(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory() && !file.includes('node_modules')) {
      walkDir(fullPath);
    } else if (file.endsWith('.jsx')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      if (content.includes('react/jsx-runtime')) {
        const cleaned = cleanBabelHelpers(content);
        fs.writeFileSync(fullPath, cleaned);
        count++;
        console.log('✓ Cleaned: ' + fullPath.replace(/.*src/, 'src'));
      }
    }
  });
}

walkDir(srcDir);
console.log('\n✅ Total files cleaned: ' + count);
