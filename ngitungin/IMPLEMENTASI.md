# Ngitungin — Catatan Implementasi

Dokumen ini merangkum implementasi antarmuka dan fitur pada `index.html`, `style.css`, dan `script.js`.

---

## 1. Struktur HTML (`index.html`)

### A. Navigasi Topbar & Pintasan Nomor Alat
Potongan ini menampilkan navigasi untuk empat alat dan pintasan nomor yang dapat digunakan dari menu utama.

```html
<!-- Navigasi Atas -->
<nav class="topbar-nav" aria-label="Menu Utama">
    <button class="nav-tab" id="nav-1" onclick="bukaSection(1)">
        Kalkulator
    </button>
    <button class="nav-tab" id="nav-2" onclick="bukaSection(2)">
        Luas Trapesium
    </button>
    <button class="nav-tab" id="nav-3" onclick="bukaSection(3)">
        Deret Bilangan
    </button>
    <button class="nav-tab" id="nav-4" onclick="bukaSection(4)">
        Diskon
    </button>
</nav>

<!-- Daftar Menu & Input Pilihan -->
<div class="menu-board">
    <div class="menu-list">
        <button class="menu-row" onclick="bukaSection(1)">
            <span class="row-index">[1]</span>
            <div class="row-body">
                <strong>Menghitung Kalkulator</strong>
                <span>Operasi aritmatika dasar (+, −, ×, ÷, %), riwayat &amp; input keyboard.</span>
            </div>
            <span class="row-action">Buka &rarr;</span>
        </button>
        <!-- Tombol alat lainnya -->
    </div>

    <form class="prompt-bar" onsubmit="prosesPilihanMenu(event)">
        <label for="input-pilihan" class="prompt-label">Buka alat nomor</label>
        <div class="prompt-controls">
            <input type="text" id="input-pilihan" maxlength="1" inputmode="numeric" placeholder="1 / 2 / 3 / 4" autocomplete="off">
            <button type="submit" class="btn btn-accent">Jalankan</button>
        </div>
        <p class="prompt-error" id="pilihan-error" aria-live="polite"></p>
    </form>
</div>
```

**Eksplanasi:**
* Halaman menggunakan konsep *Single Page Application* (SPA) sederhana: seluruh menu (`sec-menu`, `sec-1` sampai `sec-4`) berada dalam satu file `index.html`.
* Pengguna dapat memilih fitur dengan menekan kartu alat atau mengetik nomor `1` sampai `4` pada kolom pintasan yang memicu `prosesPilihanMenu(event)`.

---

### B. Form Input Luas Trapesium & Deret Bilangan
Potongan ini menunjukkan struktur input untuk Menu `[2]` dan `[3]`.

```html
<!-- Input Dimensi Trapesium (#sec-2) -->
<div class="field-grid">
    <div class="field">
        <label for="trap-a">Sisi Atas (a)</label>
        <input type="number" id="trap-a" placeholder="0" min="0" step="any" oninput="trap_preview()">
    </div>
    <div class="field">
        <label for="trap-b">Sisi Bawah (b)</label>
        <input type="number" id="trap-b" placeholder="0" min="0" step="any" oninput="trap_preview()">
    </div>
    <div class="field">
        <label for="trap-t">Tinggi (t)</label>
        <input type="number" id="trap-t" placeholder="0" min="0" step="any" oninput="trap_preview()">
    </div>
    <div class="field">
        <label for="trap-satuan">Satuan</label>
        <select id="trap-satuan" onchange="trap_preview()">
            <option value="cm">cm</option>
            <option value="m">m</option>
        </select>
    </div>
</div>
<button class="btn btn-accent full-w" onclick="trap_hitung()">Hitung Luas</button>
```

**Eksplanasi:**
* Input menggunakan event `oninput` untuk memperbarui pratinjau diagram SVG trapesium secara langsung sebelum tombol `Hitung Luas` ditekan.
* Seluruh interaksi HTML langsung memanggil fungsi JavaScript yang sesuai (`trap_preview()`, `trap_hitung()`, `deret_generate()`).

---

## 2. Styling CSS (`style.css`)

### A. Mekanisme Show/Hide Section & Variabel Tema
```css
:root {
    --bg:           #f3f1ec;
    --surface:      #ffffff;
    --border-dark:  #141413;
    --ink:          #141413;
    --accent:       #d9480f;
    --font-ui:      'Space Grotesk', system-ui, sans-serif;
    --font-mono:    'IBM Plex Mono', monospace;
}

.section {
    display: none;
    flex-direction: column;
    gap: 24px;
}

.section.aktif {
    display: flex;
    animation: fadeSlide 0.22s ease-out forwards;
}
```

**Eksplanasi:**
* Secara default seluruh `<section>` disembunyikan dengan `display: none`. Hanya section yang memiliki kelas `.aktif` yang ditampilkan (`display: flex`).
* Pendekatan ini membuat perpindahan antar menu berlangsung instan tanpa memuat ulang halaman (*reload*).

---

## 3. Logika JavaScript (`script.js`) — Fokus Function & Array

