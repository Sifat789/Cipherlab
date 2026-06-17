/* ============================================================
   CIPHER ALGORITHMS - JAVASCRIPT IMPLEMENTATIONS
   Cryptanalysis & Cipher Simulator
   ============================================================
   Ciphers Implemented:
   1. Caesar Cipher
   2. Monoalphabetic Substitution Cipher
   3. Vigenère Cipher
   4. Playfair Cipher
   5. Hill Cipher (2×2)
   Plus: Frequency Analysis, Cipher Comparison Table
   ============================================================ */

'use strict';

// ─────────────────────────────────────────────
// UTILITY FUNCTIONS
// ─────────────────────────────────────────────

/**
 * Clean input: remove non-alpha characters, convert to uppercase.
 * @param {string} str
 * @returns {string}
 */
function cleanAlpha(str) {
  return str.toUpperCase().replace(/[^A-Z]/g, '');
}

/**
 * Show a message element for a set duration.
 * @param {HTMLElement} el
 * @param {string} text
 * @param {'error'|'success'} type
 */
function showMsg(el, text, type = 'error') {
  if (!el) return;
  el.textContent = text;
  el.className = `cipher-msg ${type} show`;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.className = 'cipher-msg'; }, 4000);
}

/**
 * Modulo that always returns non-negative values.
 * @param {number} a
 * @param {number} m
 * @returns {number}
 */
function mod(a, m) {
  return ((a % m) + m) % m;
}

/**
 * Copy text to clipboard and update button text briefly.
 */
function copyOutput(btnEl, sourceId) {
  const src  = document.getElementById(sourceId);
  const text = src ? src.textContent : '';
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    const orig = btnEl.textContent;
    btnEl.textContent = '✓ Copied';
    setTimeout(() => { btnEl.textContent = orig; }, 1500);
  });
}


// ─────────────────────────────────────────────
// 1. CAESAR CIPHER
// ─────────────────────────────────────────────

/**
 * Caesar Cipher: shifts each letter by a fixed number.
 * Encrypt: C = (P + key) mod 26
 * Decrypt: P = (C - key) mod 26
 *
 * @param {string} text  - Plaintext or ciphertext
 * @param {number} shift - Shift value (0-25)
 * @param {boolean} encrypt - true = encrypt, false = decrypt
 * @returns {string}
 */
function caesarCipher(text, shift, encrypt) {
  shift = mod(parseInt(shift) || 0, 26);
  if (!encrypt) shift = (26 - shift) % 26;

  return text.split('').map(ch => {
    const isUpper = ch >= 'A' && ch <= 'Z';
    const isLower = ch >= 'a' && ch <= 'z';
    if (!isUpper && !isLower) return ch;          // preserve non-alpha
    const base  = isUpper ? 65 : 97;
    const plain = ch.charCodeAt(0) - base;
    return String.fromCharCode(((plain + shift) % 26) + base);
  }).join('');
}

function caesarProcess(encrypt) {
  const input  = document.getElementById('caesar-input').value;
  const shift  = document.getElementById('caesar-shift').value;
  const msgEl  = document.getElementById('caesar-msg');
  const outEl  = document.getElementById('caesar-output');

  if (!input.trim()) { showMsg(msgEl, '⚠️ Please enter some text.'); return; }
  if (isNaN(shift) || shift === '') { showMsg(msgEl, '⚠️ Please enter a valid shift key (0–25).'); return; }

  const result = caesarCipher(input, shift, encrypt);
  outEl.textContent = result;

  // Build step demo
  buildCaesarSteps(input, parseInt(shift), encrypt);
}

function buildCaesarSteps(text, shift, encrypt) {
  const demoEl = document.getElementById('caesar-step-demo');
  if (!demoEl) return;
  const s = encrypt ? mod(shift, 26) : mod(26 - shift, 26);
  let html = '<div style="color:var(--accent-cyan);margin-bottom:8px;">── Step-by-Step ──</div>';
  let count = 0;
  for (const ch of text) {
    if (count >= 8) { html += '<div style="color:var(--text-muted);">… (showing first 8 characters)</div>'; break; }
    if (/[A-Za-z]/.test(ch)) {
      const base = ch === ch.toUpperCase() ? 65 : 97;
      const code = ch.charCodeAt(0) - base;
      const res  = (code + s) % 26 + base;
      html += `<div class="step-demo-line"><span>${ch}(${code}) + ${s} = ${code + s} mod 26 = ${(code+s)%26}</span><span>→ ${String.fromCharCode(res)}</span></div>`;
      count++;
    }
  }
  demoEl.innerHTML = html;
  demoEl.classList.add('show');
}

