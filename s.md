# Hasil Pengujian Black Box Testing — Sistem LaporJalan

> **Total Skenario Uji:** 130 Test Case  
> **Metode:** Black Box Testing (Equivalence Partitioning & Boundary Value Analysis)  
> **Sistem:** Aplikasi Web LaporJalan (FixMyRoad)

---

## 1. Modul Autentikasi — Login

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 1 | TC-001 | Login berhasil dengan kredensial valid (role reporter) | Akun reporter valid dan aktif | 1. Buka /login 2. Isi email 3. Isi password 4. Klik "Masuk ke Dashboard" | Email: reporter@test.com \| Password: password123 | Redirect ke /dashboard, user berhasil login | Valid |
| 2 | TC-002 | Login berhasil dengan role officer → redirect ke /officer | Akun officer valid dan aktif | 1. Buka /login 2. Isi email officer 3. Isi password 4. Klik "Masuk ke Dashboard" | Email: officer@test.com \| Password: password123 | Redirect ke /officer (bukan /dashboard) | Valid |
| 3 | TC-003 | Login berhasil dengan role admin → redirect ke /admin | Akun admin valid dan aktif | 1. Buka /login 2. Isi email admin 3. Isi password 4. Klik "Masuk ke Dashboard" | Email: admin@test.com \| Password: adminpass123 | Redirect ke /admin | Valid |
| 4 | TC-004 | Login gagal — email tidak terdaftar | Tidak ada akun dengan email tersebut | 1. Buka /login 2. Isi email tidak ada 3. Isi password 4. Klik "Masuk ke Dashboard" | Email: tidakada@test.com \| Password: apapun123 | Muncul pesan error "Email atau password salah." | Valid |
| 5 | TC-005 | Login gagal — password salah | Akun dengan email valid ada di sistem | 1. Buka /login 2. Isi email valid 3. Isi password salah 4. Klik "Masuk ke Dashboard" | Email: reporter@test.com \| Password: salah999 | Muncul pesan error "Email atau password salah." | Valid |
| 6 | TC-006 | Login gagal — akun disuspend | Akun ada di sistem tetapi berstatus suspended | 1. Buka /login 2. Isi email akun suspended 3. Isi password benar 4. Klik "Masuk ke Dashboard" | Email: suspended@test.com \| Password: password123 | Muncul pesan error "Akun sedang ditangguhkan." | Valid |
| 7 | TC-007 | Login gagal — field email kosong | Halaman /login terbuka | 1. Buka /login 2. Kosongkan field email 3. Isi password 4. Klik "Masuk ke Dashboard" | Email: (kosong) \| Password: password123 | Form tidak ter-submit karena field email bersifat required | Valid |
| 8 | TC-008 | Klik "Lupa sandi?" → navigasi ke /forgot-password | Halaman /login terbuka | 1. Buka /login 2. Klik link "Lupa sandi?" | — | Halaman berpindah ke /forgot-password | Valid |
| 9 | TC-009 | Klik "Daftar sekarang" → navigasi ke /register | Halaman /login terbuka | 1. Buka /login 2. Klik link "Daftar sekarang" | — | Halaman berpindah ke /register | Valid |
| 10 | TC-010 | Logout berhasil | User sudah login | 1. Login sebagai user 2. Klik tombol logout di sidebar/navbar | — | Sesi berakhir, refresh token dihapus, user diredirect ke halaman publik | Valid |

---

## 2. Modul Autentikasi — Register

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 11 | TC-011 | Registrasi berhasil — alur 2 langkah lengkap | Email belum pernah digunakan | 1. Buka /register 2. Step 1: isi nama & email 3. Klik "Lanjutkan" 4. Step 2: isi password & konfirmasi 5. Klik "Daftar Sekarang" | Nama: Budi Santoso \| Email: budi.baru@test.com \| Password: password123 | Akun dibuat, redirect ke /dashboard | Valid |
| 12 | TC-012 | Registrasi gagal — nama dan email kosong di Step 1 | Halaman /register Step 1 terbuka | 1. Buka /register 2. Biarkan nama dan email kosong 3. Klik "Lanjutkan" | Nama: (kosong) \| Email: (kosong) | Muncul error "Silakan lengkapi nama dan email." | Valid |
| 13 | TC-013 | Registrasi gagal — format email tidak valid di Step 1 | Halaman /register Step 1 terbuka | 1. Isi nama: "Budi" 2. Isi email: "budibukan-email" 3. Klik "Lanjutkan" | Nama: Budi \| Email: budibukan-email | Muncul error "Format email tidak valid." | Valid |
| 14 | TC-014 | Registrasi gagal — password kurang dari 8 karakter | Sudah di Step 2 register | 1. Isi password "abc123" (<8 karakter) 2. Isi konfirmasi "abc123" 3. Klik "Daftar Sekarang" | Password: abc123 \| Konfirmasi: abc123 | Muncul error "Kata sandi minimal 8 karakter." | Valid |
| 15 | TC-015 | Registrasi gagal — password tidak cocok dengan konfirmasi | Sudah di Step 2 register | 1. Isi password "password123" 2. Isi konfirmasi "password999" 3. Klik "Daftar Sekarang" | Password: password123 \| Konfirmasi: password999 | Muncul error "Kata sandi tidak cocok." | Valid |
| 16 | TC-016 | Registrasi gagal — email sudah digunakan | Email sudah terdaftar di database | 1. Lakukan registrasi dengan email yang sudah ada 2. Lengkapi semua data 3. Klik "Daftar Sekarang" | Email: reporter@test.com (sudah ada) \| Password: password123 | Muncul error dari server "Email sudah digunakan." | Valid |
| 17 | TC-017 | Tombol kembali di Step 2 → kembali ke Step 1 | Sudah di Step 2 register | 1. Di Step 2, klik tombol panah kiri (Kembali) | — | Kembali ke Step 1, data nama dan email tetap terisi | Valid |

