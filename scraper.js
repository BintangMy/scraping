const puppeteer = require('puppeteer');
const fs = require('fs');

async function run() {
  // Headless false jadi kita bisa melihat pergerakannya
  const browser = await puppeteer.launch({
    headless: false,
    timeout: 60000,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });
  const page = await browser.newPage();

  // Ganti kata kunci pencarian jika perlu
  const query = "Rental Mobil Jakarta";
  console.log(`[1] Membuka pencarian untuk: ${query}`);

  await page.goto(`https://www.google.com/maps/search/${encodeURIComponent(query)}`, {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });

  try {
    await page.waitForSelector('div[role="feed"]', { timeout: 20000 });
  } catch (e) {
    console.log("List pencarian tidak ditemukan.");
  }

  console.log("[2] Melakukan scroll untuk mendapatkan semua link bisnis...");
  await page.evaluate(async () => {
    const feed = document.querySelector('div[role="feed"]');
    if (feed) {
      await new Promise((resolve) => {
        let totalHeight = 0;
        let distance = 500;
        let timer = setInterval(() => {
          feed.scrollBy(0, distance);
          totalHeight += distance;
          // Membatasi tinggi scroll jadi 6000 px agar tidak kelamaan
          if (totalHeight >= 6000) {
            clearInterval(timer);
            resolve();
          }
        }, 800);
      });
    }
  });

  // Karena struktur list tidak mengandung nomor telepon secara utuh,
  // kita ekstrak semua URL yang mengarah ke laman detail tiap bisnis.
  console.log("[3] Mengumpulkan URL spesifik untuk dibuka detailnya...");
  const urls = await page.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href*="/maps/place/"]'));
    return links.map(link => link.href);
  });

  // Hapus duplikat URL
  const uniqueUrls = [...new Set(urls)];
  console.log(`>> Ditemukan ${uniqueUrls.length} bisnis unik. Mulai mengekstrak data dan nomor telepon per halaman... (Ini memakan waktu beberapa menit).\n`);

  const results = [];

  // Looping membuka satu per satu secara detail agar nomor telepon 100% terekstrak akurat
  for (let i = 0; i < uniqueUrls.length; i++) {
    const url = uniqueUrls[i];
    try {
      // Masuk ke halaman spesifik toko
      await page.goto(url, { waitUntil: 'domcontentloaded' });

      // Tunggu nama toko muncul di h1
      await page.waitForSelector('h1', { timeout: 10000 }).catch(() => { });
      // Berikan Google Maps sedikit waktu tambahan untuk me-render tombol-tombol informasi (termasuk nomor telepon)
      await new Promise(r => setTimeout(r, 1500));

      const details = await page.evaluate(() => {
        const h1 = document.querySelector('h1');
        let name = h1 ? h1.innerText : "Nama Tidak Dilihat";

        let phone = "Tidak ada nomor";

        // Pertama: Coba cari tombol/ikon yang memiliki label 'telepon'/'phone'
        const btnPhones = document.querySelectorAll('button[aria-label*="telepon" i], button[aria-label*="phone" i], button[data-tooltip*="telepon" i], button[data-tooltip*="phone" i], button[data-item-id*="phone"]');

        if (btnPhones.length > 0) {
          for (let btn of btnPhones) {
            // Di Google Maps, tombol dengan class tertentu membungkus innerText yang berupa nomor
            let btnText = btn.innerText;
            let ariaLabel = btn.getAttribute('aria-label') || "";

            // Jika inner text punya banyak angka, itu nomor
            if (btnText && btnText.replace(/\D/g, '').length >= 8) {
              phone = btnText.replace(/\r?\n|\r/g, ' ').trim();
              break;
            }

            // Atau nomor tersimpan dalam aria label
            // cth: "Nomor telepon: 0812 3456 7890"
            if (ariaLabel.replace(/\D/g, '').length >= 8) {
              // membuang kata-kata sebelum nomor
              const extractedMatch = ariaLabel.match(/[0-9+ -]+/);
              if (extractedMatch) {
                phone = extractedMatch[0].trim();
                break;
              }
            }
          }
        }

        // Kedua (Fallback): Jika masih tidak ketemu, mari kita scan keseluruhan isi teks dengan Regex
        if (phone === "Tidak ada nomor" || phone === "") {
          const bodyText = document.body.innerText;
          const phoneRegex = /(?:\+62|08|021)[ \-]?\d{3,4}[ \-]?\d{3,4}[ \-]?\d{0,4}/g;
          const matches = bodyText.match(phoneRegex);

          if (matches) {
            // Ambil hasil pencocokan regex pertama yang panjang angkanya valid
            const validMatch = matches.find(m => m.replace(/\D/g, '').length >= 9);
            if (validMatch) phone = validMatch.trim();
          }
        }

        // Bersihkan dan format menjadi wa.me/62xxx
        if (phone !== "Tidak ada nomor" && phone !== "") {
          // Ambil hanya angka, ini otomatis membuang ikon, spasi, (), dan karakter aneh
          let digits = phone.replace(/\D/g, '');

          if (digits.length >= 8) {
            // Ubah awalan 0 menjadi 62, jika awalan 8 langsung jadikan 628
            if (digits.startsWith('0')) {
              digits = '62' + digits.substring(1);
            } else if (digits.startsWith('8')) {
              digits = '62' + digits;
            }

            phone = 'https://wa.me/' + digits;
          } else {
            phone = "Tidak ada nomor";
          }
        }

        let rating = "Tidak ada rating";
        let reviews = "0";

        // Coba ekstrak rating dan jumlah ulasan
        const spans = Array.from(document.querySelectorAll('span'));
        for (let span of spans) {
          let lbl = span.getAttribute('aria-label');
          if (lbl && (lbl.toLowerCase().includes('bintang') || lbl.toLowerCase().includes('stars'))) {
            // Contoh: "4,6 bintang 123 Ulasan"
            const matchRating = lbl.match(/([\d.,]+)\s*(?:bintang|stars)/i);
            const matchReviews = lbl.match(/([\d.,]+)\s*(?:ulasan|reviews)/i);

            if (matchRating) rating = matchRating[1];
            if (matchReviews) reviews = matchReviews[1];
            break;
          }
        }

        // Fallback jika pola aria-label berbeda:
        if (rating === "Tidak ada rating") {
          for (let span of spans) {
            let t = span.innerText;
            // Cari span yang isinya angka rating "4.5" atau "4,5"
            if (/^[0-5][.,][0-9]$/.test(t) && t.length === 3 && span.parentElement) {
              let parentText = span.parentElement.innerText;
              // Cari tulisan dalam kurung misalnya "(123)" atau "(1.234)"
              let reviewMatch = parentText.match(/\(([\d.,]+)\)/);
              if (reviewMatch) {
                rating = t;
                reviews = reviewMatch[1];
                break;
              }
            }
          }
        }

        return {
          nama_bisnis: name,
          nomor_telp: phone,
          rating: rating,
          jumlah_ulasan: reviews,
          link: window.location.href, // Opsional: Sertakan link agar mudah dilacak jika mau cek manual
          messages: `Halo kak, selamat siang 😊🙏🏻
Mohon maaf mengganggu waktunya ya kak.

Perkenalkan, saya Bintang Mochamad dari tim
https://umkmwebdev.com

Kami membantu para pelaku UMKM untuk memiliki website bisnis profesional agar lebih mudah ditemukan pelanggan di internet.

Kebetulan saya melihat bisnis ${name}, dan kami sudah menyiapkan contoh website yang bisa digunakan untuk menampilkan layanan secara online.

Kak bisa lihat contohnya di sini:
🌐 https://contoh-laundry-1.umkmwebdev.cloud/

Dengan website seperti ini, ${name} bisa:

✅ Terlihat lebih profesional & terpercaya
✅ Mudah ditemukan di Google
✅ Menampilkan layanan & harga dengan jelas
✅ Memudahkan pelanggan langsung chat WhatsApp
✅ Berpotensi mendatangkan pelanggan baru

Oh ya kak, semua tampilan dan isi website bisa disesuaikan dengan keinginan kakak 🙏🏻

Termasuk nama domain juga bisa dibuat sesuai nama bisnis, misalnya:
nama-bisnis-kakak.com

Jadi tampil lebih profesional dan sesuai dengan branding usaha kakak 😊

Kalau boleh tahu kak,
apakah saat ini ${name} sudah memiliki website sendiri? 🙏🏻😊`
        };
      });

      if (details.nama_bisnis !== "Nama Tidak Dilihat") {
        let numRating = parseFloat(details.rating.replace(',', '.'));
        let numReviews = parseInt(details.jumlah_ulasan.replace(/\D/g, ''));

        if (isNaN(numRating)) numRating = 0;
        if (isNaN(numReviews)) numReviews = 0;

        if (numRating >= 4 && numReviews >= 5) {
          results.push(details);
          console.log(`[${i + 1}/${uniqueUrls.length}] Tersimpan: ${details.nama_bisnis} (⭐️${details.rating} | 💬${details.jumlah_ulasan})`);
        } else {
          console.log(`[${i + 1}/${uniqueUrls.length}] Diabaikan (Filter): ${details.nama_bisnis} (⭐️${details.rating} | 💬${details.jumlah_ulasan})`);
        }
      } else {
        console.log(`[${i + 1}/${uniqueUrls.length}] Terlewat / Error Rendering`);
      }

    } catch (e) {
      console.log(`[${i + 1}/${uniqueUrls.length}] Gagal memproses: Timeout atau Error Jaringan`);
    }
  }

  // Simpan JSON
  fs.writeFileSync('data_bisnis.json', JSON.stringify(results, null, 2));
  console.log(`\nBerhasil! Data terbaru telah diperbarui dan disimpan di data_bisnis.json dengan total ${results.length} data.`);

  await browser.close();
}

run().catch(console.error);
