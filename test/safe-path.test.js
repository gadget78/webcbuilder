// Tests for safe-path.js (TJ / Electro⚡Nickels). No packages needed.
// Run: node test/safe-path.test.js
const fs = require('fs'), path = require('path'), os = require('os');
const { inside, isPlainName } = require('../safe-path.js');

let pass = 0, fail = 0;
const ok = (c, m) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + m); };

const top = fs.mkdtempSync(path.join(os.tmpdir(), 'wcb-path-'));
const root = path.join(top, 'public');
fs.mkdirSync(path.join(root, 'a', 'b'), { recursive: true });
fs.writeFileSync(path.join(root, 'a', 'b', 'x.txt'), 'x');
fs.writeFileSync(path.join(top, 'secret.txt'), 's');

// Valid
ok(inside(root, '') === path.resolve(root), 'empty path is the root');
ok(inside(root, undefined) === path.resolve(root), 'missing path is the root');
ok(inside(root, '', { allowRoot: false }) === null, 'root refused when allowRoot is false');
ok(inside(root, 'a/b/x.txt') === path.resolve(root, 'a/b/x.txt'), 'nested file allowed');
ok(inside(root, 'a\\b\\x.txt') === path.resolve(root, 'a/b/x.txt'), 'backslash separators allowed');
ok(inside(root, 'a/./b/../b/x.txt') === path.resolve(root, 'a/b/x.txt'), 'dots that stay inside allowed');
ok(inside(root, 'a..b.txt') === path.resolve(root, 'a..b.txt'), 'name containing ".." allowed');
ok(inside(root, 'new/folder/y.txt') === path.resolve(root, 'new/folder/y.txt'), 'not-yet-existing path allowed');
ok(inside(root, 'test folder/Gadget-millium-·-Panel.mp4') !== null, 'spaces and unicode allowed');

// Refused
ok(inside(root, '../secret.txt') === null, '.. out refused');
ok(inside(root, 'a/../../secret.txt') === null, 'nested .. out refused');
ok(inside(root, '..\\secret.txt') === null, 'backslash .. out refused');
ok(inside(root, '/etc/passwd') === null, 'absolute posix path refused');
ok(inside(root, '\\\\server\\share') === null, 'UNC path refused');
ok(inside(root, 'C:\\Windows') === null, 'drive path refused');
ok(inside(root, 'c:x') === null, 'drive-relative path refused');
ok(inside(root, 'a\0b') === null, 'NUL byte refused');
ok(inside(root, 42) === null && inside(root, ['a']) === null && inside(root, {}) === null, 'non-string refused');
ok(inside(root, decodeURIComponent('%2e%2e%2fsecret.txt')) === null, 'URL-encoded .. refused after decoding');
ok(inside(root, '..') === null && inside(root, 'a/../..') === null, 'bare .. refused');

// Symlink escape
let linked = true;
try { fs.symlinkSync(top, path.join(root, 'out'), 'dir'); } catch (e) { linked = false; }
if (linked) {
  ok(inside(root, 'out/secret.txt') === null, 'symlink pointing outside refused');
  ok(inside(root, 'out/new/file.txt') === null, 'new file under an outside symlink refused');
} else {
  console.log('SKIP symlink checks (this OS user cannot make symlinks)');
}

// Plain names for upload chunks
ok(isPlainName('video.mp4') && isPlainName('a..b.txt') && isPlainName('Gadget-·-Panel.mp4'), 'plain names allowed');
ok(!isPlainName('../x') && !isPlainName('a/b') && !isPlainName('a\\b') && !isPlainName('..') && !isPlainName('.') && !isPlainName('') && !isPlainName('a\0') && !isPlainName(5), 'names with folders or tricks refused');

console.log(pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
