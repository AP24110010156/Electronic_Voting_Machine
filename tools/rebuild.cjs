/* Optional developer tool. Not used when opening the project. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');
const base = path.resolve(__dirname, '..');
const asm = path.join(base, 'backend', 'assembly', 'voting_core.asm');
const bin = path.join(base, 'backend', 'assembly', 'voting_core.bin');
const lst = path.join(base, 'backend', 'assembly', 'voting_core.lst');
const run = cp.spawnSync(process.env.NASM || 'nasm',
  ['-f', 'bin', asm, '-o', bin, '-l', lst], { encoding: 'utf8' });
if (run.error || run.status !== 0) {
  console.error(run.error ? run.error.message : run.stderr);
  console.error('Install NASM only if you want to rebuild the assembly.');
  process.exit(1);
}
const source = fs.readFileSync(asm, 'utf8').split(/\r?\n/);
const listing = {};
for (const line of fs.readFileSync(lst, 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\s*(\d+)\s+([0-9A-Fa-f]{8})\s+([0-9A-Fa-f]+)\s/);
  if (!m) continue;
  const num = Number(m[1]);
  listing[parseInt(m[2], 16)] = {
    line: num, bytes: m[3].match(/../g).join(' ').toUpperCase(),
    instruction: source[num - 1].split(';')[0].trim()
  };
}
const program = { bytes: Array.from(fs.readFileSync(bin)), listing: listing };
const output = '/* Generated from backend/assembly/voting_core.asm by tools/rebuild.cjs. */\n' +
  '(function(root){ const program = ' + JSON.stringify(program, null, 2) + ';\n' +
  'if(typeof module!=="undefined" && module.exports) module.exports=program;\n' +
  'root.VOTING_PROGRAM=program;\n})(typeof globalThis!=="undefined"?globalThis:this);\n';
fs.writeFileSync(path.join(base, 'backend', 'machine-code.js'), output);
console.log('Built ' + program.bytes.length + ' bytes and ' + Object.keys(listing).length + ' instruction mappings.');

const crypto=require('node:crypto');
const manifest={};
for(const file of ['voting_core.asm','voting_core.bin'])manifest[file]=crypto.createHash('sha256').update(fs.readFileSync(path.join(base,'backend','assembly',file))).digest('hex');
fs.writeFileSync(path.join(base,'backend','assembly','build.json'),JSON.stringify(manifest,null,2)+'\n');
