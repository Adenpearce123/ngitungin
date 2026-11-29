"use strict";

/* ================================================
   NAVIGASI HALAMAN & MENU PILIHAN
   Semua logika perpindahan section dikemas di sini.
================================================ */

/**
 * Sembunyikan semua section lalu tampilkan section target.
 * @param {string} idSec - ID element section yang dituju
 * @param {string} idNav - ID tombol nav yang akan diaktifkan
 */
function tampilSection(idSec, idNav) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('aktif'));
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('aktif'));
    document.getElementById(idSec).classList.add('aktif');
    if (idNav) document.getElementById(idNav).classList.add('aktif');
}

/** Tampilkan halaman menu utama */
function tampilMenu() {
    tampilSection('sec-menu', 'nav-menu');
    const errEl = document.getElementById('pilihan-error');
    if (errEl) errEl.textContent = '';
}

/**
 * Buka alat berdasarkan nomor menu.
 * @param {number} nomor - Nomor menu yang dipilih
 */
function bukaSection(nomor) {
    tampilSection('sec-' + nomor, 'nav-' + nomor);
}

/**
 * Memproses pintasan nomor alat dari menu utama.
 * @param {SubmitEvent} event
 */
function prosesPilihanMenu(event) {
    event.preventDefault();
    const inputEl = document.getElementById('input-pilihan');
    const errEl   = document.getElementById('pilihan-error');
    const nilai   = inputEl.value.trim();

    if (nilai === '1' || nilai === '2' || nilai === '3' || nilai === '4') {
        errEl.textContent = '';
        inputEl.value = '';
        bukaSection(Number(nilai));
    } else {
        errEl.textContent = 'Masukkan angka 1, 2, 3, atau 4.';
        inputEl.focus();
    }
}


/* ================================================
   SECTION 1 — KALKULATOR
   Setiap operasi aritmatika punya function sendiri.
================================================ */

const kalku = {
    display:   '0',
    operator:  null,
    operand:   null,
    resetNext: false,
};

// --- Pure functions: operasi aritmatika ---

function tambah(a, b) { return a + b; }
function kurang(a, b) { return a - b; }
function kali(a, b)   { return a * b; }
function bagi(a, b)   { return a / b; }
function modulo(a, b) { return a % b; }

/**
 * Dispatcher: jalankan operasi sesuai simbol operator.
 * @param {number} a
 * @param {number} b
 * @param {string} op
 * @returns {number}
 */
function jalankanOperasi(a, b, op) {
    switch (op) {
        case '+': return tambah(a, b);
        case '−': return kurang(a, b);
        case '×': return kali(a, b);
        case '÷': return bagi(a, b);
        case '%': return modulo(a, b);
        default:  return b;
    }
}

/**
 * Format angka agar tidak meluber di layar (maks 12 digit signifikan).
 * @param {number} num
 * @returns {string}
 */
function formatDisplay(num) {
    if (!Number.isFinite(num)) return 'Error';
    return parseFloat(num.toPrecision(12)).toString();
}

// --- Update UI ---

function kalku_updateDisplay() {
    document.getElementById('kalku-val').textContent = kalku.display;
}

function kalku_updateEkspresi(teks) {
    document.getElementById('kalku-expr').textContent = teks;
}

// --- Input kalkulator ---

function kalku_inputAngka(digit) {
    const nextDisplay = kalku.resetNext
        ? digit
        : (kalku.display === '0' ? digit : kalku.display + digit);
    if (nextDisplay.replace('-', '').replace('.', '').length > 12) return;

    kalku.display = nextDisplay;
    kalku.resetNext = false;
    kalku_updateDisplay();
}

function kalku_inputTitik() {
    if (kalku.resetNext) {
        kalku.display = '0.';
        kalku.resetNext = false;
    } else if (!kalku.display.includes('.')) {
        kalku.display += '.';
    }
    kalku_updateDisplay();
}