---

## 3. Modul Autentikasi — Lupa & Reset Password

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 18 | TC-018 | Forgot password — kirim link reset berhasil | Email terdaftar di sistem | 1. Buka /forgot-password 2. Isi email valid 3. Klik "Kirim Tautan Reset" | Email: reporter@test.com | Tampil pesan sukses "Tautan Terkirim!" | Valid |
| 19 | TC-019 | Forgot password — email tidak terdaftar (response tetap sukses, anti-enumeration) | Email tidak ada di sistem | 1. Buka /forgot-password 2. Isi email tidak ada 3. Klik "Kirim Tautan Reset" | Email: tidakada@test.com | Tampil pesan sukses juga (backend selalu return 200 untuk mencegah email enumeration) | Valid |
| 20 | TC-020 | Forgot password — field email kosong, submit dicegah | Halaman /forgot-password terbuka | 1. Biarkan field email kosong 2. Klik "Kirim Tautan Reset" | Email: (kosong) | Submit tidak dijalankan (validasi if !email.value) | Valid |
| 21 | TC-021 | Reset password — berhasil dengan token valid | Token reset valid ada di URL query param ?token=xxx | 1. Buka /reset-password?token=VALID_TOKEN 2. Isi password baru 3. Isi konfirmasi 4. Klik "Simpan Kata Sandi" | Token: valid \| Password: newpassword123 \| Konfirmasi: newpassword123 | Tampil sukses "Berhasil Diperbarui!" dan tombol menuju /login | Valid |
| 22 | TC-022 | Reset password — gagal karena token tidak ada di URL | Buka halaman tanpa query param token | 1. Buka /reset-password (tanpa ?token=...) | URL: /reset-password | Muncul error "Token reset password tidak valid atau tidak ditemukan." | Valid |
| 23 | TC-023 | Reset password — gagal karena password tidak cocok | Token valid ada di URL | 1. Buka /reset-password?token=VALID_TOKEN 2. Isi password: newpassword123 3. Isi konfirmasi: beda999999 4. Klik "Simpan Kata Sandi" | Password: newpassword123 \| Konfirmasi: beda999999 | Muncul error "Kata sandi tidak cocok." | Valid |
| 24 | TC-024 | Reset password — gagal karena token kedaluwarsa (>1 jam) | Token sudah expired di DB | 1. Buka /reset-password?token=EXPIRED_TOKEN 2. Isi data dengan benar 3. Klik "Simpan Kata Sandi" | Token: token_expired | Error dari server "Token reset tidak valid atau sudah kedaluwarsa." | Valid |
| 25 | TC-025 | Ganti password saat login (change-password) berhasil | User sudah login | 1. Kirim PATCH /auth/change-password dengan oldPassword benar dan newPassword min. 8 karakter | oldPassword: password123 \| newPassword: newpass456 | Response sukses "Password berhasil diperbarui." | Valid |
| 26 | TC-026 | Ganti password — oldPassword salah | User sudah login | 1. Kirim PATCH /auth/change-password dengan oldPassword yang salah | oldPassword: salah123 \| newPassword: newpass456 | Error 401 "Password lama salah." | Valid |

---

