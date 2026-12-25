# Panduan Lengkap Google Maps Scraper

Alat ini berfungsi untuk **mengambil data bisnis dari Google Maps secara otomatis**, seperti:
- Nama usaha/bisnis
- Nomor telepon (otomatis jadi link WhatsApp `https://wa.me/62...`)
- Rating (jumlah bintang)
- Link Google Maps
- Contoh pesan penawaran WhatsApp yang sudah otomatis menyertakan nama bisnisnya

Panduan ini ditulis khusus agar **orang yang belum pernah belajar coding pun bisa langsung memakainya**.

---

## Bagian 1: Persiapan Awal (Cukup Dilakukan 1 Kali Saja)

Kalau komputer kamu baru pertama kali menjalankan alat ini, ikuti 4 langkah berikut:

### Langkah 1: Download & Install Node.js
Node.js adalah program utama agar alat ini bisa berjalan di komputer kamu.
1. Buka browser (Chrome/Edge), lalu kunjungi situs resmi: **https://nodejs.org**
2. Klik tombol download yang bertuliskan **LTS** *(pilih yang ada tulisan LTS karena paling stabil)*.
3. Setelah selesai didownload, buka file installernya.
4. Klik **Next** terus sampai selesai (**Install** → **Finish**). Tidak perlu mengubah pengaturan apa pun.

### Langkah 2: Download & Install Visual Studio Code (VS Code)
VS Code adalah aplikasi gratis untuk membuka, mengedit kode `scraper.js`, melihat hasil `data_bisnis.json` dengan rapi, sekaligus menjalankan programnya di satu tempat.
1. Kunjungi situs resmi: **https://code.visualstudio.com**
2. Klik tombol **Download for Windows** *(atau sesuai sistem operasi kamu)*.
3. Setelah selesai didownload, buka file installernya.
4. Pilih **"I accept the agreement"** → klik **Next** terus sampai selesai (**Install** → **Finish**).

### Langkah 3: Buka Folder Project & Terminal di VS Code
1. Buka aplikasi **Visual Studio Code (VS Code)**.
2. Klik menu **File** di pojok kiri atas → pilih **Open Folder...** → pilih folder tempat file `scraper.js` berada → klik **Select Folder**.
   *(Kalau muncul pop-up "Do you trust the authors...", klik **Yes, I trust the authors**).*
3. Buka Terminal di dalam VS Code: klik menu **Terminal** di bagian atas → pilih **New Terminal** *(akan muncul kolom terminal di bagian bawah layar)*.
4. Untuk memastikan Node.js sudah terpasang, ketik perintah ini di terminal lalu tekan **Enter**:
   ```text
   node -v
   ```
   Kalau muncul angka versi seperti `v22.x.x` atau `v24.x.x`, artinya Node.js sudah siap!

### Langkah 4: Install Alat Bantu (Library)
Di terminal VS Code yang sama, ketik perintah berikut lalu tekan **Enter**:
```text
npm install
```
Tunggu beberapa menit sampai proses selesai dan kursor bisa diketik lagi. *(Proses ini butuh internet karena akan otomatis mendownload browser Chrome khusus untuk scraping).*

> Jika folder `node_modules` sudah ada di dalam folder project ini, kamu boleh melewati Langkah 4.

---

## Bagian 2: Cara Menjalankan Program

Setiap kali ingin mengambil data baru dari Google Maps:

1. Pastikan folder project sudah terbuka di **VS Code**, lalu buka terminal (**Terminal** → **New Terminal**).
2. Ketik perintah berikut di terminal lalu tekan **Enter**:
   ```text
   node scraper.js
   ```
3. Jendela browser **Chrome akan terbuka sendiri** dan bergerak otomatis mencari data di Google Maps.
   - **Jangan ditutup** jendela Chrome-nya, biarkan saja bekerja.
   - Kamu bisa melihat progresnya berjalan di terminal VS Code (misal `[1/36]`, `[2/36]`, dst).
   - *(Jika ingin menghentikan paksa di tengah jalan, klik area terminal lalu tekan tombol `Ctrl + C` di keyboard).*
