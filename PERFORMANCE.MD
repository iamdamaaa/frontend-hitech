# Laporan Audit & Optimasi Performa — HiTech (`frontend-hitech`)

* **Route yang Diaudit:** `/` (Halaman Utama)
* **URL Deployment:** `https://frontend-hitech.vercel.app`
* **Bukti Pengujian Terakhir:** `https://pagespeed.web.dev/analysis/https-frontend-hitech-vercel-app/ziovsywxelj5qgrvjd3cu8?hl=id&form_factor=mobile`
* **Tanggal Laporan:** 16 Desember 2026

---

## 1. Kondisi Awal & Pengaturan Audit

* **Route & Aksi Pengguna:** Membuka halaman utama `/` (initial load)
* **Profil Perangkat & Pengaturan Audit:** Lighthouse / PageSpeed Insights, profil Mobile

---

## 2. Bukti Masalah & Analisis Penyebab

* **Pemisahan Bundle Rute (`React.lazy` & `Suspense`):** Sebelumnya pemuatan rute halaman belum dipisah saat membuka `/`, sehingga pengguna berpotensi memuat bundle rute lain secara bersamaan saat mengakses halaman utama. Penerapan `React.lazy` dan `Suspense` memisahkan pemuatan rute (home, product/market, dan rute lainnya) agar tidak dimuat sekaligus pada initial load `/`, menekan beban JavaScript awal dan membantu meningkatkan skor Performance dari `70` menjadi `100` (meski pada salah satu pengujian sempat terlihat skor `75` sebelum mencapai `100`).
* **SEO (`83` → `100`):** Sebelumnya belum terdapat keterangan deskripsi yang memadai pada `index.html`, struktur `<h1>` belum optimal, serta file `robots.txt` dan `sitemap.xml` belum tersedia. Penambahan keterangan pada `index.html`, perbaikan `<h1>`, penambahan `robots.txt` untuk *crawling*, dan `sitemap.xml` untuk menjelaskan daftar halaman/endpoint meningkatkan skor SEO dari `83` menjadi `100`.

---

## 3. Penambahan & Perubahan File (Ringkas)

### File Baru Ditambahkan
* **`robots.txt`:** Ditambahkan agar *crawler* dapat melakukan perayapan (*crawling*) situs sesuai aturan yang ditetapkan.
* **`sitemap.xml`:** Ditambahkan untuk menjelaskan daftar halaman/endpoint situs agar lebih mudah ditemukan mesin pencari.

### File Diubah
* **File Routing / Halaman (`home`, `product/market`, dan rute lainnya):** Memisahkan pemuatan rute menggunakan `React.lazy` dan `Suspense` agar tidak dimuat sekaligus saat mengakses `/`.
* **`index.html`:** Menambahkan keterangan metadata halaman.
* **Komponen Heading (`<h1>`):** Memperbaiki struktur elemen `<h1>` pada halaman utama.

---

## 4. Perbandingan Hasil Pengukuran

### Skor Kategori (Awal vs. Akhir)

| Kategori | Sebelum | Sesudah | Selisih |
| --- | --- | --- | --- |
| **Performance** | `70` | `100` | `+30` |
| **Accessibility** | `96` | `96` | `0` |
| **Best Practices** | `100` | `100` | `0` |
| **SEO** | `83` | `100` | `+17` |

### Metrik Performa (Hasil Pengujian Terakhir)

| Metrik | Nilai |
| --- | --- |
| **First Contentful Paint (FCP)** | `0,9 dtk` |
| **Largest Contentful Paint (LCP)** | `0,9 dtk` |
| **Total Blocking Time (TBT)** | `0 md` |
| **Cumulative Layout Shift (CLS)** | `0` |
| **Speed Index** | `1,3 dtk` |

* **Analisis Hasil:** Skor Performance meningkat dari `70` menjadi `100` (`+30`) dan skor SEO meningkat dari `83` menjadi `100` (`+17`), sementara Accessibility berada di `96` dan Best Practices di `100`. Pada pengujian terakhir tercatat FCP `0,9 dtk`, LCP `0,9 dtk`, TBT `0 md`, CLS `0`, dan Speed Index `1,3 dtk`.

---

## 5. Pemeriksaan SEO

* Skor SEO meningkat dari `83` menjadi `100` setelah memberikan keterangan pada `index.html`, memperbaiki struktur `<h1>`, menambahkan `robots.txt` untuk *crawling*, dan menambahkan `sitemap.xml` untuk menjelaskan daftar halaman/endpoint.

---

## 6. Langkah Reproduksi & Bukti

* **Perintah Build & Start Lokal:** `npm run build` lalu `npm run preview` pada route `/`
* **Bukti Pengujian Terakhir:** `https://pagespeed.web.dev/analysis/https-frontend-hitech-vercel-app/ziovsywxelj5qgrvjd3cu8?hl=id&form_factor=mobile`
* **Arsip Bukti:** Disimpan dalam bentuk foto tangkapan layar