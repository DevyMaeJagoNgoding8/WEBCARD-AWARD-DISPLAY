# WebCard Award Display 2026

Halaman pengumuman juara terpisah dari dashboard utama. Frontend statis ini dapat dikembangkan di VS Code dan di-host di Vercel. Google Apps Script tetap menjadi backend dan sumber data Google Sheets.

## Isi folder
- `index.html` — struktur layar pengumuman.
- `style.css` — tampilan responsif dan animasi.
- `script.js` — mengambil data publik dari Apps Script dan mengendalikan presentasi.
- `apps-script-patch.gs` — potongan kode backend yang perlu ditambahkan secara hati-hati ke Kode.js.

## Tahap 1 — Siapkan backend Apps Script
1. Buka project Apps Script utama.
2. Simpan salinan/cadangan Kode.js sebelum mengubah apa pun.
3. Buka `apps-script-patch.gs`.
4. Tambahkan dua fungsi di bagian bawah Kode.js: `getPublicAwardData`, `servePublicAwardData_`, dan `setAwardAnnouncement`.
5. Di awal fungsi `doGet(e)`, sebelum `HtmlService.createTemplateFromFile("Index")`, sisipkan:
   ```javascript
   const api = e && e.parameter ? String(e.parameter.api || "") : "";
   if (api === "awardData") return servePublicAwardData_(e);
   ```
6. Jangan mengganti alur OAuth `authToken` yang sudah ada.
7. Simpan dan deploy Apps Script sebagai **New version**. Gunakan URL Web App yang berakhiran `/exec`.

## Tahap 2 — Hubungkan frontend
1. Buka folder ini di VS Code.
2. Buka `script.js`.
3. Ganti nilai `API_URL` dengan URL Web App Apps Script:
   ```javascript
   const API_URL = "https://script.google.com/macros/s/ID_DEPLOYMENT/exec";
   ```
4. Simpan.

## Tahap 3 — Tes API sebelum Vercel
Buka URL berikut di browser (ganti URL sesuai deployment):
`URL_APPS_SCRIPT/exec?api=awardData&callback=hasilTes`

Jika sudah ada pengumuman, browser harus menampilkan respons JavaScript seperti:
`hasilTes({"success":true,"announced":true,"winners":[...]});`

Jika belum diumumkan, `announced` bernilai `false` dan daftar pemenang kosong. Data yang dikirim ke publik hanya nama, instansi, judul karya, dan kategori juara — tidak ada email, WhatsApp, skor, atau catatan admin.

## Tahap 4 — Deploy ke Vercel
1. Buat repository GitHub baru, misalnya `webcard-award-display`.
2. Upload seluruh isi folder ini ke root repository.
3. Import repository ke Vercel.
4. Framework preset: **Other**. Build command dan output directory tidak diperlukan untuk situs HTML statis.
5. Deploy. Buka URL Vercel untuk menguji.

## Cara mengoperasikan
- Operator membuka URL Vercel di laptop yang terhubung ke projector.
- Klik **Mulai Pengumuman**.
- Tekan tombol panah kanan / Space untuk juara berikutnya, panah kiri untuk kembali.
- Tekan `F` atau tombol ⛶ untuk layar penuh.
- Tombol Escape kembali ke layar pembuka.

## Catatan penting sebelum acara
- `setAwardAnnouncement(token, true)` hanya boleh dipanggil oleh sesi `ADMIN_UTAMA`; fungsi ini sudah memvalidasi role melalui `requireUser_`.
- Fungsi tersebut belum otomatis menambahkan tombol di dashboard. Integrasi tombol admin ke `Index.html` adalah langkah berikutnya, agar Admin Utama bisa menerbitkan/membatalkan pengumuman langsung dari dashboard.
- Jangan mengumumkan hasil sebelum daftar juara final diperiksa.
- Jangan pernah memasukkan token admin atau kredensial Google ke `script.js`.
- Jika `doGet(e)` saat ini sudah pernah diubah untuk route `page=award` atau `page=control`, jangan menimpa seluruh fungsi. Sisipkan route API pada awal fungsi dan pertahankan semua route serta proses OAuth yang sudah ada.
