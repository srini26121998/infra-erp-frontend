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

    content = content.replace(/class=["']flex\s+items-center\s+justify-between\s+bg-white/g, 'class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white');
    content = content.replace(/class=["']flex\s+justify-between\s+items-center\s+bg-white/g, 'class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white');

    if (content !== originalContent) {
        fs.writeFileSync(file, content);
        changedCount++;
        console.log('Fixed universal layout in:', file);
    }
});

console.log('Total screens universally patched:', changedCount);