function caesarClear() {
  ['caesar-input','caesar-shift'].forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
  const out = document.getElementById('caesar-output');
  const demo = document.getElementById('caesar-step-demo');
  if (out)  out.textContent  = '';
  if (demo) { demo.innerHTML = ''; demo.classList.remove('show'); }
}


// ─────────────────────────────────────────────
// 2. MONOALPHABETIC SUBSTITUTION CIPHER
// ─────────────────────────────────────────────

/**
 * Monoalphabetic Cipher: each letter maps to a fixed unique letter.
 * @param {string} text
 * @param {string} key - 26-letter substitution alphabet (A-Z)
 * @param {boolean} encrypt
 * @returns {string}
 */
function monoProcess(encrypt) {
  const input  = document.getElementById('mono-input').value;
  const rawKey = document.getElementById('mono-key').value.toUpperCase().replace(/[^A-Z]/g, '');
  const msgEl  = document.getElementById('mono-msg');
  const outEl  = document.getElementById('mono-output');

  if (!input.trim()) { showMsg(msgEl, '⚠️ Please enter some text.'); return; }
  if (rawKey.length !== 26) { showMsg(msgEl, '⚠️ Key must contain exactly 26 unique letters (A-Z).'); return; }
  if (new Set(rawKey).size !== 26) { showMsg(msgEl, '⚠️ Key must not have duplicate letters.'); return; }

  const plain  = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const cipher = rawKey;

  // Build inverse for decryption
  const inverseKey = Array(26);
  for (let i = 0; i < 26; i++) inverseKey[cipher.charCodeAt(i) - 65] = plain[i];

  const result = input.split('').map(ch => {
    const upper   = ch.toUpperCase();
    const isUpper = ch === upper;
    if (!/[A-Z]/.test(upper)) return ch;
    const idx = upper.charCodeAt(0) - 65;
    const res = encrypt ? cipher[idx] : inverseKey[idx];
    return isUpper ? res : res.toLowerCase();
  }).join('');

  outEl.textContent = result;
  showMsg(msgEl, `✅ ${encrypt ? 'Encrypted' : 'Decrypted'} successfully!`, 'success');
}

function monoGenerateKey() {
  // Generate a random permutation of A-Z
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  for (let i = alpha.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [alpha[i], alpha[j]] = [alpha[j], alpha[i]];
  }
  const keyEl = document.getElementById('mono-key');
  if (keyEl) keyEl.value = alpha.join('');
}

function monoClear() {
  ['mono-input','mono-key'].forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
  const out = document.getElementById('mono-output');
  if (out) out.textContent = '';
}


// ─────────────────────────────────────────────
// 3. VIGENÈRE CIPHER
// ─────────────────────────────────────────────

/**
 * Vigenère Cipher: polyalphabetic cipher using a keyword.
 * Encrypt: Ci = (Pi + Ki) mod 26
 * Decrypt: Pi = (Ci - Ki + 26) mod 26
 *
 * @param {string} text
 * @param {string} key - Keyword (letters only)
 * @param {boolean} encrypt
 * @returns {string}
 */
function vigenereCipher(text, key, encrypt) {
  const cleanKey = cleanAlpha(key);
  if (!cleanKey) return '';
  let keyIdx = 0;

  return text.split('').map(ch => {
    const isUpper = ch >= 'A' && ch <= 'Z';
    const isLower = ch >= 'a' && ch <= 'z';
    if (!isUpper && !isLower) return ch;

    const base  = isUpper ? 65 : 97;
    const pCode = ch.charCodeAt(0) - base;
    const kCode = cleanKey.charCodeAt(keyIdx % cleanKey.length) - 65;
    const shift = encrypt ? kCode : (26 - kCode);
    keyIdx++;
    return String.fromCharCode(mod(pCode + shift, 26) + base);
  }).join('');
}

