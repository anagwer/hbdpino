# 🎀 Happy Birthday Pinkan! 🌸

Website ucapan ulang tahun interaktif bertema **Coquette Pink Scrapbook & Patchwork** yang dibuat khusus untuk **Pinkan** — si adek sekaligus sahabat terbaik.

- 💌 **Pengirim:** Nanda
- 🩷 **Dibuat oleh:** `anagwer`

---

## ✨ Fitur & Alur Storyline

Website ini disusun berurutan seperti cerita (*storyline*) satu halaman:

1. **Prolog — Amplop Kejutan:** Pembuka interaktif dengan amplop pink & segel lilin yang memicu hujan confetti saat dibuka.
2. **Chapter 1 — Hero Banner:** Tampilan judul patch *HAPPY BIRTHDAY Pinkan* dengan animasi melambung (*floating*) dan elemen dekorasi pink.
3. **Chapter 2 — Jejak Kenangan Kita:** Galeri 6 foto Polaroid *scrapbook* dengan stiker lucu dan fitur **Lightbox** (klik foto untuk memperbesar).
4. **Chapter 3 — Catatan Hati:** Surat ucapan personal dari Nanda untuk Pinkan.
5. **Chapter 4 — Mini-Game Memory Match:** Permainan kartu flip 3D mencocokkan 6 pasang stiker pink untuk membuka gelar *Birthday Queen 👑*.
6. **Chapter 5 — Tiup Lilin & Make a Wish:** Kue ulang tahun interaktif dengan 5 lilin yang bisa ditiup **langsung lewat mikrofon 🎤** (Web Audio API), diklik satu per satu, atau ditiup sekaligus, lengkap dengan 4 kartu harapan.
7. **Epilog — Grand Poster Finale:** Penutup di bagian paling akhir yang menampilkan `poster-birthday.png` dengan tombol **Rayakan Lagi! 🎉** yang bisa diklik berkali-kali untuk confetti tambahan.

---

## 🎨 Palet Warna

| Warna | Hex |
| :--- | :--- |
| **Berry Blush** | `#B65A7A` |
| **Peony Kiss** | `#E0869D` |
| **Sweet Macaron** | `#F5B4C6` |
| **Rose Petal** | `#FADDE6` |
| **Cotton Candy** | `#DCA6B2` |

---

## 📁 Struktur Proyek

```text
pino/
├── index.html      # Struktur halaman utama & konfigurasi Tailwind CSS
├── styles.css      # Pola background (gingham, polka dots, stripes) & animasi CSS
├── script.js       # Logika interaktif, game Memory Match, deteksi tiupan mic, & confetti
├── elemen/         # Aset stiker & elemen dekorasi PNG
├── foto/           # Foto kenangan, patch judul, & poster-birthday.png
└── README.md       # Dokumentasi proyek
```

---

## 🚀 Cara Menjalankan & Deploy

### Jalankan di Lokal
> **Catatan:** Fitur **Tiup Lilin lewat Mic 🎤** membutuhkan akses `http://localhost` atau `https://` agar diizinkan oleh browser.

Jalankan server lokal dari dalam folder proyek:
```bash
python -m http.server 8765
```
Lalu buka `http://localhost:8765/index.html` di browser.

### Upload ke Hosting Gratis (HTTPS)
- **Netlify Drop:** Buka [app.netlify.com/drop](https://app.netlify.com/drop), lalu *drag & drop* seluruh folder proyek ini.
- **GitHub Pages:** Push seluruh isi folder ke repository GitHub, lalu aktifkan **Settings → Pages → Deploy from branch (`main`)**.
- **cPanel / Shared Hosting:** Compress isi folder ini ke `.zip` (pastikan `index.html` ada di root), upload ke `public_html`, lalu *Extract*.