### A. Fungsi Navigasi & Validasi Pilihan Menu
```javascript
function tampilSection(idSec, idNav) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('aktif'));
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('aktif'));
    document.getElementById(idSec).classList.add('aktif');
    if (idNav) document.getElementById(idNav).classList.add('aktif');
}

function tampilMenu() {
    tampilSection('sec-menu', 'nav-menu');
    const errEl = document.getElementById('pilihan-error');
    if (errEl) errEl.textContent = '';
}

function bukaSection(nomor) {
    tampilSection('sec-' + nomor, 'nav-' + nomor);
}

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
```

**Eksplanasi:**
* `tampilSection(idSec, idNav)` adalah fungsi inti navigasi yang menghapus kelas `.aktif` dari semua section lalu menambahkannya hanya pada section tujuan.
* `prosesPilihanMenu(event)` memvalidasi input teks dari user: hanya angka `1` sampai `4` yang diteruskan ke `bukaSection()`, sedangkan input lain akan memunculkan pesan error.

---

### B. Menu [1] Kalkulator — *Pure Functions* & Dispatcher
```javascript
function tambah(a, b) { return a + b; }
function kurang(a, b) { return a - b; }
function kali(a, b)   { return a * b; }
function bagi(a, b)   { return a / b; }
function modulo(a, b) { return a % b; }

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
```

**Eksplanasi:**
* Setiap operasi aritmatika dipisahkan ke dalam fungsi masing-masing (`tambah`, `kurang`, `kali`, `bagi`, `modulo`) dengan parameter `(a, b)` dan `return` value.
* `jalankanOperasi(a, b, op)` bertindak sebagai *dispatcher* yang memanggil fungsi aritmatika yang sesuai dengan operator yang dipilih.
* Pada fungsi `kalku_hitung()`, pembagian atau modulo dengan angka `0` dicegah terlebih dahulu sebelum memanggil `jalankanOperasi()` agar tidak menghasilkan `Infinity` atau `NaN`.

---

### C. Menu [2] Luas Trapesium — Rumus & Validasi Input
```javascript
function hitungLuasTrapesium(a, b, t) {
    return ((a + b) / 2) * t;
}

function trap_validasiInput() {
    const a = parseFloat(document.getElementById('trap-a').value);
    const b = parseFloat(document.getElementById('trap-b').value);
    const t = parseFloat(document.getElementById('trap-t').value);

    if (isNaN(a) || isNaN(b) || isNaN(t)) {
        return { valid: false, pesan: 'Semua field harus diisi dengan angka.' };
    }
    if (a < 0 || b < 0 || t < 0) {
        return { valid: false, pesan: 'Nilai tidak boleh negatif.' };
    }
    if (t === 0) {
        return { valid: false, pesan: 'Tinggi tidak boleh 0.' };
    }
    return { valid: true, a, b, t };
}
```

**Eksplanasi:**
* `hitungLuasTrapesium(a, b, t)` menerapkan rumus matematika $L = \frac{a + b}{2} \times t$ dalam bentuk fungsi murni yang mengembalikan hasil numerik.
* `trap_validasiInput()` memisahkan logika validasi dari logika tampilan (`trap_hitung()`), memastikan nilai input tidak kosong, tidak negatif, dan tinggi $t \neq 0$.

---

### D. Menu [3] Deret Bilangan — Implementasi Array & Method Array
```javascript
function generateRentang(awal, akhir) {
    const arr  = [];
    const step = awal <= akhir ? 1 : -1;
    for (let i = awal; step > 0 ? i <= akhir : i >= akhir; i += step) {
        arr.push(i);
    }
    return arr;
}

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

function hitungJumlahDeret(arr) {
    return arr.reduce((acc, val) => acc + BigInt(val), 0n);
}
```

**Eksplanasi:**
* `generateRentang(awal, akhir)` membuat array kosong `arr = []` lalu mengisinya menggunakan perulangan `for` dan method `arr.push(i)` (mendukung rentang menaik maupun menurun).
* `filterKelipatan(...)` menyaring elemen array menggunakan `arr.filter()` serta `every()` (mode AND) atau `some()` (mode OR) sesuai kelipatan yang dipilih pengguna.
* `hitungJumlahDeret(arr)` menjumlahkan elemen menggunakan `BigInt` agar hasil tetap tepat pada rentang bilangan besar.

### E. Menu [4] Penghitung Diskon

Harga dan persentase diskon divalidasi sebelum hasil ditampilkan. Persentase harus berada di antara 0 dan 100, sedangkan harga dibatasi pada bilangan aman JavaScript agar format Rupiah tidak kehilangan presisi.

```text
Hemat = Harga awal × (Diskon / 100)
Harga akhir = Harga awal − Hemat
```

---

## 4. Pemeriksaan visual fitur

1. **Tampilan Menu Utama (`sec-menu`):** Menunjukkan empat alat dan kolom pintasan nomor.
2. **Tampilan Kalkulator (`sec-1`):** Saat menampilkan hasil perhitungan dan log riwayat di sebelah kanan.
3. **Tampilan Luas Trapesium (`sec-2`):** Setelah menghitung luas, menampilkan hasil, langkah perhitungan, dan diagram SVG.
4. **Tampilan Deret Bilangan (`sec-3`):** Setelah menekan `Generate Deret`, menampilkan deret angka beserta statistik Total, Jumlah, Min, dan Max.
5. **Tampilan Hitung Diskon (`sec-4`):** Memastikan harga akhir dan nominal penghematan ditampilkan dengan benar.
