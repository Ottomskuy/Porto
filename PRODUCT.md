# Product

## Purpose
Portofolio dan arsip dokumentasi kegiatan milik **Erlangga Tirtamadani**, mahasiswa Teknik Komputer Universitas Diponegoro. Situs mencatat peran sebagai Master of Ceremony (MC), kepanitiaan kampus 2026, serta musik dan organisasi semasa SMA di SMAN 1 Pati. Karya utamanya adalah foto dan video dokumentasi dari lima kegiatan: RECREATION 2026, School of Research 2026, KOMPI CUP 2026, FG KOMPI 2026, dan Seminar Karir 2026.

Mode permukaan: **Experience**. Foto yang memimpin, chrome navigasi harus mundur.

## Users
- **Panitia dan penyelenggara acara** yang menilai pengalaman MC atau kepanitiaan Erlangga sebelum mengajak bekerja sama.
- **Teman, keluarga, dan rekan kampus** yang membuka tautan dari ponsel untuk melihat foto kegiatan.
- **Perekrut dan pengurus organisasi** yang ingin memverifikasi peran dan prestasi dengan cepat.

Mayoritas pengunjung datang dari ponsel lewat tautan yang dibagikan. Satu tindakan utama: menemukan dan membuka foto dari kegiatan tertentu, lalu menghubungi Erlangga.

## Brand Commitments
- Tema **Spore**: kertas hangat, aksen amber, mode gelap sebagai default dan mode terang sebagai pilihan.
- Tipografi: **Young Serif** untuk judul, **Instrument Sans** untuk isi dan label.
- Gerak tenang (calm motion): hanya `transform`, `opacity`, dan warna; semua gerak mati saat `prefers-reduced-motion: reduce`.
- Bahasa antarmuka: **Bahasa Indonesia**, nada jujur dan lugas. Tidak ada angka, testimoni, atau klaim yang tidak diberikan pemilik situs.

## Constraints
- **URL masking:** address bar selalu tampil `/` (tanpa `/galeri`, hash, atau query). Identitas halaman dibaca dari `body[data-page]`, bukan dari URL. State filter bertahan saat refresh lewat `sessionStorage`.
- Arsitektur statis: Astro (`output: "static"`), HTML/CSS/JS murni tanpa library eksternal, aset foto di `public/foto/` dengan tag `<img>` biasa.
- Aturan Hallmark/`sloplint`: target `0 FAIL, 0 WARN`.
- Konten sensitif yang sengaja dibiarkan: gambar `Gemini_Generated_Image` di galeri KOMPI CUP dan kontak terbuka di bagian Kontak (keputusan pemilik situs).
