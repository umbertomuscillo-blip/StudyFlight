const fs = require('fs');
const jsCode = fs.readFileSync('script.js', 'utf8');
const htmlCode = fs.readFileSync('index.html', 'utf8');

const idRegex = /getElementById\(['"]([^'"]+)['"]\)/g;
const qsRegex = /querySelector\(['"]\.([^'"]+)['"]\)/g;

let match;
const jsIds = new Set();
while ((match = idRegex.exec(jsCode)) !== null) jsIds.add(match[1]);

const jsClasses = new Set();
while ((match = qsRegex.exec(jsCode)) !== null) jsClasses.add(match[1]);

console.log("Checking IDs...");
for (const id of jsIds) {
    if (!htmlCode.includes(`id="${id}"`)) {
        console.log("MISSING ID in HTML:", id);
    }
}

console.log("Checking Classes...");
for (const cls of jsClasses) {
    if (!htmlCode.includes(`class="${cls}"`) && !htmlCode.includes(` ${cls} `) && !htmlCode.includes(`"${cls} `) && !htmlCode.includes(` ${cls}"`)) {
        console.log("POSSIBLY MISSING CLASS in HTML:", cls);
    }
}
