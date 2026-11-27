HALLOWEEN CHRONICLES V3 — FULL ADVENTURE EDITION
================================================

Versi ini melanjutkan proyek V3 yang sebelumnya sudah stabil sampai Pumpkin House. Semua fitur dan aset lama dipertahankan; Witch's House, Ghost House, Final Adventure, dan aktivitas pembelajaran Meeting 2 ditambahkan.

CARA MEMBUKA PROYEK
-------------------
1. Ekstrak ZIP ke folder baru. Jangan menimpa folder lama sebelum versi baru selesai diperiksa.
2. Buka folder Halloween_Chronicles_V3 di Visual Studio Code.
3. Jalankan index.html menggunakan Live Server.
4. Klik PLAY, lanjutkan cerita Town Square, kemudian buka Adventure Map.
5. Ikuti rute secara berurutan: Pumpkin House → Witch's House → Ghost House → Old Oak Tree.

ALUR CERITA DAN PROGRES
-----------------------
- Town Square: Jack, Sally, dan Molly bertemu Old Man dan menerima peta.
- Pumpkin House: riddle Pumpkin, aktivitas Create Your Story, lalu clue UNDER.
- Witch's House: Molly mengelus kucing; Witch membuka pintu; Sally menjawab riddle; aktivitas Put the Story in Order; lalu clue THE OLD.
- Ghost House: ketiga teman mengetuk pintu; Ghost muncul; Molly menjawab riddle; aktivitas Tell Your Halloween Story; lalu clue OAK TREE.
- Final Adventure: ketiga kartu disusun menjadi UNDER – THE OLD – OAK TREE; mereka mengikuti peta, menemukan peti, lalu membuka harta karun.

Setiap lokasi berikutnya terkunci sampai aktivitas dan clue di lokasi sebelumnya selesai. Lokasi yang sudah selesai dapat dibuka kembali dari map untuk review. Clue Journal hanya menampilkan clue yang benar-benar sudah dikumpulkan.

AKTIVITAS PEMBELAJARAN SESUAI DOCX
----------------------------------
1. HOUSE 1 — CREATE YOUR STORY (Pumpkin House)
   - Pilih minimal tiga gambar.
   - Tulis satu kalimat Simple Past untuk setiap gambar yang dipilih.
   - Aktivitas siap diselesaikan saat setiap gambar terpilih memiliki kalimat.

2. HOUSE 2 — PUT THE STORY IN ORDER (Witch's House)
   - Susun lima peristiwa secara kronologis dengan tombol naik/turun.
   - Urutan menggunakan First, Next, Then, After that, Finally.
   - Tombol CHECK MY STORY ORDER memeriksa urutan. Setelah benar, tombol berubah menjadi CONTINUE TO THE SECOND CLUE.

3. HOUSE 3 — TELL YOUR HALLOWEEN STORY (Ghost House)
   - Gabungkan awal cerita Town Square dengan kejadian di Pumpkin, Witch, dan Ghost House.
   - Tulis recount text di area My Halloween Adventure.
   - Gunakan bantuan kata kerja bentuk lampau dan sequence words.
   - Centang tiga refleksi: Simple Past, sequence words, dan chronological order.

Website berfungsi sebagai media visual dan pendukung kegiatan kelompok. Worksheet cetak dari dokumen tetap dapat digunakan bersama website. Guru tetap menilai ketepatan bahasa dan kualitas cerita; pemeriksaan mandiri di website bukan penilaian otomatis tata bahasa.

PENYIMPANAN PROGRES
-------------------
- Jawaban riddle, pilihan gambar, draft kalimat, susunan peristiwa, recount draft, checklist, clue yang dikumpulkan, dan status penyelesaian disimpan di localStorage browser.
- Refresh dan tombol Back/Review tidak menghapus progres.
- Progres tersimpan untuk browser dan origin yang sama. Alamat atau port Live Server yang berbeda dapat menggunakan penyimpanan berbeda.
- Reset Game Progress berada di Settings dan selalu meminta konfirmasi. Cancel mempertahankan progres. Reset menghapus progres game dan mengembalikan Pumpkin House sebagai tujuan pertama yang tersedia; Town Square tetap menjadi titik awal.

NAVIGASI DAN REVIEW
-------------------
- Town Square: Previous Scene; map fullscreen dapat kembali ke Town Story.
- Pumpkin House, Witch's House, Ghost House, dan Final Adventure: tombol Adventure Map tersedia di bagian atas.
- Scene yang sudah selesai dapat dibaca ulang dari hotspot lokasi pada map.
- Riddle, clue reveal, activity, dan completion masing-masing memiliki kontrol kembali/review.
- Clue Journal dapat dibuka dari Pumpkin House dan semua scene lanjutan.
- Settings dapat dibuka dari menu, map, Pumpkin House, Witch's House, Ghost House, dan Final Adventure.

STRUKTUR ASET BARU
------------------
assets/scenes/witch-house/
  01-arriving-witch-house.png
  02-witch-opens-door.png
  03-witch-riddle.png
  04-answering-riddle.png
  05-receiving-second-clue.png

assets/scenes/ghost-house/
  01-arriving-ghost-house.png
  02-knocking-ghost-house.png
  03-ghost-appears.png
  04-solving-final-riddle.png
  05-receiving-final-clue.png

assets/scenes/final-adventure/
  01-putting-clues-together.png
  02-following-map-to-oak-tree.png
  03-finding-hidden-treasure.png
  04-opening-halloween-treasure.png

Keempat belas gambar yang sebelumnya berada di assets/for you gpt sudah dipindahkan dan di-rename ke folder di atas. Folder sumber tersebut sudah dihapus setelah dipastikan kosong. Background/scene Pumpkin House, Town Square, master map, karakter, dan aset musik dari versi sebelumnya tetap dipertahankan.

PENTING SEBELUM MENGGANTI FOLDER LAMA
------------------------------------
Simpan folder proyek lama sebagai backup. Uji ZIP ini di folder terpisah terlebih dahulu. Jangan menghapus backup sampai seluruh scene dan aktivitas sudah diperiksa di komputer sendiri.
