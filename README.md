# Ngitungin

Ngitungin adalah kumpulan alat hitung ringan yang berjalan langsung di browser:

- Kalkulator aritmatika dengan riwayat dan input keyboard.
- Penghitung luas trapesium dengan langkah rumus dan pratinjau.
- Generator deret angka dengan filter kelipatan.
- Penghitung diskon dalam Rupiah.

## Jalankan lokal

Buka `index.html` di browser, atau jalankan server statis dari folder repository:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

## Deploy

Repository ini tidak memerlukan build, backend, atau variabel lingkungan. Workflow `.github/workflows/pages.yml` akan memublikasikan situs ke GitHub Pages saat ada push ke branch `main`. Aktifkan GitHub Pages dengan source **GitHub Actions** di Settings → Pages.

Halaman utama berada di `index.html`; aplikasi dapat dibuka langsung di `ngitungin/index.html`. Halaman tentang produk ada di `ngitungin/tentang.html`, dan catatan implementasi ada di `ngitungin/IMPLEMENTASI.md`.
