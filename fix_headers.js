const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else { 
            if (file.endsWith('.ts') || file.endsWith('.html')) results.push(file);
        }
    });
    return results;
}

const files = walk(path.join(__dirname, 'src', 'app', 'features'));
let changedCount = 0;

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let originalContent = content;

    // A universal regex that targets any flex container with justify-between and items-center 
    // that also has a margin-bottom (mb-2, mb-3, mb-4, mb-6, mb-8) typical of page headers.
    
    // Pattern 1: items-center justify-between
    content = content.replace(/class=["']flex\s+items-center\s+justify-between([^"']*mb-[1-8][^"']*)["']/g, (match, rest) => {
        return 'class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 ' + rest.trim().replace(/^gap-\d+\s*/, '') + '"';
    });
    
    // Pattern 2: justify-between items-center
    content = content.replace(/class=["']flex\s+justify-between\s+items-center([^"']*mb-[1-8][^"']*)["']/g, (match, rest) => {
        return 'class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 ' + rest.trim().replace(/^gap-\d+\s*/, '') + '"';
    });

    if (content !== originalContent) {
        fs.writeFileSync(file, content);
        changedCount++;
        console.log('Fixed universal layout in:', file);
    }
});

console.log('Total screens universally patched:', changedCount);