function kalku_inputOp(op) {
    if (kalku.display === 'Error') {
        kalku_clear();
        return;
    }

    const nilaiSekarang = parseFloat(kalku.display);

    if (kalku.operand !== null && !kalku.resetNext) {
        const ekspresi = formatDisplay(kalku.operand) + ' ' + kalku.operator + ' ' + formatDisplay(nilaiSekarang);
        if ((kalku.operator === '÷' || kalku.operator === '%') && nilaiSekarang === 0) {
            kalku_setError(ekspresi, 'bagi 0');
            return;
        }

        const hasil = jalankanOperasi(kalku.operand, nilaiSekarang, kalku.operator);
        if (!Number.isFinite(hasil)) {
            kalku_setError(ekspresi, 'hasil di luar batas');
            return;
        }

        kalku.display = formatDisplay(hasil);
        kalku_updateDisplay();
        kalku.operand = hasil;
    } else {
        kalku.operand = nilaiSekarang;
    }

    kalku.operator  = op;
    kalku.resetNext = true;
    kalku_updateEkspresi(formatDisplay(kalku.operand) + ' ' + op);
}

function kalku_setError(ekspresi, pesan) {
    kalku_tambahRiwayat(ekspresi, 'Error: ' + pesan, true);
    kalku.display = 'Error';
    kalku.operator = null;
    kalku.operand = null;
    kalku.resetNext = true;
    kalku_updateDisplay();
    kalku_updateEkspresi('');
}

function kalku_hitung() {
    if (kalku.operator === null || kalku.operand === null) return;

    const nilaiKedua = parseFloat(kalku.display);

    if ((kalku.operator === '÷' || kalku.operator === '%') && nilaiKedua === 0) {
        kalku_setError(formatDisplay(kalku.operand) + ' ' + kalku.operator + ' 0', 'bagi 0');
        return;
    }

    const ekspresi = formatDisplay(kalku.operand) + ' ' + kalku.operator + ' ' + formatDisplay(nilaiKedua);
    const hasil    = jalankanOperasi(kalku.operand, nilaiKedua, kalku.operator);
    if (!Number.isFinite(hasil)) {
        kalku_setError(ekspresi, 'hasil di luar batas');
        return;
    }

    const hasilStr = formatDisplay(hasil);

    kalku_tambahRiwayat(ekspresi, hasilStr, false);
    kalku_updateEkspresi(ekspresi + ' =');
    kalku.display   = hasilStr;
    kalku_updateDisplay();

    kalku.operator  = null;
    kalku.operand   = null;
    kalku.resetNext = true;
}

function kalku_clear() {
    kalku.display   = '0';
    kalku.operator  = null;
    kalku.operand   = null;
    kalku.resetNext = false;
    kalku_updateDisplay();
    kalku_updateEkspresi('');
}

function kalku_hapusSatu() {
    if (kalku.resetNext || kalku.display === 'Error') {
        kalku_clear();
        return;
    }
    kalku.display = kalku.display.length > 1
        ? kalku.display.slice(0, -1)
        : '0';
    kalku_updateDisplay();
}

function kalku_toggleNegatif() {
    if (kalku.display === '0' || kalku.display === 'Error') return;
    kalku.display = kalku.display.startsWith('-')
        ? kalku.display.slice(1)
        : '-' + kalku.display;
    kalku_updateDisplay();
}

/**
 * Tambah satu entri ke panel log riwayat kalkulasi.
 * @param {string}  ekspresi
 * @param {string}  hasil
 * @param {boolean} isError
 */
function kalku_tambahRiwayat(ekspresi, hasil, isError) {
    const container = document.getElementById('kalku-history');
    const emptyEl   = document.getElementById('history-empty');
    if (emptyEl) emptyEl.remove();

    const item = document.createElement('div');
    item.className = 'history-item';
    const expressionEl = document.createElement('span');
    expressionEl.className = 'history-expr';
    expressionEl.textContent = ekspresi;
    const resultEl = document.createElement('span');
    resultEl.className = isError ? 'history-res error' : 'history-res';
    resultEl.textContent = '= ' + hasil;
    item.append(expressionEl, resultEl);
    container.prepend(item);
    while (container.children.length > 50) container.lastElementChild.remove();
}