function vigenereProcess(encrypt) {
  const input  = document.getElementById('vig-input').value;
  const key    = document.getElementById('vig-key').value;
  const msgEl  = document.getElementById('vig-msg');
  const outEl  = document.getElementById('vig-output');

  if (!input.trim()) { showMsg(msgEl, '⚠️ Please enter some text.'); return; }
  if (!cleanAlpha(key)) { showMsg(msgEl, '⚠️ Please enter a keyword (letters only).'); return; }

  const result = vigenereCipher(input, key, encrypt);
  outEl.textContent = result;
  buildVigenereSteps(input, cleanAlpha(key), encrypt);
}

function buildVigenereSteps(text, key, encrypt) {
  const demoEl = document.getElementById('vig-step-demo');
  if (!demoEl) return;
  let html = '<div style="color:var(--accent-green);margin-bottom:8px;">── Step-by-Step ──</div>';
  let keyIdx = 0, count = 0;
  for (const ch of text) {
    if (count >= 8) { html += '<div style="color:var(--text-muted);">…</div>'; break; }
    if (/[A-Za-z]/.test(ch)) {
      const base  = ch === ch.toUpperCase() ? 65 : 97;
      const pCode = ch.charCodeAt(0) - base;
      const kCode = key.charCodeAt(keyIdx % key.length) - 65;
      const shift = encrypt ? kCode : (26 - kCode);
      const res   = mod(pCode + shift, 26) + base;
      html += `<div class="step-demo-line"><span>${ch.toUpperCase()}(${pCode}) ${encrypt?'+':'-'} ${key[keyIdx%key.length]}(${kCode}) = mod 26</span><span>→ ${String.fromCharCode(res).toUpperCase()}</span></div>`;
      keyIdx++; count++;
    }
  }
  demoEl.innerHTML = html;
  demoEl.classList.add('show');
}

function vigenereClear() {
  ['vig-input','vig-key'].forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
  const out = document.getElementById('vig-output');
  const demo = document.getElementById('vig-step-demo');
  if (out) out.textContent = '';
  if (demo) { demo.innerHTML = ''; demo.classList.remove('show'); }
}


// ─────────────────────────────────────────────
// 4. PLAYFAIR CIPHER
// ─────────────────────────────────────────────

let playfairMatrix = [];

/**
 * Generate the 5×5 Playfair matrix from a key.
 * I and J are merged into the same cell.
 * @param {string} key
 * @returns {string[][]} 5×5 matrix
 */
function generatePlayfairMatrix(key) {
  const seen  = new Set();
  const clean = cleanAlpha(key).replace(/J/g, 'I');
  let order   = '';

  for (const ch of clean + 'ABCDEFGHIKLMNOPQRSTUVWXYZ') {
    const c = ch === 'J' ? 'I' : ch;
    if (!seen.has(c)) { seen.add(c); order += c; }
  }

  const matrix = [];
  for (let r = 0; r < 5; r++) matrix.push(order.slice(r * 5, r * 5 + 5).split(''));
  return matrix;
}

function playfairFindPos(matrix, ch) {
  ch = ch === 'J' ? 'I' : ch;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (matrix[r][c] === ch) return { r, c };
    }
  }
  return null;
}

/**
 * Prepare plaintext into digraphs for Playfair.
 * Handles double letters and odd-length texts.
 */
function playfairPrepare(text) {
  const clean = cleanAlpha(text).replace(/J/g, 'I');
  let pairs   = [];
  let i       = 0;
  while (i < clean.length) {
    const a = clean[i];
    let b   = clean[i + 1] || 'X';
    if (a === b) { b = 'X'; i++; }
    else { i += 2; }
    pairs.push([a, b]);
  }
  if (pairs.length === 0) return [];
  // If last pair is incomplete
  const last = pairs[pairs.length - 1];
  if (!last[1] || last[1] === '') last[1] = 'X';
  return pairs;
}

/**
 * Playfair encrypt/decrypt a pair of characters.
 */
