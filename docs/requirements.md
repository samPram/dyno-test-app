# Requirements Document - Aplikasi Dyno Test

## 1. Deskripsi Proyek
Aplikasi dyno test adalah sistem terintegrasi yang terdiri dari dua platform untuk melakukan pengetesan performa motor:

### 1.1 Platform Web
- Landing page untuk informasi umum
- Sistem registrasi dan login user
- Dashboard untuk admin mengelola data
- Portal customer untuk mengajukan pengetesan dan melihat hasil

### 1.2 Platform Desktop (Aplikasi Bengkel)
- Aplikasi khusus untuk operator di bengkel/tempat pengetesan
- Interface untuk melakukan pengetesan motor secara langsung
- Kontrol perangkat dyno dan pengumpulan data real-time

Kedua platform terintegrasi dengan database yang sama untuk memastikan sinkronisasi data yang konsisten antara web dan desktop application.

## 2. Roles & Responsibilities

### 2.1 User/Customer
- Dapat mengunjungi website dan melihat landing page
- Dapat mendaftar akun melalui aplikasi web
- Dapat melihat ketersediaan jadwal pengetesan motor di calendar
- Dapat mengajukan permohonan pengetesan melalui web
- Dapat mendaftarkan motor atas nama pribadi atau tim
- Dapat menambahkan informasi motor lengkap (nama motor, CC, tipe mesin 4-tak atau 2-tak, dll)
- Dapat menambahkan lebih dari satu motor ke akun mereka
- Dapat datang langsung ke bengkel untuk meminta pengetesan (walk-in)
- Dapat melihat riwayat hasil pengetesan melalui web

### 2.2 Operator
- Login ke aplikasi desktop untuk melakukan pengetesan motor
- Memilih user dan motor mana yang akan ditest dari daftar
- Mengoperasikan dyno test pada aplikasi desktop
- Melayani customer yang datang langsung ke bengkel (walk-in)
- Mendampingi customer selama proses pengetesan
- Menambahkan/mengedit konfigurasi motor sebelum pengetesan
- Dapat melihat hasil pengetesan yang telah dilakukan melalui aplikasi desktop

### 2.3 Admin
- Akses penuh ke seluruh sistem
- Mengelola data pengguna dan pengetesan
- Mengakses laporan dan statistik pengetesan
- Mengelola konfigurasi global sistem
- Mengelola user management untuk semua role

## 3. Alur Proses Bisnis

### 3.1 Pendaftaran dan Pengajuan Test (Melalui Web)
1. User mengunjungi website dan melihat landing page
2. User mendaftar akun melalui aplikasi web
3. User login dan melihat ketersediaan jadwal pengetesan motor di calendar
4. User mengajukan permohonan pengetesan dyno
5. User mengisi informasi lengkap:
   - Nama pendaftar (atas nama pribadi atau tim)
   - Informasi motor: nama motor, CC, tipe mesin (4-tak atau 2-tak), dan spesifikasi lainnya
6. User dapat menambahkan lebih dari satu motor untuk ditest
7. Permohonan masuk ke dalam antrian pengetesan

### 3.1.2 Pengajuan Test Walk-In (Langsung ke Bengkel)
1. Customer datang langsung ke bengkel tanpa pendaftaran online sebelumnya
2. Operator melayani customer dan membantu input data motor
3. Operator langsung melakukan proses pengetesan jika ada slot tersedia

### 3.2 Proses Pengetesan
1. Operator memilih user dan motor yang akan ditest dari daftar antrian
2. Operator menambahkan/mengedit konfigurasi motor yang sudah ada
3. Customer datang ke bengkel untuk melakukan pengetesan
4. Operator mendampingi customer selama proses pengetesan menggunakan aplikasi desktop
5. Hasil pengetesan tercatat secara real-time di aplikasi desktop

### 3.3 Pelaporan dan Dokumentasi
1. Hasil pengetesan tersimpan sebagai record di aplikasi desktop
2. Data terintegrasi dan tersimpan juga di aplikasi web
3. Hasil dapat diekspor ke format PDF
4. User dapat mengakses riwayat hasil pengetesan melalui web

