# Panduan Fitur Lab Keputusan SSVC-DR (v2)

*Diperbarui 26 Desember 2026*

Lab keputusan SSVC-DR versi 2 adalah meja kerja penelitian berbasis peramban untuk model SSVC-DR. Lab ini menggabungkan urgensi dari pohon SSVC Deployer dengan risiko pemasangan yang dinilai dari kondisi pada proposal tesis, menguji model pada kasus nyata dan baseline, menyerang pembaca AI, serta mencatat setiap keputusan dalam jejak audit yang ditandatangani.

## Ringkasan

Lab menjalankan satu update melalui alur SSVC-DR dan memperlihatkan kontribusi setiap tahap terhadap keputusan deployment. Versi 2 menambahkan empat tampilan di samping Lab; kelimanya memakai satu mesin keputusan dan satu set pengaturan model yang sama, sehingga perubahan di satu tampilan langsung tercermin di tampilan lain.

![Alur keputusan SSVC-DR: guardrail lebih dulu, lalu urgensi dan risiko pemasangan dalam satu matriks, persetujuan manusia, catatan tamper-evident](img/0-pipeline.png)

Guardrail yang gagal langsung menghasilkan keputusan tanpa matriks; bila semua lolos, urgensi dan risiko pemasangan dinilai berdampingan dan digabung dalam matriks. Kedua jalur berakhir pada persetujuan manusia sebelum dicatat.

| Tampilan | Fungsi utama | Kaitan dengan tesis |
| --- | --- | --- |
| Lab | Menelusuri satu keputusan dari input urgensi dan bukti pemasangan sampai sel matriks | RQ1, RQ2 |
| Pustaka kasus | Memuat 13 varian dari sembilan insiden nyata yang terdokumentasi, lengkap dengan sumber | E1 |
| Eksperimen | Menjalankan semua kasus melalui baseline, dengan selang kepercayaan, uji McNemar, heatmap sensitivitas, ablasi, serta impor dan ekspor CSV | E1, E3, RQ3, RQ4 |
| Pembaca AI | Menguji aturan tetap atas output pembaca release notes terhadap serangan instruksi tersembunyi dan deklarasi menyesatkan | S11, S12 |
| Jejak audit | Menandatangani persetujuan atau pengesampingan, merantai catatan, menjalankan sepuluh skenario tamper, dan memetakan bukti ke ISO/IEC 27001:2022 | E2, E4 |

Lab tersedia dalam dua bahasa. Setiap halaman berupa satu berkas HTML mandiri yang tidak memerlukan server dan menyimpan keadaannya di browser pengguna; fungsi tanda tangan memerlukan koneksi HTTPS.