function playfairProcessPair(matrix, a, b, encrypt) {
  const pa = playfairFindPos(matrix, a);
  const pb = playfairFindPos(matrix, b);
  if (!pa || !pb) return [a, b];

  const dir = encrypt ? 1 : -1;

  if (pa.r === pb.r) {
    // Same row
    return [
      matrix[pa.r][mod(pa.c + dir, 5)],
      matrix[pb.r][mod(pb.c + dir, 5)],
    ];
  } else if (pa.c === pb.c) {
    // Same column
    return [
      matrix[mod(pa.r + dir, 5)][pa.c],
      matrix[mod(pb.r + dir, 5)][pb.c],
    ];
  } else {
    // Rectangle swap
    return [
      matrix[pa.r][pb.c],
      matrix[pb.r][pa.c],
    ];
  }
}

function playfairGenerateMatrix() {
  const keyEl = document.getElementById('playfair-key');
  const msgEl = document.getElementById('playfair-msg');
  if (!keyEl) return;
  const key = cleanAlpha(keyEl.value);
  if (!key) { showMsg(msgEl, '⚠️ Please enter a key first.'); return; }
  playfairMatrix = generatePlayfairMatrix(key);
  renderPlayfairMatrix(playfairMatrix);
  showMsg(msgEl, '✅ Matrix generated from key!', 'success');
}

function renderPlayfairMatrix(matrix) {
  const grid = document.getElementById('playfair-matrix-grid');
  if (!grid) return;
  grid.innerHTML = '';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const cell = document.createElement('div');
      cell.className = 'matrix-cell';
      cell.textContent = matrix[r][c];
      grid.appendChild(cell);
    }
  }
}

function playfairProcess(encrypt) {
  const input  = document.getElementById('playfair-input').value;
  const key    = document.getElementById('playfair-key').value;
  const msgEl  = document.getElementById('playfair-msg');
  const outEl  = document.getElementById('playfair-output');

  if (!input.trim()) { showMsg(msgEl, '⚠️ Please enter some text.'); return; }
  if (!cleanAlpha(key)) { showMsg(msgEl, '⚠️ Please enter a key.'); return; }

  playfairMatrix = generatePlayfairMatrix(key);
  renderPlayfairMatrix(playfairMatrix);

  if (encrypt) {
    const pairs  = playfairPrepare(input);
    const result = pairs.map(([a, b]) => playfairProcessPair(playfairMatrix, a, b, true).join('')).join(' ');
    outEl.textContent = result;
  } else {
    // For decrypt: parse input as pairs separated by spaces or just run through
    const cleanIn = cleanAlpha(input);
    if (cleanIn.length % 2 !== 0) {
      showMsg(msgEl, '⚠️ Ciphertext must have an even number of letters for Playfair decryption.');
      return;
    }
    let result = '';
    for (let i = 0; i < cleanIn.length; i += 2) {
      result += playfairProcessPair(playfairMatrix, cleanIn[i], cleanIn[i+1], false).join('');
    }
    outEl.textContent = result;
  }
  showMsg(msgEl, `✅ ${encrypt ? 'Encrypted' : 'Decrypted'} successfully!`, 'success');
}

function playfairClear() {
  ['playfair-input','playfair-key'].forEach(id => { const el = document.getElementById(id); if(el) el.value = ''; });
  const out  = document.getElementById('playfair-output');
  const grid = document.getElementById('playfair-matrix-grid');
  if (out)  out.textContent  = '';
  if (grid) grid.innerHTML   = '';
}


// ─────────────────────────────────────────────
// 5. HILL CIPHER (2×2 Matrix)
// ─────────────────────────────────────────────

/**
 * Compute modular inverse using Extended Euclidean Algorithm.
 * @param {number} a
 * @param {number} m
 * @returns {number} modular inverse of a mod m, or -1 if none exists
 */
function modInverse(a, m) {
  a = mod(a, m);
  for (let x = 1; x < m; x++) {
    if ((a * x) % m === 1) return x;
  }
  return -1; // No inverse exists (not coprime)
}

/**
 * Compute 2×2 matrix determinant mod 26.
 * |a b|
 * |c d| = ad - bc
 */
function det2x2mod26(m) {
  return mod(m[0][0] * m[1][1] - m[0][1] * m[1][0], 26);
}

