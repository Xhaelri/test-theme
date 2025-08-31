const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const command = args[0];
const targetDir = './src/views/components/home';

// ========== Helper: Recursive walk ==========

function walkTwigFiles(dir, callback) {
  fs.readdirSync(dir).forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      walkTwigFiles(fullPath, callback);
    } else if (file.endsWith('.twig')) {
      callback(fullPath, file);
    }
  });
}

// ========== Helper: Format Attributes ==========
function formatHTML(content) {
  const lines = content
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  const result = [];
  let currentTag = [];
  let insideTag = false;

  for (let line of lines) {
    if (line.startsWith('<') && !line.startsWith('</') && !line.endsWith('>')) {
      insideTag = true;
      currentTag.push(line);
      continue;
    }

    if (insideTag) {
      currentTag.push(line);
      if (line.endsWith('>')) {
        result.push(currentTag.join(' ').replace(/\s+/g, ' ')); 
        currentTag = [];
        insideTag = false;
      }
      continue;
    }

    result.push(line);
  }

  return result
    .join('\n')
    .replace(/>\s*</g, '>\n<') 
    .replace(/({{[\s\S]*?}}|{%-?[\s\S]*?%-?})/g, '\n$1\n') 
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean)
    .join('\n');
}


// ========== Command: Inject block ==========

if (command === 'inject') {
  walkTwigFiles(targetDir, (filePath, fileName) => {
    if (!/^[A-Z]/.test(fileName)) return; 

    const content = fs.readFileSync(filePath, 'utf8');

    if (content.includes('{% set c = component %}')) {
      console.log(`⏭️  Skipped (already has block): ${fileName}`);
      return;
    }

    const name = path.basename(fileName, '.twig');
    const block = `{% set c = component %}

<section class="s-block ${name} {{ not c.notmrb ? theme.settings.get('sp_com_cu') }}" aria-label="Section ${name}-{{position}}" id="${name}-{{position}}">
  <div class="{{ c.has_container ? 'container' }}">
  
  </div>
</section>\n\n`;

    fs.writeFileSync(filePath, block + content);
    console.log(`✅ Injected in: ${fileName}`);
  });
}

// ========== Command: Minify ==========

else if (command === 'minify') {
  walkTwigFiles(targetDir, (filePath, fileName) => {
    let content = fs.readFileSync(filePath, 'utf8');
    const minified = content
      .replace(/\s{2,}/g, ' ')
      .replace(/\n\s*/g, '')
      .replace(/>\s+</g, '><');

    fs.writeFileSync(filePath, minified);
    console.log(`✅ Minified: ${fileName}`);
  });
}

// ========== Command: Format ==========

else if (command === 'format') {
  walkTwigFiles(targetDir, (filePath, fileName) => {
    const content = fs.readFileSync(filePath, 'utf8');
    const formatted = formatHTML(content);
    fs.writeFileSync(filePath, formatted + '\n');
    console.log(`✅ Formatted: ${fileName}`);
  });
}

// ========== Help / Fallback ==========

else {
  console.log(`
Usage:
  node local.js inject   → Inject Twig block in files starting with capital letter
  node local.js minify   → Minify all .twig files
  node local.js format   → Format and indent all .twig files
`);
}