4. Jika sudah selesai, akan muncul tulisan:
   `Berhasil! Data terbaru telah diperbarui dan disimpan di data_bisnis.json...`
   dan jendela Chrome akan menutup sendiri.

### Cara Melihat Hasilnya
1. Di panel kiri VS Code, klik file bernama **`data_bisnis.json`**.
2. Di dalamnya kamu akan melihat daftar bisnis yang berhasil diambil:
   - `nama_bisnis` : Nama usaha
   - `nomor_telp` : Link langsung chat WhatsApp (tinggal klik / copy-paste ke browser)
   - `rating` : Nilai bintang dari Google Maps
   - `link` : Link halaman Google Maps bisnis tersebut
   - `messages` : Teks pesan penawaran yang siap dikirim

> **Penting:** Setiap kali kamu menjalankan `node scraper.js`, isi file `data_bisnis.json` yang lama akan **tertimpa/terganti** dengan hasil baru. Jika hasil sebelumnya masih dipakai, copy atau ganti nama filenya terlebih dahulu.

---

## Bagian 3: Cara Mengubah Pengaturan (Kata Kunci, Bintang, Pesan, dll)

Untuk mengubah pengaturan:
1. Di panel kiri **VS Code**, klik file **`scraper.js`**.
2. Di sebelah kiri kode ada **nomor baris** (1, 2, 3, dst) supaya kamu gampang mencari baris yang mau diubah.
3. Setelah selesai mengedit, **jangan lupa simpan** dengan menekan **`Ctrl + S`** di keyboard sebelum menjalankan `node scraper.js` lagi.

Berikut bagian-bagian yang bisa kamu ubah:

---

### 1. Ganti Kata Kunci Pencarian (Baris 14)
Cari baris yang tulisannya seperti ini:
```js
const query = "Rental Mobil Jakarta";
```
Ganti teks **di dalam tanda kutip** sesuai bisnis dan kota yang ingin dicari. **Jangan hapus tanda kutip `"` dan tanda titik koma `;` di belakangnya.**

Contoh:
```js
const query = "Laundry di Bandung";
```
atau
```js
const query = "Klinik Gigi Surabaya";
```

---

### 2. Atur Filter Bintang (Rating) & Nomor WA (Baris 220)
Cari baris yang tulisannya seperti ini:
```js
if (numRating >= 4 && numReviews >= 5) {
```
Kamu bisa mengganti **satu baris penuh itu** dengan pilihan di bawah ini sesuai kebutuhan (tinggal copy-paste):

- **Kalau mau cari yang bintangnya 5 saja:**
  ```js
  if (numRating === 5) {
  ```
- **Kalau mau cari yang bintangnya 4,5 ke atas:**
  ```js
  if (numRating >= 4.5) {
  ```
- **Kalau mau cari yang bintangnya 4 ke atas (paling direkomendasikan):**
  ```js
  if (numRating >= 4) {
  ```
- **Kalau mau cari yang bintangnya di bawah 4 (misal 1 sampai 3,9):**
  ```js
  if (numRating > 0 && numRating < 4) {
  ```
- **Kalau mau ambil yang WAJIB punya nomor WhatsApp saja:**
  ```js
  if (details.nomor_telp !== "Tidak ada nomor") {
  ```
- **Kalau mau bintang 4,5 ke atas DAN wajib punya nomor WhatsApp:**
  ```js
  if (numRating >= 4.5 && details.nomor_telp !== "Tidak ada nomor") {
  ```
- **Kalau mau ambil SEMUA bisnis tanpa filter apa pun:**
  ```js
  if (true) {
  ```

> **Catatan Penting:**
> Pada kode bawaan terdapat tulisan `&& numReviews >= 5` (syarat minimal 5 ulasan). Namun karena Google Maps sering menyembunyikan jumlah ulasan saat belum login, jumlah ulasan sering terbaca `0` sehingga semua data jadi terlewati (`Diabaikan`).
> **Solusinya:** Gunakan salah satu contoh di atas yang **tidak memakai `numReviews`** (misalnya `if (numRating >= 4) {`).