/**
 * Compute the modular inverse of a 2×2 matrix mod 26.
 * Inverse = (1/det) * adjugate mod 26
 */
function invertMatrix2x2mod26(m) {
  const det = det2x2mod26(m);
  const detInv = modInverse(det, 26);
  if (detInv === -1) return null; // Matrix not invertible mod 26

  return [
    [mod(detInv * m[1][1], 26), mod(-detInv * m[0][1], 26)],
    [mod(-detInv * m[1][0], 26), mod(detInv * m[0][0], 26)],
  ];
}

/**
 * Hill Cipher: encrypt/decrypt using a 2×2 key matrix.
 * For each pair of letters [P1, P2]:
 * [C1]   [k11 k12] [P1]
 * [C2] = [k21 k22] [P2]  (mod 26)
 */
function hillCipher(text, keyMatrix, encrypt) {
  const clean = cleanAlpha(text);
  if (!clean) return '';

  // Pad with X if odd length
  const padded = clean.length % 2 !== 0 ? clean + 'X' : clean;

  let matrix = keyMatrix;
  if (!encrypt) {
    matrix = invertMatrix2x2mod26(keyMatrix);
    if (!matrix) return null; // Not invertible
  }

  let result = '';
  for (let i = 0; i < padded.length; i += 2) {
    const p1 = padded.charCodeAt(i)     - 65;
    const p2 = padded.charCodeAt(i + 1) - 65;
    const c1 = mod(matrix[0][0] * p1 + matrix[0][1] * p2, 26);
    const c2 = mod(matrix[1][0] * p1 + matrix[1][1] * p2, 26);
    result += String.fromCharCode(c1 + 65) + String.fromCharCode(c2 + 65);
  }
  return result;
}

function hillProcess(encrypt) {
  const input  = document.getElementById('hill-input').value;
  const msgEl  = document.getElementById('hill-msg');
  const outEl  = document.getElementById('hill-output');

  // Read key matrix
  const k11 = parseInt(document.getElementById('hill-k11').value) || 0;
  const k12 = parseInt(document.getElementById('hill-k12').value) || 0;
  const k21 = parseInt(document.getElementById('hill-k21').value) || 0;
  const k22 = parseInt(document.getElementById('hill-k22').value) || 0;

  const keyMatrix = [[k11, k12], [k21, k22]];

  if (!input.trim()) { showMsg(msgEl, '⚠️ Please enter some text.'); return; }
  if (!cleanAlpha(input)) { showMsg(msgEl, '⚠️ Text must contain at least one letter.'); return; }

  // Validate: determinant must be coprime to 26
  const det = det2x2mod26(keyMatrix);
  if (det === 0 || modInverse(det, 26) === -1) {
    showMsg(msgEl, `⚠️ Key matrix is not invertible mod 26 (det=${det}). Choose a different key whose determinant is coprime to 26.`);
    return;
  }

  const result = hillCipher(input, keyMatrix, encrypt);
  if (result === null) {
    showMsg(msgEl, '⚠️ Matrix is not invertible mod 26.');
    return;
  }

  outEl.textContent = result;

  // Show matrix explanation
  buildHillExplanation(keyMatrix, encrypt, det);
  showMsg(msgEl, `✅ ${encrypt ? 'Encrypted' : 'Decrypted'} successfully! det = ${det}, det⁻¹ = ${modInverse(det,26)}`, 'success');
}

function buildHillExplanation(matrix, encrypt, det) {
  const demoEl = document.getElementById('hill-step-demo');
  if (!demoEl) return;

  const inv = invertMatrix2x2mod26(matrix);
  let html = `<div style="color:var(--accent-red);margin-bottom:8px;">── Matrix Info ──</div>`;
  html += `<div class="step-demo-line"><span>Key Matrix K:</span><span>[${matrix[0].join(' ')} | ${matrix[1].join(' ')}]</span></div>`;
  html += `<div class="step-demo-line"><span>det(K) mod 26:</span><span>${det}</span></div>`;
  html += `<div class="step-demo-line"><span>det⁻¹ mod 26:</span><span>${modInverse(det, 26)}</span></div>`;
  if (inv) {
    html += `<div class="step-demo-line"><span>K⁻¹ mod 26:</span><span>[${inv[0].join(' ')} | ${inv[1].join(' ')}]</span></div>`;
  }
  html += `<div style="color:var(--text-muted);margin-top:8px;font-size:0.78rem;">Formula: C = K × P (mod 26) | P = K⁻¹ × C (mod 26)</div>`;
  demoEl.innerHTML = html;
  demoEl.classList.add('show');
}