## 4. Key Features

### 4.1 Fitur Pengetesan
- **Parameter Pengetesan:**
    - RPM Mesin (rotations per minute)
    - Kecepatan motor dalam km/h (kilometers per hour)
    - Torsi (torque measurement)
    - Horsepower (HP)
    - AFR - Air Fuel Ratio (opsional - tergantung ketersediaan sensor)
    - Grafik torsi & HP vs RPM (line chart visualization)

- **Data Recording:**
    - Semua hasil pengetesan tercatat dan tersimpan di database
    - Data dapat diakses dari aplikasi desktop (operator) dan web (user)
    - Record tersimpan sebagai riwayat lengkap semua pengetesan
    - Integrasi real-time antara desktop dan web application

### 4.2 Fitur Visualisasi Data
- Grafik line chart yang menampilkan hubungan HP & Torsi terhadap RPM
- Kemampuan overlay multiple test results (line sebelumnya tetap terlihat)
- Perbandingan visual antar pengetesan untuk analisis performa

### 4.3 Fitur Manajemen Data
- **Record Management:**
    - Setiap pengetesan terecord sebagai list terpisah
    - Riwayat lengkap semua pengetesan
    - Data tersimpan di aplikasi desktop dan web

- **Export & Reporting:**
    - Export hasil pengetesan ke format PDF
    - Template laporan yang mencakup semua parameter pengetesan
    - Chart dan grafik dalam laporan PDF

### 4.4 Fitur Konfigurasi Sistem
- **Konfigurasi Roller Dyno:**
    - Pengaturan berat roller
    - Pengaturan diameter roller

- **Konfigurasi Sensor:**
    - Pengaturan diameter gigi sensor
    - Konfigurasi port USB serial
    - Testing koneksi ke perangkat USB

### 4.5 Fitur Web Application
- **Landing Page:**
    - Halaman utama dengan informasi umum tentang layanan dyno test
    - Navigasi untuk registrasi dan login

- **User Management:**
    - Registrasi akun baru
    - Login/logout system
    - Profile management

- **Schedule Management:**
    - Calendar view untuk melihat ketersediaan jadwal pengetesan motor
    - Sistem booking untuk memilih slot waktu pengetesan

- **Motor Management:**
    - Input data motor lengkap:
        - Nama pendaftar (pribadi atau tim)
        - Nama motor
        - CC (cylinder capacity)
        - Tipe mesin (4-tak atau 2-tak)
        - Spesifikasi motor lainnya
    - Multiple motor per user (dapat menambahkan lebih dari satu motor)
    - Edit informasi motor yang sudah terdaftar

- **Test Management:**
    - Pengajuan permohonan pengetesan melalui web
    - Tracking status pengetesan
    - Viewing riwayat hasil pengetesan sebelumnya
    - Akses hasil pengetesan yang telah dilakukan

### 4.6 Fitur Desktop Application
- **Test Operation:**
    - Interface untuk mengoperasikan dyno test
    - Real-time monitoring parameter pengetesan
    - Kontrol proses pengetesan

- **Data Management:**
    - Sinkronisasi data dengan web application
    - Local storage hasil pengetesan
    - Backup dan restore data

## 5. Integrasi Sistem
- **Desktop ↔ Web Integration:**
    - Real-time data synchronization
    - Shared database untuk konsistensi data
    - Cross-platform data accessibility

- **Hardware Integration:**
    - Koneksi ke sensor dyno melalui USB serial
    - Real-time data acquisition dari perangkat dyno
    - Kalibrasi dan konfigurasi perangkat

## 6. User Experience Requirements
- Interface yang user-friendly untuk semua role
- Responsive web design untuk akses multi-device
- Clear navigation dan workflow yang intuitif
- Real-time feedback selama proses pengetesan
- Error handling dan validasi data yang comprehensive

## 7. Data Management Requirements
- Konsistensi data antara aplikasi desktop dan web
- Backup otomatis dan recovery system
- Data retention policy untuk riwayat pengetesan
- Security measures untuk data protection
- Audit trail untuk tracking perubahan data