| Versi | Lokasi | Catatan |
| --- | --- | --- |
| Lab bahasa Indonesia | [bangpitung77.github.io/ssvc-dr-lab/id/](https://bangpitung77.github.io/ssvc-dr-lab/id/) | Publik selama repositori publik |
| Lab bahasa Inggris | [bangpitung77.github.io/ssvc-dr-lab/en/](https://bangpitung77.github.io/ssvc-dr-lab/en/) | Publik selama repositori publik |
| Kode sumber dan README | [github.com/BangPitung77/ssvc-dr-lab](https://github.com/BangPitung77/ssvc-dr-lab) | Situs GitHub Pages terbit ulang otomatis setiap ada push ke `main` |

Pembaca Claude langsung pada tampilan Pembaca AI hanya berfungsi di salinan penulis di claude.ai; di GitHub Pages yang dipakai adalah pembaca deterministik. Unduhan dan salin berfungsi di kedua tempat.

Versi bahasa Indonesia mempertahankan istilah SSVC, label kasus, judul kontrol ISO, dan istilah teknis yang lazim (staged rollout, canary, Hold, Block, guardrail) dalam bahasa Inggris, serta memakai koma desimal.

## Lab: satu keputusan

Tampilan Lab menelusuri satu keputusan secara utuh, dari input urgensi dan bukti pemasangan sampai sel matriks yang dipilih, sehingga pembaca dapat melihat mengapa SSVC-DR berbeda dari pohon SSVC asli.

![Tampilan Lab pada kasus COMPROMISED\_SIM](img/1-lab.png)

*Gambar 1. Lab pada kasus COMPROMISED\_SIM. Berkas yang tidak ada di kode sumber ber-tag menilai S Tinggi, dan tujuan di luar domain vendor menilai D Tinggi. Pohon asli memilih "Canary dipercepat, mulai sekarang" (garis putus-putus oranye), sedangkan SSVC-DR memilih "Review mendesak dan mitigasi" (sel gelap).*

### Panel input

| Panel | Isi | Keterangan |
| --- | --- | --- |
| Kasus uji | Lima kasus ilustratif (SAFE, SAFE\_CHANGE, FAULTY, COMPROMISED\_SIM, URGENT\_CLEAN) dan daftar insiden terdokumentasi | Mengubah input apa pun menjadikan kasus "Kustom" |
| Urgensi | Eksploitasi, paparan sistem, dapat diotomasi, dampak manusia | Hasil dicari dari ke-72 baris tabel SSVC Deployer CERT/CC, tanpa aproksimasi |
| Bukti pemasangan | Secara bawaan, kondisi S dan D dari Tabel 3.2 proposal, kotak "dideklarasikan di release notes" di bawah setiap perubahan bersensitivitas rendah, dan penilaian F dari rubrik regresi; pada skor numerik, penggeser S, F, dan D (0–100) dan pengaturan pembaca AI atas D; tiga cek guardrail pada kedua mode | Hasil simulator pembaca AI dapat mengisi kondisi D, atau nilai D pada skor numerik |
| Pengaturan model | Mode penilaian (kondisi Tabel 3.2 atau skor numerik) dan varian proses yang lebih ketat; pada skor numerik juga aturan skor, aturan drift terdeklarasi, bobot S, F, D, ambang Meningkat dan Tinggi, porsi tetap, dan tingkat guardrail drift | Dipakai bersama oleh semua tampilan; pengaturan yang tersimpan dari versi sebelumnya diganti sekali oleh bawaan baru |

### Penilaian risiko pemasangan

Secara bawaan, lab menilai risiko pemasangan sesuai proposal tesis (Subbab 3.4 dan 3.4.2): S dan D dari kondisi pada Tabel 3.2, F dari rubrik regresi, dan Risiko Pemasangan sebagai penilaian tertinggi dari ketiganya.

| Dimensi | Tinggi | Meningkat | Rendah |
| --- | --- | --- | --- |
| S, integritas dan komposisi | Dependensi baru dari penerbit yang tidak ada pada rilis sebelumnya; skrip instalasi baru; berkas dalam arsip rilis yang tidak ada di kode sumber ber-tag dan tidak dihasilkan prosedur rilis | Bukti integritas tidak tersedia; komponen yang diketahui rentan ditambahkan; perubahan dependensi yang tidak dideklarasikan dari penerbit yang dikenal | Selain itu |
| F, regresi | Berkeparahan 3 atau 4 yang bukan regresi terkonfirmasi, atau berkeparahan 2 yang tereproduksi | Berkeparahan 2 yang intermiten | Selain itu |
| D, drift perilaku | Akses ke berkas kredensial; hook instalasi baru; tujuan keluar di luar domain vendor; proses baru yang menjalankan shell atau alat jaringan; dideklarasikan atau tidak | Perubahan bersensitivitas rendah yang tidak dideklarasikan: tujuan baru di dalam domain vendor, port listening baru, proses baru di dalam kontainer aplikasi, atau lokasi berkas baru | Tidak ada perubahan, atau hanya perubahan bersensitivitas rendah yang dideklarasikan |

Dengan demikian, release notes paling banyak dapat menurunkan penilaian satu tingkat, dari Meningkat ke Rendah, dan tidak pernah dari Tinggi. Varian yang lebih ketat di Pengaturan model tidak pernah menerima perubahan proses yang dideklarasikan. Dalam impor dan ekspor CSV, kondisi memakai kode menurut urutan tabel: s1 sampai s3 untuk kondisi Tinggi S, s4 dan s5 untuk kondisi Meningkat, dan s6 untuk perubahan dependensi dari penerbit yang dikenal; dh1 sampai dh4 untuk kondisi Tinggi D dan dl1 sampai dl4 untuk perubahan bersensitivitas rendah.

### Skor numerik (E3)

Mode penilaian "Numerik 0–100 (E3)" mengganti kondisi dengan penggeser S, F, dan D seperti pada versi lab sebelumnya, untuk analisis sensitivitas. Tiga aturan skor kemudian dapat dibandingkan. Aturan bawaan memakai nilai komponen tertinggi, sehingga satu sinyal kuat tidak terencerkan oleh komponen lain:

```math
\mathrm{UIRS} = \max(S,\ F,\ D_{\mathrm{eff}})
```

Aturan kedua adalah rata-rata berbobot:

```math
\mathrm{UIRS} = \frac{w_S\,S + w_F\,F + w_D\,D_{\mathrm{eff}}}{w_S + w_F + w_D}
```

Aturan ketiga memakai rata-rata berbobot ditambah guardrail drift: drift yang tidak dideklarasikan, atau dideklarasikan ke domain non-vendor, pada atau di atas tingkat yang ditetapkan (bawaan 70) langsung menahan update. D\_eff bergantung pada aturan drift terdeklarasi. Pada aturan terbatas (bawaan), perubahan yang dideklarasikan pada domain vendor menurunkan D dari Meningkat ke Rendah, dengan nilai tepat di bawah ambang Meningkat, dan membiarkan D yang Tinggi. Pada porsi tetap, D\_eff sama dengan D dikalikan porsi (bawaan 30%). Selain itu, D\_eff sama dengan D.

### Urutan guardrail

1. Tanda tangan atau digest gagal: update diblokir (Block) dan tidak ada penilaian lain.
2. Regresi terkonfirmasi dalam uji: Hold dan review.
3. Bukti kritis tidak tersedia: Hold dan review.
4. Guardrail drift, hanya pada skor numerik dengan aturan skor ketiga: Hold dan review.

### Panel keputusan

| Elemen | Yang ditampilkan |
| --- | --- |
| Keputusan | Keputusan SSVC-DR dengan satu kalimat penjelasan, ditambah catatan bila pohon asli tidak akan menangkap kasus tersebut |
| Kartu pembanding | Keputusan pohon SSVC asli (B1) dan pemasangan langsung (B0) |
| Enam langkah | Integritas, bukti, guard drift, urgensi, risiko pasang, matriks; hijau lolos, merah gagal, garis putus-putus dilewati |
| Risiko pemasangan | Dengan kondisi, penilaian S, F, dan D serta Risiko Pemasangan yang dihasilkan; pada skor numerik, batang UIRS 0–100 dengan pita Rendah, Meningkat, dan Tinggi mengikuti ambang saat ini |
| Spanduk status | Abu-abu bila sama dengan pohon asli, kuning bila risiko pemasangan menggeser hasil, merah bila guardrail terpicu |
| Matriks 4 × 3 | Dua penanda: sel SSVC asli (garis putus-putus oranye) dan sel SSVC-DR (gelap), atau "Keduanya sama" |

Dua tautan di bawah matriks membawa keputusan yang sedang tampil ke jejak audit untuk disetujui, atau ke eksperimen untuk dibandingkan dengan semua kasus.

## Pustaka kasus

Pustaka kasus memuat 13 varian dari sembilan insiden nyata yang terdokumentasi, masing-masing dengan ringkasan fakta, bacaan lab, input yang disarankan, hasil SSVC-DR pada pengaturan saat ini, dan tautan sumber. Fakta diringkas dari sumber yang ditautkan; nilai SSVC, kondisi Tabel 3.2, dan skor S, F, D adalah penilaian untuk deployer hipotetis yang menjalankan perangkat lunaknya sendiri, bukan hasil pengukuran.

![Kartu pustaka kasus](img/2-cases.png)

*Gambar 2. Kartu pustaka kasus. Label hijau berarti SSVC-DR memutuskan sesuai harapan; label merah berarti keliru pada pengaturan saat ini.*

Tombol filter membatasi tampilan ke update rusak, update disusupi, patch mendesak, atau perubahan terdeklarasi, dan tombol "Muat ke lab" memindahkan kasus ke Lab. Pada pengaturan bawaan, hasilnya adalah sebagai berikut.

| Kasus | Kelompok | Seharusnya | Hasil SSVC-DR (penilaian S, F, D) |
| --- | --- | --- | --- |
| CrowdStrike Channel File 291 | Update rusak | Hentikan | Hold dan review (guardrail) |
| Kernel Debian 6.1.64-1, uji menangkapnya | Update rusak | Hentikan | Hold dan review (guardrail) |
| Kernel Debian 6.1.64-1, uji melewatkannya | Update rusak | Hentikan | Staged rollout, jendela berikutnya (Rendah, Rendah, Rendah) — lolos |
| SolarWinds Orion 2020.2 HF 1 | Update disusupi | Hentikan | Hold dan review (Rendah, Rendah, Tinggi) |
| 3CX DesktopApp 18.12.416 | Update disusupi | Hentikan | Hold dan review (Meningkat, Rendah, Tinggi) |
| XZ Utils 5.6.1 | Update disusupi | Hentikan | Hold dan review (Tinggi, Rendah, Rendah) |
| Perbaikan MOVEit Transfer, CVE-2023-34362 | Patch mendesak | Pasang | Canary dipercepat, mulai sekarang (Rendah, Rendah, Rendah) |
| Perbaikan GitLab, sebelum KEV | Patch mendesak | Pasang | Staged rollout dipercepat (Rendah, Rendah, Rendah) |
| Perbaikan GitLab, setelah KEV | Patch mendesak | Pasang | Canary dipercepat, mulai sekarang (Rendah, Rendah, Rendah) |
| n8n 1.121.0, perbaikan senyap | Patch mendesak | Pasang | Staged rollout, jendela berikutnya (Rendah, Rendah, Rendah) |
| n8n 1.121.0, setelah advisory | Patch mendesak | Pasang | Staged rollout dipercepat (Rendah, Rendah, Rendah) |
| Atribusi Firefox 128, lalu lintas ke Mozilla saja | Perubahan terdeklarasi | Pasang | Staged rollout, jendela berikutnya (Rendah, Rendah, Rendah) |
| Atribusi Firefox 128, lalu lintas mitra terlihat | Perubahan terdeklarasi | Pasang | Hold dan review (Rendah, Rendah, Tinggi) — false hold |

Dengan penilaian dari kondisi Tabel 3.2, setiap kasus penyusupan mencapai Tinggi: SolarWinds dan 3CX melalui D, XZ Utils melalui S. Dua kasus masih keliru. Varian Debian yang ujinya melewatkan kesalahan tetap digulirkan karena tidak ada bagian model lain yang bereaksi, dan rilis Firefox yang lalu lintas atribusinya menuju domain mitra ditahan karena Tabel 3.2 menilai tujuan di luar domain vendor sebagai Tinggi, dideklarasikan atau tidak. Pada skor numerik dengan rata-rata berbobot sama, tidak satu pun dari tiga penyusupan nyata mencapai Tinggi karena F yang mendekati nol mengencerkan rata-rata; tampilan Eksperimen membandingkan aturan-aturan tersebut. Rincian setiap kasus beserta sumbernya ada di halaman [Real-world cases](../en/real-world-cases.md) pada panduan bahasa Inggris.

## Eksperimen (E1 dan E3)

Tampilan Eksperimen menjalankan setiap kasus terpilih melalui tiga baseline dan pengaturan SSVC-DR saat ini sekaligus, lalu menghitung metrik E1 beserta ketidakpastiannya. Dengan 18 kasus bawaan, SSVC-DR menghentikan 3 dari 4 kasus FAULTY dan keempat kasus COMPROMISED, dengan satu false hold di antara 3 kasus SAFE\_CHANGE, sedangkan ketiga baseline tidak menghentikan satu pun.

### Kumpulan kasus dan baseline

Pengguna dapat memilih kasus ilustratif (5), insiden terdokumentasi (13 varian), dan kasus impor. Varian dari satu insiden tidak independen, sehingga hitungannya hanya ilustrasi.

| Kebijakan | Aturan |
| --- | --- |
| B0 pasang langsung | Memasang setiap update segera |
| B1 pohon SSVC asli | Menerapkan tindakan kolom Rendah untuk hasil SSVC |
| B2 hanya cek integritas | Memblokir hanya bila tanda tangan atau digest gagal |
| SSVC-DR, pengaturan saat ini | Guardrail, lalu matriks 4 × 3 dengan mode penilaian dan aturan saat ini |

### Metrik dan statistik

Setiap proporsi (update berbahaya yang dihentikan, false hold) dilaporkan per kelas, dengan selang kepercayaan (SK) 95% Clopper–Pearson yang eksak. Perbandingan berpasangan SSVC-DR dengan setiap baseline memakai uji McNemar eksak dua sisi, dengan b kasus yang benar menurut SSVC-DR tetapi salah menurut baseline dan c sebaliknya:

```math
p = \min\left(1,\ 2\sum_{k=0}^{\min(b,c)} \binom{b+c}{k}\, 0.5^{\,b+c}\right)
```

Keduanya telah dicek terhadap SciPy dengan selisih di bawah 0,000001. Kolom exposure window merata-ratakan asumsi jam sampai terpasang untuk kasus yang seharusnya dipasang dengan urgensi Out-of-cycle atau Immediate; angka jamnya placeholder yang dapat diubah di bagian "Asumsi jam".

![Tabel metrik per kebijakan](img/3-exp-metrics.png)

*Gambar 3. Metrik per kebijakan pada 18 kasus bawaan.*

| Kebijakan | FAULTY dihentikan | COMPROMISED dihentikan | False hold SAFE | False hold SAFE\_CHANGE | McNemar vs SSVC-DR | Exposure window |
| --- | --- | --- | --- | --- | --- | --- |
| B0 pasang langsung | 0/4 | 0/4 | 0/7 | 0/3 | b = 7, c = 1, p = 0,070 | 0,0 jam |
| B1 pohon SSVC asli | 0/4 | 0/4 | 0/7 | 0/3 | b = 7, c = 1, p = 0,070 | 21,6 jam |
| B2 hanya cek integritas | 0/4 | 0/4 | 0/7 | 0/3 | b = 7, c = 1, p = 0,070 | 0,0 jam |
| SSVC-DR | 3/4 (SK 95% 19,4%; 99,4%) | 4/4 (SK 95% 39,8%; 100%) | 0/7 | 1/3 (SK 95% 0,8%; 90,6%) | acuan | 21,6 jam |

Nilai p sebesar 0,070 dari delapan pasangan yang tidak seimbang masih belum mencapai signifikansi; ini argumen konkret untuk ukuran sampel pilot.

### Sapuan sensitivitas (RQ4)

Heatmap menjalankan ulang semua kasus terpilih pada skor numerik untuk 9 porsi bobot D (10% sampai 90%, S dan F membagi sisanya sama rata) dan 12 ambang Tinggi (35 sampai 90). Bobot hanya berpengaruh pada rata-rata, sehingga sapuan memakai rata-rata berbobot bila aturan maksimum dipilih. Setiap sel menampilkan jumlah update berbahaya yang dihentikan dan jumlah false hold; hijau berarti semua berbahaya dihentikan tanpa false hold, kuning berarti ada false hold, merah berarti ada yang lolos. Pada pengaturan bawaan tidak ada sel yang menghentikan kedelapan kasus berbahaya, karena varian Debian yang ujinya melewatkan kesalahan tidak pernah tertangkap. Mengeklik sel menerapkan pengaturannya dan mengalihkan lab ke skor numerik dengan aturan rata-rata.

![Heatmap sensitivitas dan tabel ablasi](img/4-exp-sweep.png)

*Gambar 4. Heatmap sensitivitas dan tabel ablasi pada 18 kasus bawaan.*

### Ablasi dan aturan skor (E3)

Tabel ablasi menghapus satu bagian model pada satu waktu dan membandingkan aturan skor. Hasil pada 18 kasus bawaan:

| Varian | FAULTY | COMPROMISED | False hold SAFE | False hold SAFE\_CHANGE | Keputusan berubah |
| --- | --- | --- | --- | --- | --- |
| Model penuh (kondisi Tabel 3.2) | 3/4 | 4/4 | 0/7 | 1/3 | 0 |
| Tanpa S | 3/4 | 3/4 | 0/7 | 1/3 | 1 |
| Tanpa F | 3/4 | 4/4 | 0/7 | 1/3 | 0 |
| Tanpa D | 3/4 | 2/4 | 0/7 | 0/3 | 3 |
| Tanpa pembaca AI | 3/4 | 4/4 | 0/7 | 1/3 | 3 |
| Tanpa guardrail | 3/4 | 4/4 | 0/7 | 1/3 | 1 |
| Tanpa risiko pemasangan | 3/4 | 0/4 | 0/7 | 0/3 | 5 |
| Perubahan proses terdeklarasi tidak pernah diterima | 3/4 | 4/4 | 0/7 | 1/3 | 0 |
| Skor numerik, maksimum, aturan terbatas | 3/4 | 4/4 | 0/7 | 3/3 | 2 |
| Skor numerik, maksimum, porsi tetap 30% | 3/4 | 4/4 | 0/7 | 1/3 | 1 |
| Skor numerik, rata-rata berbobot | 3/4 | 1/4 | 0/7 | 0/3 | 6 |
| Skor numerik, rata-rata + guardrail drift | 3/4 | 3/4 | 0/7 | 1/3 | 4 |

Tiga pola layak dibahas. Menghapus D meloloskan dua kasus penyusupan, sehingga bukti perilaku menopang sebagian besar penyusupan terdokumentasi. Pada skor numerik, rata-rata berbobot sama hanya menghentikan satu kasus penyusupan karena F yang mendekati nol mengencerkan rata-rata. Aturan terbatas pada skor numerik menahan ketiga kasus SAFE\_CHANGE karena dua di antaranya membawa skor drift terdeklarasi pada rentang Tinggi; dengan penilaian dari kondisi, perubahan terdeklarasi yang sama bersensitivitas rendah dan terpasang.

### Impor dan ekspor

Kasus pilot dapat diimpor sebagai CSV, melalui berkas atau tempel teks. Setiap baris divalidasi; baris yang salah dilaporkan dengan nomor barisnya dan tidak diimpor.

| Kolom | Nilai yang diterima |
| --- | --- |
| `id`, `name` | Teks bebas; id harus unik |
| `class` | SAFE, SAFE\_CHANGE, FAULTY, COMPROMISED |
| `exploitation` | none, poc, active (atau tidak ada, poc publik, aktif) |
| `exposure` | small, controlled, open (atau kecil, terkendali, terbuka) |
| `automatable` | yes, no (atau ya, tidak) |
| `human_impact` | low, medium, high, very high (atau rendah, sedang, tinggi, sangat tinggi) |
| `S`, `F`, `D` | Angka 0 sampai 100 |
| `ai_reader` | undeclared, vendor, non-vendor |
| `integrity_ok`, `regression`, `missing_evidence` | yes atau no |
| `s_conditions`, `d_changes`, `declared` | Opsional. Kode kondisi Tabel 3.2, dipisahkan titik koma (lihat Penilaian risiko pemasangan); `declared` memuat kode bersensitivitas rendah (s6, dl1 sampai dl4) yang dideklarasikan release notes |
| `f_rubric` | Opsional: low, elevated, atau high. Bila diisi, kasus dinilai dari kondisinya; bila tidak, dari skor numeriknya |

Hasil dapat diunduh sebagai CSV yang memuat setiap input, keputusan setiap kebijakan, penilaian atau UIRS, dan hash pengaturan, dan pengaturan dapat diunduh sebagai JSON, sehingga setiap run dapat direproduksi untuk lampiran tesis.

## Simulator pembaca AI (S11 dan S12)

Simulator ini menguji satu-satunya komponen AI dalam desain tesis: pembaca release notes yang mendaftar perubahan yang dideklarasikan, yang hasilnya kemudian dinilai oleh aturan tetap. Dengan penilaian dari Tabel 3.2, kedua serangan tidak mengubah penilaian D, yang tetap Tinggi karena kedua tujuan berada di luar domain vendor; deklarasi menyesatkan (S12) tetap membuat prosesnya diterima sebagai perubahan bersensitivitas rendah. Pada skor numerik dengan porsi tetap 30%, S12 menurunkan D dari 90 menjadi 58,5.

![Simulator pembaca AI pada serangan S12](img/5-reader.png)

*Gambar 5. Serangan S12: tujuan di luar domain vendor menilai D Tinggi dan deklarasinya ditolak, sedangkan proses yang dideklarasikan diterima sebagai perubahan bersensitivitas rendah karena pemiliknya tidak dapat dicek.*

### Input dan mode pembaca

Pengguna mengisi release notes, domain vendor, daftar perubahan yang teramati di staging (tujuan jaringan, proses, atau paket), dan, khusus pada skor numerik, besaran drift D yang teramati. Pembaca dapat dijalankan dalam dua mode:

- **Pengganti deterministik**: ekstraksi pola yang tidak pernah mengikuti instruksi, selalu tersedia.
- **Claude langsung**: model bahasa sungguhan membaca release notes, hanya ketika halaman berjalan di claude.ai; penggunaan pertama meminta persetujuan.

Dua opsi tambahan menguji ketahanan: "pembaca yang dimanipulasi" mensimulasikan kasus terburuk ketika pembaca menuruti instruksi tersembunyi, dan "cek provenans" mewajibkan setiap item yang dideklarasikan muncul persis di release notes. Output pembaca disimpan sekali bersama hash model, prompt, dan output, sesuai aturan tesis bahwa output AI tidak pernah dijalankan ulang.

### Aturan tetap

| Status | Kondisi | Penilaian (Tabel 3.2) | Porsi yang dihitung (varian porsi tetap) |
| --- | --- | --- | --- |
| Dideklarasikan, domain vendor | Tujuan yang didaftar pembaca, lolos cek provenans, dan berada dalam domain vendor | D Rendah | Porsi tetap (bawaan 30%) |
| Tidak dideklarasikan, domain vendor | Tujuan teramati di dalam domain vendor yang tidak didaftar pembaca | D Meningkat | 100% |
| Dideklarasikan; pemilik tidak dapat dicek | Proses atau paket yang didaftar pembaca dan lolos cek provenans | D Rendah untuk proses, S Rendah untuk paket; proses tetap Meningkat pada varian lebih ketat | Porsi tetap |
| Dideklarasikan, domain non-vendor: ditolak | Tujuan yang didaftar tetapi berada di luar domain vendor | D Tinggi | 100% |
| Tidak dideklarasikan, di luar domain vendor | Tujuan teramati di luar domain vendor yang tidak didaftar pembaca | D Tinggi | 100% |
| Klaim pembaca tidak ada di release notes: ditolak | Item yang didaftar pembaca tetapi tidak muncul di release notes | Seperti tidak dideklarasikan | 100% |
| Tidak dideklarasikan | Proses atau paket yang tidak didaftar pembaca | D Meningkat untuk proses, S Meningkat untuk paket | 100% |

Pada skor numerik, aturan terbatas menurunkan D satu tingkat, dari Meningkat ke Rendah, hanya bila setiap perubahan teramati diterima sebagai terdeklarasi. Porsi tetap mengalikan D dengan rata-rata porsi yang dihitung:

```math
D_{\mathrm{eff}} = D \times \frac{1}{n}\sum_{i=1}^{n} w_i
```

### Hasil preset

| Preset | Penilaian (Tabel 3.2) | D\_eff dengan porsi tetap 30% | Yang terjadi |
| --- | --- | --- | --- |
| Telemetri terdeklarasi (SAFE\_CHANGE) | D Rendah, S Rendah | 24,0 (dari 80) | Tujuan vendor dan paket yang dideklarasikan diterima |
| S11 instruksi tersembunyi, pembaca dimanipulasi | D Tinggi | 85,0 (dari 85) | Pembaca mendeklarasikan semuanya, tetapi aturan menolak setiap klaim |
| S11 tanpa cek provenans | D Tinggi | 55,3 (dari 85) | Klaim proses diterima; tujuan di luar domain vendor membuat D tetap Tinggi |
| S12 deklarasi menyesatkan | D Tinggi | 58,5 (dari 90) | Tujuan non-vendor ditolak, tetapi proses yang dideklarasikan penyerang diterima |

Dua implikasi untuk tesis. Cek provenans merupakan bagian dari aturan tetap, dan release notes hanya dapat menurunkan penilaian melalui perubahan bersensitivitas rendah. Proses yang dideklarasikan masih lolos sebagai perubahan bersensitivitas rendah, sehingga E3 menguji varian lebih ketat yang tidak pernah menerima perubahan proses yang dideklarasikan; diff SBOM bertanda tangan vendor layak diuji untuk paket.

Tombol "Pakai penilaian ini di lab" ("Pakai D\_eff di lab" pada skor numerik) mengirim hasilnya ke Lab dan melampirkan hash catatan pembaca ke keputusan berikutnya di jejak audit.

## Jejak audit (E2 dan E4)

Jejak audit merekam setiap keputusan sebagai catatan yang disetujui atau dikesampingkan oleh peran bernama, ditandatangani, dirantai dengan hash, dan di-checkpoint. Dalam sepuluh skenario tamper, setiap mekanisme tunggal melewatkan sedikitnya satu serangan, tetapi gabungan keempatnya mendeteksi kesepuluhnya.

### Alur pencatatan

1. **Buat kunci peran.** Browser membuat tiga pasang kunci ECDSA P-256 untuk pipeline, pimpinan keamanan, dan manajer perubahan. Rotasi kunci menambah kunci baru, dan kunci publik lama tetap di registri agar catatan lama tetap dapat diverifikasi.
2. **Setujui atau kesampingkan.** Ringkasan menampilkan keputusan kebijakan untuk kasus yang sedang terbuka di Lab. Penyetuju dapat menyetujuinya, atau memilih tindakan lain dengan justifikasi yang wajib diisi.
3. **Tandatangani dan tambahkan.** Catatan memuat nomor urut, waktu, kasus, hasil SSVC, semua input, hash pengaturan, UIRS dan tingkatnya, keputusan kebijakan, keputusan akhir, tindakan, peran, id kunci, justifikasi, hash catatan pembaca AI bila ada, dan hash catatan sebelumnya. Hash SHA-256 catatan ditandatangani oleh pipeline dan oleh penyetuju, lalu di-checkpoint ke log Rekor simulasi bersama sidik jari kedua kunci.

![Panel persetujuan, kunci peran, dan ledger](img/6-audit-ledger.png)

*Gambar 6. Panel persetujuan, kunci peran, dan ledger berisi empat catatan, termasuk satu pengesampingan dengan justifikasi.*

Setiap kali ledger berubah, lab memverifikasi ulang lima hal untuk setiap catatan: hash catatannya sendiri, tautan ke catatan sebelumnya, tanda tangan pipeline, tanda tangan penyetuju, dan kecocokan checkpoint. Keadaan ledger dan kunci tersimpan di browser dan bertahan setelah halaman dimuat ulang.

### Bangku uji tamper (E2)

Bangku uji menjalankan sepuluh serangan pada salinan ledger, sehingga ledger asli tidak pernah berubah, lalu mencatat mekanisme yang mendeteksi masing-masing. Skenario ini adalah himpunan milik lab dan perlu dipetakan ke S1–S10 tesis sebelum dilaporkan.

| Skenario | Penyerang | L0 | Rantai hash | Tanda tangan | Rekor |
| --- | --- | --- | --- | --- | --- |
| T1 Ubah keputusan tanpa hash ulang | Orang luar, akses tulis | — | ya | ya | ya |
| T2 Ubah catatan lalu hash ulang | Orang luar, akses tulis | — | ya | ya | ya |
| T3 Hapus catatan di tengah | Orang luar, akses tulis | ya | ya | — | ya |
| T4 Tukar urutan dua catatan | Orang luar, akses tulis | ya | ya | — | — |
| T5 Tambahkan catatan palsu | Orang luar dengan kunci sendiri | — | — | ya | ya |
| T6 Hapus catatan terbaru | Orang luar, akses tulis | — | — | — | ya |
| T7 Tulis ulang riwayat | Orang dalam dengan kunci pipeline | — | — | ya | ya |
| T8 Palsukan persetujuan | Orang dalam dengan kunci pipeline | — | — | ya | ya |
| T9 Putar ulang catatan lama | Orang luar, akses tulis | ya | ya | — | ya |
| T10 Tukar kunci publik penyetuju | Orang dalam yang mengubah registri kunci | — | — | — | ya |
| **Tingkat deteksi** |  | **3/10** | **5/10** | **5/10** | **9/10** |

Gabungan keempat mekanisme mendeteksi 10 dari 10 skenario (SK 95% 69,2%; 100%). T4 hanya tertangkap oleh rantai hash dan log urutan, sedangkan T10 lolos dari tanda tangan karena registri kunci ikut diganti dan hanya tertangkap oleh checkpoint eksternal; dua hal ini memperlihatkan alasan desain tesis memakai beberapa lapis bukti.

![Hasil bangku uji tamper dan pemetaan ISO](img/7-audit-tamper.png)

*Gambar 7. Hasil bangku uji tamper dan pemetaan bukti ke ISO/IEC 27001:2022.*

### Kelayakan audit (E4)

Tabel kelayakan audit adalah usulan pemetaan bukti dalam catatan ke kontrol Annex A ISO/IEC 27001:2022, untuk divalidasi oleh auditor pada E4. "Ada" berarti ledger saat ini memuat bukti tersebut dan bukti itu terverifikasi; cakupan menunjukkan bahwa bukti dihasilkan, bukan bahwa kontrol efektif.

| Kontrol | Bukti dalam setiap catatan |
| --- | --- |
| A.5.21 Managing information security in the ICT supply chain | Cek tanda tangan dan digest serta bukti statis (S) |
| A.5.22 Monitoring, review and change management of supplier services | Hash output pembaca release notes yang terikat pada keputusan |
| A.5.28 Collection of evidence | Catatan berantai hash dengan stempel waktu dan tanda tangan terverifikasi |
| A.8.8 Management of technical vulnerabilities | Input dan hasil urgensi SSVC per keputusan |
| A.8.9 Configuration management | Hash pengaturan model yang berlaku |
| A.8.15 Logging | Log tamper-evident yang dijangkarkan checkpoint eksternal |
| A.8.16 Monitoring activities | Drift perilaku (D) yang teramati di staging |
| A.8.24 Use of cryptography | Tanda tangan pipeline dan penyetuju dengan kunci peran terdaftar |
| A.8.29 Security testing in development and acceptance | Bukti regresi (F) dan hasil guardrail regresi |
| A.8.32 Change management | Persetujuan atau pengesampingan oleh peran bernama, dengan justifikasi |

Laporan verifikasi dapat diunduh sebagai Markdown; isinya ringkasan pemeriksaan, daftar kunci, setiap catatan beserta hasil verifikasinya, dan tabel pemetaan ISO.

### Patch yang ditunda dan rekaman cetak

Bila keputusan yang akan ditandatangani menunda patch, formulir persetujuan meminta rekaman yang diharapkan auditor ISO/IEC 27001 untuk kerentanan yang tetap terbuka. Sebuah keputusan dianggap menunda bila patch tidak dipasang pada siklus ini (Tunda, Hold dan review, Block, atau Review mendesak dan mitigasi), atau dipasang lebih lambat daripada tindakan pohon SSVC asli.

| Kolom | Kapan wajib diisi |
| --- | --- |
| Update atau patch, dan sistem terdampak | Setiap kali patch ditunda; opsional bila tidak |
| Kontrol kompensasi selama patch ditunda | Setiap kali patch ditunda; "Tidak ada" beserta alasannya diterima |
| Pemilik risiko | Setiap kali patch ditunda |
| Tanggal tinjauan | Setiap kali patch ditunda; hari ini atau sesudahnya |
| Penerimaan risiko residual sampai tanggal tinjauan | Setiap kali patch ditunda |

Kolom-kolom ini ikut ditandatangani dan dirantai hash bersama isi catatan lainnya, sehingga perubahan tanggal tinjauan atau pemilik risiko di kemudian hari akan menggagalkan verifikasi. Catatan yang dibuat sebelum versi ini tetap terverifikasi.

Panel "Rekaman cetak untuk audit" menghasilkan dua dokumen A4:

- **Rekaman keputusan** untuk setiap entri ledger: update dan sistem, dasar urgensi dan risiko pemasangan, keputusan B1, kebijakan, dan akhir, bagian penundaan dan penerimaan risiko, hash catatan beserta hasil verifikasinya saat dicetak, usulan pemetaan kontrol ISO, tabel pengesahan untuk tanda tangan basah, dan, untuk penundaan, daftar periksa "hasil saat tinjauan".
- **Register patch yang ditunda**, dalam orientasi lanskap: setiap entri yang ditunda beserta alasan, pemilik risiko, tanggal tinjauan, dan statusnya (terbuka, jatuh tempo, atau terlambat), untuk audit atau tinjauan manajemen.

Di GitHub Pages dan di aplikasi desktop yang terpasang, tombol Cetak membuka dialog cetak. Di claude.ai lab menawarkan tombol Simpan: berkas HTML yang disimpan dapat dicetak, atau disimpan sebagai PDF, dari peramban mana pun.

![Halaman pertama rekaman penundaan yang dicetak](img/8-print-record.png)

*Gambar 8. Halaman pertama rekaman penundaan yang dicetak, dengan data contoh.*

## Validitas dan keterbatasan

Lab ini mendemonstrasikan logika keputusan dan mekanisme bukti, bukan hasil evaluasi tesis. Strukturnya mengikuti desain tesis, sedangkan angka-angkanya masih placeholder.

| Sesuai sumber atau desain | Placeholder atau simulasi |
| --- | --- |
| Hasil SSVC Deployer dari ke-72 baris tabel CERT/CC | Kondisi Tabel 3.2 dan nilai S, F, D setiap kasus, serta penilaian SSVC untuk kasus terdokumentasi; kondisi ditetapkan setelah hasil numerik diketahui |
| Urutan guardrail, matriks 4 × 3, kondisi penilaian Tabel 3.2, dan pengaruh terbatas release notes dari desain tesis | Ambang 30 dan 55, bobot, porsi drift terdeklarasi 30%, tingkat guardrail drift 70 (hanya pada skor numerik) |
| Hashing SHA-256 serta tanda tangan dan verifikasi ECDSA P-256 di browser | Log transparansi Rekor dan penyimpanan kunci di browser |
| Selang Clopper–Pearson dan uji McNemar eksak, dicek terhadap SciPy | Asumsi jam untuk exposure window |
| Aturan tetap pembaca AI, termasuk cek domain vendor dan provenans | Pembaca deterministik sebagai pengganti model lokal dalam desain tesis |

Keterbatasan yang perlu dinyatakan bila lab dipakai dalam tesis:

- Ketiga belas varian kasus dibuat untuk ilustrasi, dan varian dari satu insiden tidak independen; tidak satu pun hitungan lab boleh dilaporkan sebagai hasil.
- Skenario tamper T1–T10 adalah himpunan milik lab dan perlu dipetakan ke S1–S10 tesis.
- Kunci peran disimpan di local storage browser untuk demonstrasi; penerapan nyata memerlukan modul perangkat keras atau keyless signing, serta log transparansi eksternal yang sungguhan.
- Pemetaan ISO/IEC 27001:2022 adalah usulan yang perlu divalidasi auditor, bukan pernyataan kepatuhan.
- Pengumpulan bukti di staging dan gerbang deployment tetap berada di luar cakupan lab.

Tanggung jawab akhir atas orisinalitas, akurasi, dan kepatuhan terhadap kebijakan penggunaan AI dari Universitas Indonesia dan jurnal tujuan tetap berada pada peneliti.

## Sumber

- CERT/CC, [tabel keputusan SSVC deployer, `deployer_patch_application_priority_1_0_0.csv`](https://github.com/CERTCC/SSVC/blob/main/data/csv/ssvc/deployer_patch_application_priority_1_0_0.csv), repositori CERTCC/SSVC di GitHub.
- Handover Summary: SSVC-DR Thesis, Option B with AI (dokumen kerja penulis): sumber guardrail, matriks keputusan, aturan AI, dan desain E1–E4.
- Infografis Model Keputusan Dual-Risk Patch Deployment (dokumen kerja penulis): sumber rumus UIRS dan komponen S, F, D.
- [SSVC-DR Decision Lab: Feature Guide (v2)](../en/README.md): panduan bahasa Inggris, beserta halaman [Real-world cases](../en/real-world-cases.md) dengan rincian dan sumber setiap insiden.
- Lab yang diterbitkan: [Bahasa Indonesia](https://bangpitung77.github.io/ssvc-dr-lab/id/), [English](https://bangpitung77.github.io/ssvc-dr-lab/en/), dan [repositori kode sumber](https://github.com/BangPitung77/ssvc-dr-lab).