function hillClear() {
  ['hill-input','hill-k11','hill-k12','hill-k21','hill-k22'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const out = document.getElementById('hill-output');
  const demo = document.getElementById('hill-step-demo');
  if (out)  out.textContent  = '';
  if (demo) { demo.innerHTML = ''; demo.classList.remove('show'); }
}

function hillSetDefaultKey() {
  // Default key: [[3,3],[2,5]] - invertible mod 26
  const vals = { 'hill-k11': 3, 'hill-k12': 3, 'hill-k21': 2, 'hill-k22': 5 };
  Object.entries(vals).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  });
  const msgEl = document.getElementById('hill-msg');
  showMsg(msgEl, '✅ Default key loaded: [[3,3],[2,5]] (det=9, coprime to 26)', 'success');
}


// ─────────────────────────────────────────────
// 6. FREQUENCY ANALYSIS
// ─────────────────────────────────────────────

let freqChart = null;

/**
 * Count letter frequencies in a given text.
 * @param {string} text
 * @returns {{letter:string, count:number, percent:string}[]}
 */
function countFrequencies(text) {
  const counts = {};
  const clean  = text.toUpperCase().replace(/[^A-Z]/g, '');
  const total  = clean.length;

  for (const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') counts[ch] = 0;
  for (const ch of clean) counts[ch]++;

  return Object.entries(counts)
    .map(([letter, count]) => ({
      letter,
      count,
      percent: total ? ((count / total) * 100).toFixed(2) : '0.00',
    }))
    .sort((a, b) => b.count - a.count);
}

function runFrequencyAnalysis() {
  const inputEl = document.getElementById('freq-input');
  const msgEl   = document.getElementById('freq-msg');
  if (!inputEl) return;

  const text = inputEl.value;
  if (!text.trim()) { showMsg(msgEl, '⚠️ Please enter some text to analyze.'); return; }

  const freqs = countFrequencies(text);
  renderFreqTable(freqs);
  renderFreqChart(freqs);
}

function renderFreqTable(freqs) {
  const tbody = document.getElementById('freq-table-body');
  if (!tbody) return;

  const maxCount = Math.max(...freqs.map(f => f.count));
  tbody.innerHTML = freqs.map((f, i) => {
    const barWidth = maxCount ? (f.count / maxCount * 100).toFixed(1) : 0;
    return `
      <tr>
        <td><strong style="color:var(--accent-cyan);font-size:1rem;">${f.letter}</strong></td>
        <td>${f.count}</td>
        <td>${f.percent}%</td>
        <td class="freq-bar-cell">
          <div class="freq-bar" style="width:${barWidth}%;max-width:200px;"></div>
        </td>
        <td style="font-size:0.75rem;color:var(--text-muted);">${getFreqNote(f.letter)}</td>
      </tr>`;
  }).join('');
}

function getFreqNote(letter) {
  // Common English letter frequencies
  const common = { E:'12.7%',T:'9.1%',A:'8.2%',O:'7.5%',I:'7.0%',N:'6.7%',S:'6.3%',H:'6.1%',R:'6.0%' };
  return common[letter] ? `English avg: ${common[letter]}` : '';
}

function renderFreqChart(freqs) {
  const ctx = document.getElementById('freq-chart');
  if (!ctx) return;

  // Sort alphabetically for chart
  const sorted = [...freqs].sort((a, b) => a.letter.localeCompare(b.letter));
  const labels = sorted.map(f => f.letter);
  const data   = sorted.map(f => parseFloat(f.percent));

  // English average frequencies for comparison
  const englishFreq = {
    A:8.2,B:1.5,C:2.8,D:4.3,E:12.7,F:2.2,G:2.0,H:6.1,I:7.0,J:0.15,K:0.77,L:4.0,
    M:2.4,N:6.7,O:7.5,P:1.9,Q:0.10,R:6.0,S:6.3,T:9.1,U:2.8,V:0.98,W:2.4,X:0.15,
    Y:2.0,Z:0.07
  };
  const engData = labels.map(l => englishFreq[l] || 0);

  if (freqChart) { freqChart.destroy(); }

  freqChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Your Text (%)',
          data,
          backgroundColor: 'rgba(0, 212, 255, 0.6)',
          borderColor:     'rgba(0, 212, 255, 1)',
          borderWidth:     1,
          borderRadius:    4,
        },
        {
          label: 'English Average (%)',
          data: engData,
          backgroundColor: 'rgba(139, 92, 246, 0.35)',
          borderColor:     'rgba(139, 92, 246, 0.8)',
          borderWidth:     1,
          borderRadius:    4,
          type: 'line',
          fill: false,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: 'rgba(139, 92, 246, 1)',
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#94a3b8', font: { family: "'Inter', sans-serif", size: 12 } }
        },
        tooltip: {
          callbacks: {
            label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y}%`
          }
        }
      },
      scales: {
        x: {
          ticks: { color: '#94a3b8', font: { family: "'JetBrains Mono', monospace", size: 11 } },
          grid:  { color: 'rgba(255,255,255,0.04)' }
        },
        y: {
          ticks: { color: '#94a3b8', callback: v => v + '%' },
          grid:  { color: 'rgba(255,255,255,0.06)' },
          beginAtZero: true,
        }
      }
    }
  });
}

function freqClear() {
  const inputEl = document.getElementById('freq-input');
  const tbody   = document.getElementById('freq-table-body');
  if (inputEl) inputEl.value = '';
  if (tbody)   tbody.innerHTML = '';
  if (freqChart) { freqChart.destroy(); freqChart = null; }
}


// ─────────────────────────────────────────────
// CIPHER PAGE NAVIGATION TABS
// ─────────────────────────────────────────────

function initCipherTabs() {
  const tabs    = document.querySelectorAll('.cipher-tab[data-target]');
  const sections = document.querySelectorAll('.cipher-section[id]');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = document.getElementById(tab.getAttribute('data-target'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Update active
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
      }
    });
  });

  // Update active tab on scroll
  if (sections.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          tabs.forEach(t => {
            t.classList.toggle('active', t.getAttribute('data-target') === id);
          });
        }
      });
    }, { threshold: 0.3 });
    sections.forEach(s => observer.observe(s));
  }
}


// ─────────────────────────────────────────────
// DOM READY
// ─────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {

  // Theme toggle (reuse from script.js, but also works standalone)
  const themeToggle = document.getElementById('theme-toggle');
  const root        = document.documentElement;
  const saved       = localStorage.getItem('portfolio-theme') || 'dark';
  root.setAttribute('data-theme', saved);
  if (themeToggle) {
    themeToggle.textContent = saved === 'dark' ? '☀️' : '🌙';
    themeToggle.addEventListener('click', () => {
      const cur  = root.getAttribute('data-theme');
      const next = cur === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('portfolio-theme', next);
      themeToggle.textContent = next === 'dark' ? '☀️' : '🌙';
    });
  }

  // Navbar scroll
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 60);
  });

  // Mobile menu
  const mobileBtn = document.querySelector('.mobile-menu-btn');
  const navMenu   = document.querySelector('.nav-links');
  mobileBtn?.addEventListener('click', () => {
    mobileBtn.classList.toggle('active');
    navMenu?.classList.toggle('open');
  });

  // Scroll reveal
  const revealObserver = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
    { threshold: 0.08 }
  );
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // Cipher page tabs
  initCipherTabs();

  // Render empty Playfair matrix on load
  const grid = document.getElementById('playfair-matrix-grid');
  if (grid && grid.children.length === 0) {
    for (let i = 0; i < 25; i++) {
      const cell = document.createElement('div');
      cell.className = 'matrix-cell';
      cell.textContent = '?';
      cell.style.color = 'var(--text-muted)';
      grid.appendChild(cell);
    }
  }

  // Copy buttons
  document.querySelectorAll('.output-copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      copyOutput(btn, btn.getAttribute('data-src'));
    });
  });

});
