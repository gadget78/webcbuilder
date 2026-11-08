// Path containment for WebCBuilder file routes.
// Added by TJ (Electro⚡Nickels), November 2026.
//
// Every route that takes a file or folder path from the client resolves it
// through inside(root, rel). It returns the absolute path only when the result
// stays inside root, and null otherwise. That refuses:
//   - absolute paths (/etc/x, C:\x, \\server\x),
//   - any ".." segment that climbs out (a/../../x), after URL-decoding by Express,
//   - NUL bytes and non-string input,
//   - symlinks inside root that point outside it (checked on the deepest part
//     of the path that already exists).
// Names that merely contain dots, like "a..b.txt", are allowed.

const fs = require('fs');
const path = require('path');

function isInside(root, full) {
  const rel = path.relative(root, full);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

// Resolve rel under root. allowRoot: whether the root folder itself is a valid answer.
function inside(root, rel, { allowRoot = true } = {}) {
  if (rel === undefined || rel === null) rel = '';
  if (typeof rel !== 'string' || rel.includes('\0')) return null;
  const clean = rel.replace(/\\/g, '/');
  if (clean.startsWith('/') || /^[a-zA-Z]:/.test(clean) || path.isAbsolute(rel)) return null;

  const rootAbs = path.resolve(root);
  const full = path.resolve(rootAbs, clean);
  if (!isInside(rootAbs, full)) return null;
  if (!allowRoot && full === rootAbs) return null;

  // Symlink check: the real location of the deepest existing part must still be inside root.
  let realRoot;
  try { realRoot = fs.realpathSync(rootAbs); } catch (e) { return full; } // root not made yet
  let probe = full;
  while (!fs.existsSync(probe) && probe !== rootAbs) probe = path.dirname(probe);
  let realProbe;
  try { realProbe = fs.realpathSync(probe); } catch (e) { return null; }
  if (!isInside(realRoot, realProbe)) return null;
  return full;
}

// A single file name with no folder part (for upload chunk names).
function isPlainName(name) {
  return typeof name === 'string' && name.length > 0 && name.length <= 255 &&
    !/[\/\\\0]/.test(name) && name !== '.' && name !== '..';
}

module.exports = { inside, isPlainName };