function kalku_hapusRiwayat() {
    document.getElementById('kalku-history').innerHTML =
        '<div class="empty-note" id="history-empty">Belum ada operasi yang dijalankan.</div>';
}

document.addEventListener('keydown', function(e) {
    if (!document.getElementById('sec-1').classList.contains('aktif')) return;

    if (e.key >= '0' && e.key <= '9')           kalku_inputAngka(e.key);
    else if (e.key === '.')                       kalku_inputTitik();
    else if (e.key === '+')                       kalku_inputOp('+');
    else if (e.key === '-')                       kalku_inputOp('−');
    else if (e.key === '*')                       kalku_inputOp('×');
    else if (e.key === '/') { e.preventDefault(); kalku_inputOp('÷'); }
    else if (e.key === '%')                       kalku_inputOp('%');
    else if (e.key === 'Enter' || e.key === '=')  kalku_hitung();
    else if (e.key === 'Backspace')               kalku_hapusSatu();
    else if (e.key === 'Escape')                  kalku_clear();
});


/* ================================================
   SECTION 2 — LUAS TRAPESIUM
================================================ */

/**
 * Hitung luas trapesium: L = ((a + b) / 2) × t
 * @param {number} a - sisi sejajar atas
 * @param {number} b - sisi sejajar bawah
 * @param {number} t - tinggi
 * @returns {number}
 */
function hitungLuasTrapesium(a, b, t) {
    return ((a + b) / 2) * t;
}

/**
 * Validasi input trapesium sebelum perhitungan.
 * @returns {{ valid: boolean, a?: number, b?: number, t?: number, pesan?: string }}
 */
function trap_validasiInput() {
    const rawValues = ['trap-a', 'trap-b', 'trap-t']
        .map(id => document.getElementById(id).value.trim());

    if (rawValues.some(value => value === '')) {
        return { valid: false, pesan: 'Semua field harus diisi dengan angka.' };
    }
    const [a, b, t] = rawValues.map(Number);
    if (![a, b, t].every(Number.isFinite)) {
        return { valid: false, pesan: 'Masukkan angka yang masih dalam batas perhitungan.' };
    }
    if (a < 0 || b < 0 || t < 0) {
        return { valid: false, pesan: 'Nilai tidak boleh negatif.' };
    }
    if (t === 0) {
        return { valid: false, pesan: 'Tinggi tidak boleh 0.' };
    }
    return { valid: true, a, b, t };
}

/**
 * Update SVG trapesium secara dinamis berdasarkan nilai a, b, t.
 * @param {number} a
 * @param {number} b
 * @param {number} t
 */
function trap_updateSVG(a, b, t) {
    const maxSisi = Math.max(a, b, 1);
    const scale   = 200 / maxSisi;
    const aScaled = Math.min(a * scale, 220);
    const bScaled = Math.min(b * scale, 220);
    const cx      = 160;
    const topY    = 50;
    const botY    = 155;
    const topX1   = cx - aScaled / 2;
    const topX2   = cx + aScaled / 2;
    const botX1   = cx - bScaled / 2;
    const botX2   = cx + bScaled / 2;

    const pts = `${botX1},${botY} ${botX2},${botY} ${topX2},${topY} ${topX1},${topY}`;
    document.getElementById('trap-shape').setAttribute('points', pts);

    document.getElementById('trap-label-a').textContent = 'a = ' + a;
    document.getElementById('trap-label-b').textContent = 'b = ' + b;
    document.getElementById('trap-label-t').textContent = 't = ' + t;

    const satuan = document.getElementById('trap-satuan').value;
    document.getElementById('trap-vis-desc').textContent =
        `Proporsi: a=${a} ${satuan}, b=${b} ${satuan}, t=${t} ${satuan}`;
}

