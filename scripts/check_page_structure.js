const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'client', 'lib', 'embeddedTemplates.ts');
const src = fs.readFileSync(file,'utf8');

// extract print3Template contents (between backticks after export const print3Template = )
const m = src.match(/export const print3Template\s*=\s*`([\s\S]*)`;/m);
if (!m) {
  console.error('print3Template not found in', file);
  process.exit(2);
}
const html = m[1];

function idx(s) { return html.indexOf(s); }
const pagePos = idx('<div class="page">');
if (pagePos === -1) {
  console.error('No <div class="page"> found');
  process.exit(2);
}

const checks = ['<div class="header">','<div class="profile">','<div class="section">','<div class="footer">'];
let ok = true;
for (const c of checks) {
  const p = idx(c);
  console.log(c, 'pos=', p);
  if (p === -1) {
    console.error('Missing', c);
    ok = false;
    continue;
  }
  if (p < pagePos) {
    console.error(c, 'is before .page (bad)');
    ok = false;
  }
}

// check that </body> exists after page and that at least one closing </div> appears after .page
const bodyPos = html.indexOf('</body>');
console.log('pagePos=', pagePos, 'bodyPos=', bodyPos);
if (bodyPos === -1) {
  console.error('No </body> found');
  ok = false;
} else if (bodyPos < pagePos) {
  console.error('</body> appears before .page (bad)');
  ok = false;
} else {
  const closingDivBetween = html.indexOf('</div>', pagePos);
  if (closingDivBetween === -1 || closingDivBetween > bodyPos) {
    console.error('No closing </div> found between .page and </body>');
    ok = false;
  }
}

if (ok) {
  console.log('\nResult: PASSED — header/profile/sections/footer are inside .page and page closes at expected position.');
  process.exit(0);
} else {
  console.error('\nResult: FAILED — page structure invalid.');
  process.exit(3);
}