---

### 3. Atur Banyak atau Sedikitnya Data yang Diambil (Baris 39)
Cari baris berikut:
```js
if (totalHeight >= 6000) {
```
Angka `6000` menentukan seberapa jauh halaman Google Maps di-scroll ke bawah:
- Ganti jadi **`2000`** atau **`3000`** → hasil lebih sedikit, proses **lebih cepat**.
- Ganti jadi **`12000`** atau **`20000`** → hasil **lebih banyak**, tapi proses lebih lama.

---

### 4. Ganti Isi Template Pesan WhatsApp (Baris 179–210)
Cari bagian yang diawali tulisan `messages:` seperti ini:
```js
messages: `Halo kak, selamat siang 😊🙏🏻
...
Kebetulan saya melihat bisnis ${name}, dan kami sudah menyiapkan contoh website...
🌐 https://contoh-laundry-1.umkmwebdev.cloud/
...`
```
- Kamu bebas mengganti kata-katanya di antara tanda petik miring `` ` `` di awal dan akhir.
- **Jangan hapus tanda `` ` ``** di awal dan akhir pesan.
- Tulisan **`${name}`** adalah kode otomatis yang nanti berubah sendiri menjadi nama masing-masing bisnis. Kamu boleh memindahkannya ke kalimat mana saja.
- Jangan lupa ganti link contoh website jika jenis usaha yang dicari sudah berubah.

---

### 5. Tampilkan atau Sembunyikan Layar Chrome (Baris 7)
Cari baris berikut:
```js
headless: false,
```
- `false` → Layar Chrome **muncul** (kamu bisa melihat prosesnya).
- `true` → Layar Chrome **disembunyikan** (berjalan di belakang layar, lebih ringan).

---

### 6. Ganti Nama File Hasil Output (Baris 237)
Cari baris paling bawah seperti ini:
```js
fs.writeFileSync('data_bisnis.json', JSON.stringify(results, null, 2));
```
Ganti `'data_bisnis.json'` menjadi nama file lain kalau tidak ingin menimpa hasil lama, misalnya:
```js
fs.writeFileSync('hasil_rental_mobil.json', JSON.stringify(results, null, 2));
```

---

## Bagian 4: Kalau Ada Masalah (Tanya Jawab Singkat)

**1. Muncul tulisan `'node' is not recognized as an internal or external command`**
- Artinya Node.js belum terinstall, atau VS Code dibuka sebelum install Node.js selesai.
- **Solusi:** Install Node.js (Bagian 1 Langkah 1), lalu tutup VS Code sepenuhnya dan buka lagi.

**2. Semua bisnis tulisannya `Diabaikan (Filter)` dan angka ulasannya `0`**
- Artinya Google Maps sedang dalam mode tampilan terbatas (karena belum login akun Google), sehingga jumlah ulasan tidak terbaca.
- **Solusi:** Buka `scraper.js` baris 220, ubah `if (numRating >= 4 && numReviews >= 5) {` menjadi `if (numRating >= 4) {`, lalu simpan (`Ctrl + S`) dan jalankan ulang.

**3. Muncul tulisan `Cannot find module 'puppeteer'`**
- Artinya alat bantu belum terinstall.
- **Solusi:** Jalankan perintah `npm install` di terminal VS Code, tunggu sampai selesai, lalu jalankan `node scraper.js` lagi.

**4. Banyak tulisan `Terlewat / Error Rendering` atau `Gagal memproses`**
- Biasanya karena koneksi internet sedang lambat sehingga halaman Google Maps belum selesai terbuka.
- **Solusi:** Buka `scraper.js` baris 73, ubah angka `1500` menjadi `3000` (memberi waktu tunggu lebih lama 3 detik per toko), lalu simpan (`Ctrl + S`).

**5. Gimana cara berhenti kalau prosesnya kelamaan?**
- Klik area terminal di bagian bawah VS Code, lalu tekan **`Ctrl + C`** di keyboard.