function trap_resetPreview() {
    document.getElementById('trap-shape').setAttribute('points', '70,155 250,155 225,50 95,50');
    document.getElementById('trap-label-a').textContent = 'a';
    document.getElementById('trap-label-b').textContent = 'b';
    document.getElementById('trap-label-t').textContent = 't';
    document.getElementById('trap-vis-desc').textContent =
        'Pratinjau akan menyesuaikan rasio sisi secara otomatis.';
}

function trap_resetResult() {
    const resultEl = document.getElementById('trap-result');
    resultEl.className = 'output-panel empty';
    resultEl.textContent = 'Masukkan nilai a, b, dan t lalu tekan Hitung Luas.';
    document.getElementById('trap-stats').style.display = 'none';
}

/** Preview SVG live saat input berubah */
function trap_preview() {
    trap_resetResult();
    const a = parseFloat(document.getElementById('trap-a').value);
    const b = parseFloat(document.getElementById('trap-b').value);
    const t = parseFloat(document.getElementById('trap-t').value);

    if ([a, b, t].every(Number.isFinite) && a >= 0 && b >= 0 && t > 0) {
        trap_updateSVG(a, b, t);
    } else {
        trap_resetPreview();
    }
}

/** Hitung luas dan tampilkan hasil + langkah perhitungan */
function trap_hitung() {
    const v        = trap_validasiInput();
    const resultEl = document.getElementById('trap-result');

    if (!v.valid) {
        resultEl.className = 'output-panel error';
        resultEl.textContent = '[ERROR] ' + v.pesan;
        document.getElementById('trap-stats').style.display = 'none';
        return;
    }

    const satuan  = document.getElementById('trap-satuan').value;
    const luas    = hitungLuasTrapesium(v.a, v.b, v.t);
    if (!Number.isFinite(luas)) {
        resultEl.className = 'output-panel error';
        resultEl.textContent = '[ERROR] Hasil terlalu besar untuk ditampilkan.';
        document.getElementById('trap-stats').style.display = 'none';
        return;
    }
    const luasStr = formatDisplay(luas);

    resultEl.className = 'output-panel success';
    resultEl.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
            <div>
                <div style="font-family: var(--font-mono); font-size: 11px; font-weight: 700; color: var(--success); margin-bottom: 4px; text-transform: uppercase;">Hasil Luas</div>
                <div style="font-family: var(--font-mono); font-size: 32px; font-weight: 700; color: var(--success);">
                    ${luasStr} <span style="font-size: 16px;">${satuan}²</span>
                </div>
            </div>
            <div style="font-family: var(--font-mono); font-size: 12px; color: var(--ink); background: var(--surface); border: 1px solid var(--border); padding: 10px 14px; line-height: 1.8;">
                = ((${v.a} + ${v.b}) / 2) × ${v.t}<br>
                = ${(v.a + v.b) / 2} × ${v.t}<br>
                = <strong>${luasStr} ${satuan}²</strong>
            </div>
        </div>
    `;

    trap_updateSVG(v.a, v.b, v.t);

    const statsEl = document.getElementById('trap-stats');
    statsEl.style.display = 'grid';
    document.getElementById('ts-a').textContent = v.a + ' ' + satuan;
    document.getElementById('ts-b').textContent = v.b + ' ' + satuan;
    document.getElementById('ts-t').textContent = v.t + ' ' + satuan;
}


/* ================================================
   SECTION 3 — DERET BILANGAN
================================================ */

let chipTerpilih = new Set(['2', '3']);

/**
 * Toggle chip kelipatan on/off.
 * @param {HTMLElement} el
 */
function chip_toggle(el) {
    const val = el.dataset.val;

    if (val === '0') {
        chipTerpilih.clear();
        chipTerpilih.add('0');
    } else {
        chipTerpilih.delete('0');
        chipTerpilih.has(val) ? chipTerpilih.delete(val) : chipTerpilih.add(val);
    }

    document.querySelectorAll('#chip-group .chip').forEach(c => {
        c.classList.toggle('selected', chipTerpilih.has(c.dataset.val));
    });
}

/**
 * Generate array berisi semua bilangan bulat dari awal ke akhir.
 * @param {number} awal
 * @param {number} akhir
 * @returns {number[]}
 */
function generateRentang(awal, akhir) {
    const arr  = [];
    const step = awal <= akhir ? 1 : -1;
    for (let i = awal; step > 0 ? i <= akhir : i >= akhir; i += step) {
        arr.push(i);
    }
    return arr;
}

/**
 * Filter array berdasarkan kelipatan dan mode AND/OR.
 * @param {number[]} arr
 * @param {Set<string>} kelipatanSet
 * @param {string} mode
 * @returns {number[]}
 */
function filterKelipatan(arr, kelipatanSet, mode) {
    if (kelipatanSet.has('0') || kelipatanSet.size === 0) return arr;

    const divisors = Array.from(kelipatanSet).map(Number);

    return arr.filter(n => {
        if (mode === 'AND') {
            return divisors.every(d => n % d === 0);
        }
        return divisors.some(d => n % d === 0);
    });
}

/** @param {number[]} arr */
function hitungJumlahDeret(arr) {
    return arr.reduce((acc, val) => acc + BigInt(val), 0n);
}

/** @param {number[]} arr */
function cariMin(arr) {
    return arr.reduce((min, val) => val < min ? val : min, arr[0]);
}

/** @param {number[]} arr */
function cariMax(arr) {
    return arr.reduce((max, val) => val > max ? val : max, arr[0]);
}

/**
 * Render array hasil filter ke dalam panel output.
 * @param {number[]} arr
 */
function renderDeret(arr) {
    const outputEl = document.getElementById('deret-output');
    outputEl.innerHTML = '';
    outputEl.classList.remove('empty-out');

    if (arr.length === 0) {
        outputEl.classList.add('empty-out');
        outputEl.innerHTML = '<span class="empty-note">Tidak ada bilangan yang memenuhi kondisi.</span>';
        return;
    }

    arr.forEach(n => {
        const pill = document.createElement('div');
        pill.className = 'deret-pill highlight';
        pill.textContent = n;
        outputEl.appendChild(pill);
    });
}

function deret_tampilkanError(pesan, inputEl) {
    const outputEl = document.getElementById('deret-output');
    outputEl.className = 'deret-output empty-out';
    outputEl.textContent = 'Perbaiki input untuk melihat deret.';
    document.getElementById('deret-count-label').textContent = '';
    document.getElementById('deret-stats-box').style.display = 'none';
    document.getElementById('deret-error').textContent = pesan;
    inputEl.setAttribute('aria-invalid', 'true');
    inputEl.focus();
}

/** Validasi input, generate rentang, filter, render, dan tampilkan statistik */
function deret_generate() {
    const awalEl = document.getElementById('deret-awal');
    const akhirEl = document.getElementById('deret-akhir');
    const awalInput  = awalEl.value.trim();
    const akhirInput = akhirEl.value.trim();
    const awal       = Number(awalInput);
    const akhir      = Number(akhirInput);
    const mode = document.getElementById('deret-mode').value;

    if (!awalInput || !akhirInput || !Number.isSafeInteger(awal) || !Number.isSafeInteger(akhir)) {
        const invalidInput = !awalInput || !Number.isSafeInteger(awal) ? awalEl : akhirEl;
        deret_tampilkanError('Isi kedua nilai dengan bilangan bulat yang masih aman dihitung.', invalidInput);
        return;
    }

    if (Math.abs(akhir - awal) + 1 > 10000) {
        deret_tampilkanError('Rentang terlalu besar (maks. 10.000 bilangan).', akhirEl);
        return;
    }
    awalEl.removeAttribute('aria-invalid');
    akhirEl.removeAttribute('aria-invalid');
    document.getElementById('deret-error').textContent = '';

    const rentangPenuh = generateRentang(awal, akhir);
    const hasil        = filterKelipatan(rentangPenuh, chipTerpilih, mode);

    renderDeret(hasil);

    document.getElementById('deret-count-label').textContent = hasil.length + ' elemen';

    const statsBox = document.getElementById('deret-stats-box');
    statsBox.style.display = 'grid';

    if (hasil.length > 0) {
        document.getElementById('ds-count').textContent = hasil.length;
        document.getElementById('ds-sum').textContent   = hitungJumlahDeret(hasil).toLocaleString('id-ID');
        document.getElementById('ds-min').textContent   = cariMin(hasil);
        document.getElementById('ds-max').textContent   = cariMax(hasil);
    } else {
        document.getElementById('ds-count').textContent = 0;
        document.getElementById('ds-sum').textContent   = 0;
        document.getElementById('ds-min').textContent   = '—';
        document.getElementById('ds-max').textContent   = '—';
    }
}

/** Reset seluruh state dan tampilan deret ke kondisi awal */
function deret_reset() {
    document.getElementById('deret-awal').value  = '1';
    document.getElementById('deret-akhir').value = '100';
    document.getElementById('deret-mode').value  = 'AND';

    chipTerpilih = new Set(['2', '3']);
    document.querySelectorAll('#chip-group .chip').forEach(c => {
        c.classList.toggle('selected', chipTerpilih.has(c.dataset.val));
    });

    const outputEl = document.getElementById('deret-output');
    outputEl.className = 'deret-output empty-out';
    outputEl.innerHTML = '<span class="empty-note">Belum ada deret yang di-generate.</span>';

    document.getElementById('deret-count-label').textContent = '';
    document.getElementById('deret-stats-box').style.display = 'none';
    document.getElementById('deret-error').textContent = '';
    document.getElementById('deret-awal').removeAttribute('aria-invalid');
    document.getElementById('deret-akhir').removeAttribute('aria-invalid');
}


/* ================================================
   SECTION 4 — HITUNG DISKON
================================================ */

function diskon_hitung() {
    const hargaEl = document.getElementById('diskon-harga');
    const persenEl = document.getElementById('diskon-persen');
    const resultEl = document.getElementById('diskon-result');
    const hargaRaw = hargaEl.value.trim();
    const persenRaw = persenEl.value.trim();
    const harga = Number(hargaRaw);
    const persen = Number(persenRaw);

    hargaEl.removeAttribute('aria-invalid');
    persenEl.removeAttribute('aria-invalid');

    if (!hargaRaw || !Number.isFinite(harga) || harga < 0 || harga > Number.MAX_SAFE_INTEGER) {
        resultEl.className = 'output-panel error';
        resultEl.textContent = 'Masukkan harga yang valid dan tidak lebih dari Rp9.007.199.254.740.991.';
        hargaEl.setAttribute('aria-invalid', 'true');
        hargaEl.focus();
        return;
    }

    if (!persenRaw || !Number.isFinite(persen) || persen < 0 || persen > 100) {
        resultEl.className = 'output-panel error';
        resultEl.textContent = 'Masukkan diskon antara 0 dan 100 persen.';
        persenEl.setAttribute('aria-invalid', 'true');
        persenEl.focus();
        return;
    }

    const hemat = harga * persen / 100;
    const hargaAkhir = harga - hemat;
    if (!Number.isFinite(hemat) || !Number.isFinite(hargaAkhir)) {
        resultEl.className = 'output-panel error';
        resultEl.textContent = 'Hasil terlalu besar untuk ditampilkan.';
        return;
    }

    const rupiah = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 2,
    });
    const summary = document.createElement('div');
    summary.className = 'discount-summary';
    const total = document.createElement('div');
    total.className = 'discount-total';
    const totalLabel = document.createElement('span');
    totalLabel.textContent = 'Harga setelah diskon';
    const totalValue = document.createElement('strong');
    totalValue.textContent = rupiah.format(hargaAkhir);
    total.append(totalLabel, totalValue);
    const savings = document.createElement('div');
    savings.className = 'discount-savings';
    savings.textContent = 'Kamu hemat ' + rupiah.format(hemat);
    summary.append(total, savings);

    resultEl.className = 'output-panel success';
    resultEl.replaceChildren(summary);
}