## 4. Modul Profil Pengguna

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 27 | TC-027 | Lihat profil — data tampil dengan benar | User sudah login, ada data profil | 1. Navigasi ke /profile 2. Halaman dimuat | — | Nama lengkap, nomor telepon tampil di form; email ditampilkan sebagai read-only | Valid |
| 28 | TC-028 | Edit nama lengkap berhasil | User sudah login, di halaman profil | 1. Buka /profile 2. Ubah field "Nama Lengkap" 3. Klik "Simpan Perubahan" | fullName: "Andi Wijaya" | Toast sukses "Profil berhasil diperbarui.", nama di store diupdate | Valid |
| 29 | TC-029 | Edit nomor telepon (field opsional) | User sudah login, di halaman profil | 1. Buka /profile 2. Isi field "Nomor Telepon" 3. Klik "Simpan Perubahan" | phone: "081234567890" | Toast sukses "Profil berhasil diperbarui." | Valid |
| 30 | TC-030 | Field email tidak bisa diedit (read-only) | User sudah login, di halaman profil | 1. Buka /profile 2. Coba klik dan edit field email | — | Field email disabled, tidak bisa diubah | Valid |
| 31 | TC-031 | Upload foto avatar berhasil | User sudah login, di halaman profil | 1. Buka /profile 2. Hover pada avatar → klik "Ubah Foto" 3. Pilih file gambar (JPG/PNG) 4. Tunggu proses upload | File: foto.jpg (format image/*) | Avatar diupdate, toast sukses "Foto profil diperbarui.", avatarUrl di store berubah | Valid |
| 32 | TC-032 | Upload foto avatar — tidak memilih file | User di halaman profil | 1. Buka dialog input file 2. Tutup tanpa memilih file | — | Tidak ada aksi upload (handleAvatarUpload return jika !file) | Valid |

---

## 5. Modul Laporan — Buat Laporan Baru

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 33 | TC-033 | Buat laporan — Step 1 tanpa foto gagal lanjut | User reporter sudah login, di /reports/new | 1. Buka /reports/new 2. Tidak unggah foto apapun 3. Klik "Lanjutkan" | Foto: (tidak ada) | Muncul error "Minimal unggah 1 foto bukti kerusakan." | Valid |
| 34 | TC-034 | Buat laporan — unggah foto dari galeri (drag & drop) | User di Step 1 | 1. Drag & drop file gambar ke area upload | File: kerusakan.jpg | Foto tampil di preview, counter foto menjadi "(1/3)" | Valid |
| 35 | TC-035 | Buat laporan — unggah lebih dari 3 foto dipotong otomatis | User di Step 1, belum ada foto | 1. Pilih 4 file sekaligus dari galeri | 4 file gambar | Hanya 3 foto tersimpan (slice 0,3), preview menampilkan 3 foto | Valid |
| 36 | TC-036 | Buat laporan — hapus foto dari preview | Ada minimal 1 foto di preview | 1. Hover pada salah satu foto preview 2. Klik tombol trash (hapus) | — | Foto terhapus dari preview, counter berkurang | Valid |
| 37 | TC-037 | Buat laporan — Step 2 tanpa koordinat gagal lanjut | Sudah di Step 2 (lokasi) | 1. Biarkan lat, lng, alamat, dan regionId kosong 2. Klik "Lanjutkan" | lat: (kosong), lng: (kosong), address: (kosong), regionId: (kosong) | Muncul error "Lengkapi data koordinat, alamat, dan kecamatan." | Valid |
| 38 | TC-038 | Buat laporan — klik peta untuk set koordinat | Sudah di Step 2 (lokasi) | 1. Klik pada titik di peta interaktif | Koordinat dari klik peta | Field Latitude dan Longitude terisi otomatis dengan koordinat yang diklik | Valid |
| 39 | TC-039 | Buat laporan — deteksi GPS berhasil | Browser mengizinkan akses lokasi, di Step 2 | 1. Klik tombol "Deteksi GPS" 2. Izinkan akses lokasi | — | Field lat dan lng terisi dengan koordinat GPS perangkat | Valid |
| 40 | TC-040 | Buat laporan — deteksi GPS ditolak user | User menolak izin lokasi | 1. Klik "Deteksi GPS" 2. Tolak izin lokasi | — | Muncul error "Akses lokasi ditolak. Mohon klik ikon gembok di URL bar dan izinkan akses lokasi." | Valid |
| 41 | TC-041 | Buat laporan — Step 3 submit sukses | Step 1 (foto) dan Step 2 (lokasi) sudah terisi valid | 1. Step 3: isi judul, pilih kategori & severity 2. Isi deskripsi (opsional) 3. Klik "Kirim Laporan Resmi" | title: "Jalan berlubang depan SDN 1" \| category: jalan_rusak \| severity: sedang | Laporan tersimpan, masuk ke Step 4 sukses dengan pesan "Laporan Berhasil Terkirim!" | Valid |
| 42 | TC-042 | Buat laporan — Step 3 tanpa judul gagal submit | Sudah di Step 3 | 1. Biarkan field Judul kosong 2. Klik "Kirim Laporan Resmi" | title: (kosong) | Form HTML required mencegah submit | Valid |
| 43 | TC-043 | Step 4 (sukses) — klik "Lacak Status Laporan" → navigasi ke detail | Laporan berhasil dibuat (step 4) | 1. Setelah laporan berhasil dikirim 2. Klik tombol "Lacak Status Laporan" | reportId dari response API | Navigasi ke /reports/{id} | Valid |

---

## 6. Modul Laporan — Edit Laporan

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 44 | TC-044 | Edit laporan berhasil — ubah judul dan deskripsi | Laporan milik sendiri dengan status "menunggu" | 1. Buka /reports/{id}/edit 2. Step 1 & 2 tidak diubah 3. Step 3: ubah judul 4. Klik "Simpan Perubahan" | title: "Judul Diperbarui" | Toast sukses "Laporan Anda telah diperbarui.", redirect ke /reports/{id} | Valid |
| 45 | TC-045 | Edit laporan — redirect jika status bukan 'menunggu' | Laporan sudah berstatus 'diverifikasi' atau lebih | 1. Akses /reports/{id}/edit untuk laporan yang sudah diproses | Laporan dengan status: diverifikasi | Otomatis redirect ke /reports/{id} (halaman detail) | Valid |
| 46 | TC-046 | Edit laporan — hapus foto existing (dengan konfirmasi) | Di Step 1 edit, ada foto existing | 1. Hover foto existing 2. Klik trash (hapus) 3. Konfirmasi "Yakin ingin menghapus foto ini?" | photoId: id_foto_existing | Foto dihapus dari server, hilang dari daftar existing photos | Valid |
| 47 | TC-047 | Edit laporan — tidak bisa hapus foto jika hanya 1 tersisa | Laporan hanya punya 1 foto tersisa | 1. Coba hapus satu-satunya foto yang tersisa | — | Alert "Laporan minimal harus memiliki 1 foto bukti." | Valid |
| 48 | TC-048 | Edit laporan — total foto tidak boleh melebihi 3 | Sudah ada 2 foto existing, coba tambah 2 foto baru | 1. Di Step 1 edit, sudah ada 2 foto existing 2. Coba tambah 2 foto baru | 2 foto baru | Hanya 1 foto baru yang diterima (3-2=1 slot sisa), alert "Maksimal total 3 foto." | Valid |

---

## 7. Modul Laporan — Hapus Laporan

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 49 | TC-049 | Hapus laporan berhasil (status menunggu) | User adalah pemilik laporan dengan status "menunggu" | 1. Buka /reports/{id} 2. Klik tombol "Hapus" 3. Konfirmasi dialog | reportId laporan dengan status menunggu | Laporan terhapus, redirect ke /dashboard | Valid |
| 50 | TC-050 | Tombol hapus tidak muncul jika status bukan 'menunggu' | Laporan sudah diverifikasi atau diproses | 1. Buka /reports/{id} laporan yang status-nya bukan 'menunggu' | Status: diproses | Tombol "Hapus" dan "Edit" tidak tampil | Valid |

---

## 8. Modul Dashboard Reporter

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 51 | TC-051 | Lihat daftar laporan milik sendiri (tab "Semua") | User reporter sudah login, ada laporan miliknya | 1. Buka /dashboard 2. Tab "Semua" aktif secara default | — | Daftar laporan milik user tampil dengan kolom: ID Tiket, Laporan, Lokasi, Status, Tgl Masuk, Aksi | Valid |
| 52 | TC-052 | Filter tab "Menunggu" | Ada laporan dengan status menunggu | 1. Klik tab "Menunggu" | status filter: menunggu | Hanya laporan berstatus menunggu yang tampil | Valid |
| 53 | TC-053 | Filter tab "Diproses" | Ada laporan dengan status diverifikasi/diproses | 1. Klik tab "Diproses" | status filter: diverifikasi dan diproses | Laporan dengan status diverifikasi atau diproses tampil | Valid |
| 54 | TC-054 | Filter tab "Selesai" | Ada laporan dengan status selesai | 1. Klik tab "Selesai" | status filter: selesai | Hanya laporan berstatus selesai yang tampil | Valid |
| 55 | TC-055 | Paginator — pindah halaman | Total laporan > 20 | 1. Di dashboard reporter, klik halaman 2 pada paginator | page: 2 \| rows: 20 | Set laporan halaman kedua ditampilkan | Valid |
| 56 | TC-056 | Klik "Lihat Detail" → navigasi ke detail laporan | Ada laporan di daftar | 1. Di dashboard, klik tombol "Lihat Detail" pada salah satu laporan | — | Navigasi ke /reports/{id} | Valid |
| 57 | TC-057 | Stat card menampilkan jumlah yang benar | User memiliki laporan dalam berbagai status | 1. Buka /dashboard 2. Lihat stat cards | — | Card "Total Laporan", "Dalam Penanganan", "Selesai Ditangani" menampilkan angka yang sesuai | Valid |

---

## 9. Modul Detail Laporan

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 58 | TC-058 | Lihat detail laporan — semua data tampil | Laporan exists di sistem | 1. Buka /reports/{id} | reportId yang valid | Tampil: judul, kategori, status badge, severity, foto before, peta lokasi, deskripsi, riwayat status, section komentar | Valid |
| 59 | TC-059 | Upvote laporan (reporter, bukan laporan sendiri) | User reporter login, laporan bukan milik sendiri, belum diupvote | 1. Buka /reports/{id} 2. Klik tombol "Dukung Laporan" | — | Tombol berubah menjadi "Mendukung" (filled), upvoteCount +1 | Valid |
| 60 | TC-060 | Toggle upvote — batal upvote | User sudah mengupvote laporan | 1. Buka /reports/{id} yang sudah diupvote 2. Klik tombol "Mendukung" (untuk batal) | — | Tombol kembali ke "Dukung Laporan", upvoteCount -1 | Valid |
| 61 | TC-061 | Upvote laporan sendiri — gagal | User adalah pemilik laporan tersebut | 1. Buka /reports/{id} laporan milik sendiri 2. Klik "Dukung Laporan" | — | Error 422 dari server "Anda tidak dapat memberi upvote pada laporan sendiri." | Valid |
| 62 | TC-062 | Upvote tanpa login → redirect ke /login | User belum login | 1. Buka /reports/{id} sebagai guest 2. Klik tombol "Dukung Laporan" | — | Redirect ke /login | Valid |
| 63 | TC-063 | Tambah komentar berhasil (user login) | User sudah login, di halaman detail laporan | 1. Buka /reports/{id} 2. Ketik komentar di textarea 3. Klik tombol kirim | content: "Saya juga melihat ini kemarin!" | Komentar tampil di daftar, toast "Komentar berhasil ditambahkan" | Valid |
| 64 | TC-064 | Kirim komentar kosong — tombol disabled | User login, textarea kosong | 1. Buka /reports/{id} 2. Biarkan textarea komentar kosong 3. Coba klik tombol kirim | content: "" | Tombol kirim disabled, tidak ada request ke server | Valid |
| 65 | TC-065 | Area komentar — user belum login tampil prompt login | User belum login, buka halaman detail laporan | 1. Buka /reports/{id} sebagai guest 2. Scroll ke section komentar | — | Muncul teks "Silakan login untuk bergabung dalam diskusi" dan tombol "Login Sekarang" | Valid |
| 66 | TC-066 | Klik foto before → preview full-screen | Laporan punya foto before, di halaman detail | 1. Buka /reports/{id} 2. Klik gambar foto "Sebelum Penanganan" | — | Dialog preview gambar full-screen muncul | Valid |
| 67 | TC-067 | Cetak PDF dari halaman detail | User di halaman detail laporan | 1. Klik tombol "Cetak PDF" | — | Dialog cetak browser muncul (window.print() dipanggil) | Valid |
| 68 | TC-068 | Riwayat status tampil sebagai timeline | Laporan memiliki beberapa history perubahan status | 1. Buka /reports/{id} 2. Scroll ke section "Riwayat Perjalanan Status" | — | Timeline riwayat dengan status lama→baru, tanggal, dan catatan tampil | Valid |

---

## 10. Modul Dashboard Petugas (Officer)

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 69 | TC-069 | Lihat antrean laporan di wilayah petugas | Officer login, ada laporan di wilayahnya | 1. Login sebagai officer 2. Buka /officer | — | Daftar laporan hanya dari regionId petugas, diurutkan by severity (berat, sedang, ringan) | Valid |
| 70 | TC-070 | Filter laporan berdasarkan status | Officer di dashboard /officer | 1. Klik dropdown "Semua Status" 2. Pilih "menunggu" | status: menunggu | Hanya laporan berstatus menunggu yang tampil | Valid |
| 71 | TC-071 | Filter berdasarkan kategori | Officer di dashboard /officer | 1. Pilih dropdown "Semua Kategori" → pilih "jalan_rusak" | category: jalan_rusak | Hanya laporan kategori jalan_rusak yang tampil | Valid |
| 72 | TC-072 | Filter berdasarkan tingkat keparahan | Officer di dashboard /officer | 1. Pilih dropdown "Semua Tingkat" → pilih "berat" | severity: berat | Hanya laporan severity berat yang tampil | Valid |
| 73 | TC-073 | Pencarian laporan by teks (judul/alamat) | Officer di dashboard /officer | 1. Ketik kata kunci di field pencarian | search: "jalan bypass" | Laporan yang mengandung "jalan bypass" di judul atau alamat tampil | Valid |
| 74 | TC-074 | Toggle tampilan Tabel ↔ Peta | Officer di dashboard | 1. Klik tombol "Peta" di toolbar | viewMode: map | Tampilan berubah ke peta Leaflet dengan marker-marker laporan | Valid |
| 75 | TC-075 | Klik marker di peta → popup info laporan | Mode peta aktif, ada laporan dengan koordinat | 1. Klik salah satu marker di peta | — | Popup tampil dengan: severity, judul, alamat, link "Lihat Detail" | Valid |
| 76 | TC-076 | Klik "Tinjau" pada laporan → navigasi ke detail | Officer di dashboard tabel | 1. Klik tombol "Tinjau" pada salah satu baris laporan | — | Navigasi ke /reports/{id} | Valid |

---

## 11. Modul Update Status Laporan (Petugas/Admin)

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 77 | TC-077 | Petugas ubah status dari "menunggu" ke "diverifikasi" | Officer login, laporan status menunggu di wilayahnya | 1. Buka /reports/{id} 2. Klik "Ubah Status ke diverifikasi" 3. Dialog terbuka (catatan opsional) 4. Klik "Simpan Status Baru" | status: diverifikasi \| note: (opsional) | Status berubah ke diverifikasi, stepper di header diupdate, toast sukses | Valid |
| 78 | TC-078 | Petugas ubah status ke "diproses" dari "diverifikasi" | Status laporan = diverifikasi | 1. Buka detail laporan 2. Klik "Ubah Status ke diproses" 3. Isi catatan 4. Klik "Simpan Status Baru" | status: diproses \| note: "Tim sudah menuju lokasi" | Status berubah ke diproses | Valid |
| 79 | TC-079 | Petugas ubah status ke "selesai" — wajib upload foto after | Status laporan = diproses | 1. Klik "Ubah Status ke selesai" 2. Pilih file foto perbaikan 3. Klik "Simpan Status Baru" | status: selesai \| afterPhoto: foto_perbaikan.jpg | Foto after diupload, status berubah ke selesai | Valid |
| 80 | TC-080 | Petugas set status "selesai" tanpa foto after — tombol disabled | Status laporan = diproses, dialog update status terbuka | 1. Klik "Ubah Status ke selesai" 2. Dialog terbuka, TIDAK upload foto 3. Cek tombol "Simpan Status Baru" | afterPhoto: (tidak ada) | Tombol "Simpan Status Baru" disabled | Valid |
| 81 | TC-081 | Petugas tolak laporan — wajib isi alasan penolakan | Status laporan = menunggu atau diverifikasi | 1. Klik "Ubah Status ke ditolak" 2. Biarkan field alasan kosong 3. Klik "Simpan Status Baru" | status: ditolak \| note: (kosong) | Error dari backend "Alasan penolakan wajib diisi." (422) | Valid |
| 82 | TC-082 | Petugas tolak laporan dengan alasan | Status laporan = menunggu | 1. Klik "Ubah Status ke ditolak" 2. Isi alasan 3. Klik "Simpan Status Baru" | status: ditolak \| rejectReason: "Lokasi tidak masuk cakupan wilayah ini" | Status berubah ke ditolak | Valid |
| 83 | TC-083 | Transisi status tidak valid ditolak (FSM) | Status laporan = menunggu | 1. Kirim API PATCH /reports/{id}/status dengan status: "selesai" langsung (melompat FSM) | status: selesai (dari menunggu, invalid transition) | Error 422 "Perubahan status tidak diizinkan." | Valid |
| 84 | TC-084 | Admin bisa reopen laporan (selesai → diverifikasi) | Admin login, status laporan = selesai | 1. Buka detail laporan yang selesai 2. Klik "Ubah Status ke diverifikasi" (khusus admin) | status: diverifikasi (dari selesai) | Status berubah kembali ke diverifikasi | Valid |

---

## 12. Modul Admin — Statistik Dashboard

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 85 | TC-085 | Admin dashboard menampilkan statistik ringkasan | Admin login, buka /admin | 1. Login sebagai admin 2. Buka /admin | — | Stat cards menampilkan: Total Laporan, Total Pengguna, Petugas Aktif, Wilayah Cakupan dengan angka yang sesuai | Valid |
| 86 | TC-086 | Admin dashboard menampilkan 8 audit log terbaru | Ada aktivitas di sistem | 1. Buka /admin 2. Lihat section "Aktivitas Sistem Terbaru" | limit: 8 | Maksimal 8 log terakhir tampil di timeline | Valid |
| 87 | TC-087 | Klik navigasi modul dari dashboard admin | Admin di /admin | 1. Klik "Pengguna Sistem" → /admin/users 2. Klik "Wilayah Layanan" → /admin/regions 3. Klik "Data Analitik" → /analytics | — | Setiap link navigasi membawa ke halaman yang benar | Valid |

---

## 13. Modul Admin — Manajemen Pengguna

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 88 | TC-088 | Lihat daftar semua pengguna | Admin login, buka /admin/users | 1. Buka /admin/users | — | Tabel pengguna tampil dengan kolom: Profil Pengguna, Peran, Wilayah Tugas, Status Akun, Aksi | Valid |
| 89 | TC-089 | Cari pengguna berdasarkan nama/email | Ada data pengguna, admin di /admin/users | 1. Ketik nama/email di field pencarian 2. Tekan Enter | search: "Budi" | Daftar difilter berdasarkan nama/email yang mengandung "Budi" | Valid |
| 90 | TC-090 | Filter pengguna berdasarkan role | Admin di /admin/users | 1. Pilih dropdown role "Petugas Wilayah" | role: officer | Hanya pengguna dengan role officer yang tampil | Valid |
| 91 | TC-091 | Edit user — ubah role dari reporter ke officer (wajib pilih wilayah) | Admin di /admin/users, ada user dengan role reporter | 1. Klik "Kelola" pada user reporter 2. Ubah role ke "Petugas Wilayah" 3. Pilih wilayah 4. Klik "Simpan Perubahan" | role: officer \| regionId: id_wilayah_valid | Role berubah ke officer, wilayah tugas ter-assign | Valid |
| 92 | TC-092 | Edit user — set role officer tanpa memilih wilayah → error | Dialog edit user terbuka, role dipilih officer | 1. Ubah role ke officer 2. Biarkan wilayah kosong 3. Klik "Simpan Perubahan" | role: officer \| regionId: (kosong) | Error 422 "Petugas wajib memiliki wilayah tugas." | Valid |
| 93 | TC-093 | Suspend pengguna (isSuspended = true) | Admin di dialog edit user | 1. Klik "Kelola" user 2. Toggle "Status Penangguhan" ke aktif 3. Klik "Simpan Perubahan" | isSuspended: true | Status akun berubah ke "Ditangguhkan", user tidak bisa login | Valid |
| 94 | TC-094 | Aktifkan kembali user yang di-suspend | User dalam keadaan suspended | 1. Klik "Kelola" user yang ditangguhkan 2. Toggle "Status Penangguhan" ke nonaktif 3. Klik "Simpan Perubahan" | isSuspended: false | Status akun kembali "Aktif" | Valid |
| 95 | TC-095 | Admin tidak bisa suspend dirinya sendiri | Admin login, mencoba edit akunnya sendiri | 1. Klik "Kelola" pada akun admin sendiri 2. Toggle suspend ke true 3. Klik "Simpan Perubahan" | actorId === targetUserId, isSuspended: true | Error 422 "Admin tidak dapat menangguhkan akunnya sendiri." | Valid |
| 96 | TC-096 | Paginator pengguna — pindah halaman | Total pengguna > 20 | 1. Klik halaman berikutnya di paginator | page: 2 | Halaman data pengguna berubah sesuai halaman yang dipilih | Valid |

---

## 14. Modul Admin — Manajemen Wilayah

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 97 | TC-097 | Lihat daftar wilayah dengan statistik | Admin di /admin/regions | 1. Buka /admin/regions | — | Bento card setiap wilayah tampil dengan: nama, provinsi, kode, jumlah petugas, jumlah laporan | Valid |
| 98 | TC-098 | Tambah wilayah baru berhasil | Admin di /admin/regions | 1. Klik "Tambah Wilayah" 2. Isi nama, provinsi, kode 3. Klik "Simpan Wilayah" | name: "Praya" \| province: "Nusa Tenggara Barat" \| code: "52.02" | Wilayah baru tersimpan, muncul di daftar | Valid |
| 99 | TC-099 | Tambah wilayah — nama kosong → error | Dialog tambah wilayah terbuka | 1. Biarkan nama kosong 2. Klik "Simpan Wilayah" | name: (kosong) | Error 422 "Nama wilayah dan provinsi wajib diisi." | Valid |
| 100 | TC-100 | Edit data wilayah berhasil | Wilayah exists di sistem | 1. Klik "Kelola" pada wilayah 2. Ubah nama atau kode 3. Klik "Simpan Wilayah" | name: "Praya Barat" \| code: "52.03" | Data wilayah diupdate, tampil di kartu wilayah | Valid |
| 101 | TC-101 | Hapus wilayah berhasil (tidak ada petugas/laporan terikat) | Wilayah kosong (officerCount=0, reportCount=0) | 1. Klik tombol "Hapus" pada wilayah kosong 2. Konfirmasi dialog browser | regionId wilayah tanpa petugas/laporan | Wilayah terhapus dari daftar | Valid |
| 102 | TC-102 | Hapus wilayah gagal — masih ada petugas/laporan terikat | Wilayah memiliki petugas atau laporan terikat | 1. Klik "Hapus" pada wilayah yang masih aktif | regionId wilayah dengan officerCount > 0 | Tombol "Hapus" disabled (di frontend) atau error 409 "Wilayah masih digunakan oleh user atau laporan." | Valid |

---

## 15. Modul Admin — Log Audit

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 103 | TC-103 | Lihat halaman log audit | Admin login, buka /admin/audit | 1. Buka /admin/audit | — | Tabel audit log tampil dengan kolom: Aktor & Waktu, Tindakan, Target Entitas, Detail Spesifik | Valid |
| 104 | TC-104 | Paginator log audit — pindah halaman | Total log > 50 | 1. Klik halaman berikutnya di paginator | page: 2, rows: 50 | Halaman log berikutnya ditampilkan | Valid |
| 105 | TC-105 | Log audit terekam otomatis saat user di-update | Admin melakukan perubahan pada user | 1. Edit user (ubah role) dari /admin/users 2. Simpan perubahan 3. Buka /admin/audit | action: user.updated | Log "user.updated" muncul dengan nama aktor (admin) dan detail perubahan | Valid |
| 106 | TC-106 | Log audit terekam saat laporan dihapus | Reporter menghapus laporan miliknya | 1. Hapus laporan dari halaman detail 2. Buka /admin/audit | action: report.deleted | Log "report.deleted" muncul dengan entitas report | Valid |

---

## 16. Modul Analitik

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 107 | TC-107 | Halaman analitik tampil chart distribusi status | Admin atau officer login, buka /analytics | 1. Buka /analytics | — | Doughnut chart "Status Laporan" tampil dengan data real dari backend | Valid |
| 108 | TC-108 | Chart bar laporan per wilayah tampil | Admin/officer di /analytics | 1. Buka /analytics | — | Bar chart "Volume dan Penyelesaian" per wilayah tampil | Valid |
| 109 | TC-109 | Tabel komposisi kategori tampil dengan proporsi | Admin/officer di /analytics | 1. Buka /analytics | — | Tabel "Komposisi Pengaduan" per kategori tampil dengan jumlah dan persentase | Valid |
| 110 | TC-110 | Filter analitik berdasarkan rentang tanggal | Admin di /analytics | 1. Isi tanggal mulai & selesai 2. Klik "Terapkan Filter" | dateFrom: 2026-01-01 \| dateTo: 2026-06-30 | Data chart dan stat card diupdate hanya untuk rentang tanggal tersebut | Valid |
| 111 | TC-111 | Filter analitik berdasarkan wilayah | Admin di /analytics, ada beberapa wilayah | 1. Pilih wilayah dari dropdown 2. Klik "Terapkan Filter" | regionId: id_wilayah_tertentu | Data hanya menampilkan laporan dari wilayah yang dipilih | Valid |
| 112 | TC-112 | Filter analitik berdasarkan kategori | Admin di /analytics | 1. Pilih kategori "jalan_rusak" 2. Klik "Terapkan Filter" | category: jalan_rusak | Statistik hanya mencakup laporan kategori jalan_rusak | Valid |
| 113 | TC-113 | Export CSV laporan berhasil | Admin/officer di /analytics | 1. Klik tombol "Unduh CSV Laporan" | — | File CSV terunduh dengan nama "laporjalan-reports-YYYY-MM-DD.csv", berisi header dan data laporan | Valid |
| 114 | TC-114 | Export CSV dengan filter aktif | Admin di /analytics, filter wilayah aktif | 1. Pilih wilayah "Praya" 2. Klik "Terapkan Filter" 3. Klik "Unduh CSV Laporan" | regionId: id_praya | CSV hanya berisi laporan dari wilayah Praya | Valid |
| 115 | TC-115 | Stat cards analitik tampil dengan 4 indikator | Admin/officer di /analytics, data tersedia | 1. Buka /analytics | — | 4 stat cards tampil: Total Laporan, Tingkat Selesai (%), Waktu Verifikasi (Jam), Sedang Diproses | Valid |

---

## 17. Modul Halaman Beranda (Home)

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 116 | TC-116 | Halaman beranda memuat peta laporan publik | Buka / (beranda) | 1. Buka halaman beranda 2. Scroll ke section "Peta Laporan Publik" | — | Peta Leaflet tampil dengan marker laporan dari API /reports | Valid |
| 117 | TC-117 | Filter peta berdasarkan kategori | Peta sudah tampil dengan laporan | 1. Pilih kategori dari dropdown di atas peta | category: "jalan_rusak" | Hanya marker laporan kategori jalan_rusak yang tampil di peta | Valid |
| 118 | TC-118 | Banner statistik menampilkan jumlah laporan real-time | Halaman beranda dimuat | 1. Lihat StatsBanner di beranda | — | Tampil jumlah: total laporan, menunggu, dalam proses, selesai dari data API | Valid |
| 119 | TC-119 | Radial Orbital Timeline menampilkan 5 laporan terbaru | Ada laporan di sistem | 1. Scroll ke section "Orbit Laporan Interaktif" | — | 5 laporan terbaru tampil di RadialOrbitalTimeline sesuai filter kategori aktif | Valid |
| 120 | TC-120 | FAQ accordion bisa dibuka/tutup | Halaman beranda dimuat | 1. Scroll ke section FAQ 2. Klik salah satu pertanyaan | — | Jawaban FAQ tampil (accordion expand) | Valid |
| 121 | TC-121 | Halaman beranda — peta error jika API gagal | API /reports tidak bisa diakses | 1. Simulasi API error saat memuat laporan | — | Pesan error tampil di area peta | Valid |

---

## 18. Modul Keamanan & Otorisasi

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 122 | TC-122 | Akses /admin tanpa login → redirect ke login | User belum login | 1. Coba buka /admin langsung di browser | — | Redirect ke halaman login | Valid |
| 123 | TC-123 | Reporter tidak bisa akses endpoint admin | User role reporter sudah login | 1. Kirim GET /admin/users dengan token reporter | Authorization: Bearer <token_reporter> | Error 403 Forbidden | Valid |
| 124 | TC-124 | Officer tidak bisa edit laporan di luar wilayahnya | Officer login, laporan di wilayah lain | 1. Kirim PATCH /reports/{id}/status di luar wilayah officer | reportId laporan wilayah lain | Error 403 "Laporan berada di luar wilayah Anda." | Valid |
| 125 | TC-125 | Reporter tidak bisa edit laporan orang lain | Reporter login, laporan milik reporter lain | 1. Kirim PATCH /reports/{id} laporan reporter lain | — | Error 403 "Ini bukan laporan Anda." | Valid |
| 126 | TC-126 | Reporter tidak bisa edit laporan yang sudah diproses | Reporter login, laporan miliknya status = diproses | 1. Coba edit laporan dengan status diproses via API | status: diproses | Error 422 "Laporan hanya dapat diubah saat masih menunggu." | Valid |

---

## 19. Edge Cases Tambahan

| No | ID TC | Skenario Pengujian | Pra-Kondisi | Langkah Uji | Data Uji | Hasil yang Diharapkan | Hasil Pengujian |
|----|-------|--------------------|-------------|-------------|----------|-----------------------|-----------------|
| 127 | TC-127 | Upload foto bukan gambar (non-image file) — difilter otomatis | User di Step 1 buat laporan | 1. Drag & drop file PDF atau .exe ke area upload | File: document.pdf | File non-image difilter (f.type.startsWith('image/')), tidak ditambahkan ke preview | Valid |
| 128 | TC-128 | Buka halaman detail laporan dengan ID tidak valid → error | User (role apapun) | 1. Buka /reports/99999999 (ID tidak ada di DB) | reportId: 99999999 | Error dari API "Laporan tidak ditemukan." (404), halaman menampilkan pesan error | Valid |
| 129 | TC-129 | Hapus wilayah yang tidak ada → 404 | Admin, ID wilayah tidak valid | 1. Kirim DELETE /admin/regions/nonexistent-id | regionId: nonexistent-id | Error 404 "Wilayah tidak ditemukan." | Valid |
| 130 | TC-130 | Edit user yang tidak ada → 404 | Admin, user ID tidak valid | 1. Kirim PATCH /admin/users/id-yang-tidak-ada | userId: invalid-id | Error 404 "User tidak ditemukan." | Valid |

---

## Rekapitulasi Hasil Pengujian

| No | Modul | Jumlah TC | Valid | Tidak Valid |
|----|-------|-----------|-------|-------------|
| 1 | Autentikasi — Login | 10 | 10 | 0 |
| 2 | Autentikasi — Register | 7 | 7 | 0 |
| 3 | Autentikasi — Lupa & Reset Password | 9 | 9 | 0 |
| 4 | Profil Pengguna | 6 | 6 | 0 |
| 5 | Laporan — Buat Laporan Baru | 11 | 11 | 0 |
| 6 | Laporan — Edit Laporan | 5 | 5 | 0 |
| 7 | Laporan — Hapus Laporan | 2 | 2 | 0 |
| 8 | Dashboard Reporter | 7 | 7 | 0 |
| 9 | Detail Laporan | 11 | 11 | 0 |
| 10 | Dashboard Petugas (Officer) | 8 | 8 | 0 |
| 11 | Update Status Laporan (FSM) | 8 | 8 | 0 |
| 12 | Admin — Statistik Dashboard | 3 | 3 | 0 |
| 13 | Admin — Manajemen Pengguna | 9 | 9 | 0 |
| 14 | Admin — Manajemen Wilayah | 6 | 6 | 0 |
| 15 | Admin — Log Audit | 4 | 4 | 0 |
| 16 | Analitik | 9 | 9 | 0 |
| 17 | Halaman Beranda (Home) | 6 | 6 | 0 |
| 18 | Keamanan & Otorisasi | 5 | 5 | 0 |
| 19 | Edge Cases Tambahan | 4 | 4 | 0 |
| | **TOTAL** | **130** | **130** | **0** |

> **Persentase Keberhasilan: 100% (130/130 Test Case Valid)**
