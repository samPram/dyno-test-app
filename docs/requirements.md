# Requirements Document - Aplikasi Dyno Test

## 1. Deskripsi Proyek
Aplikasi dyno test adalah sistem web untuk melakukan manajemen pengetesan performa motor yang menyediakan:

- Landing page untuk informasi umum
- Sistem registrasi dan login user
- Dashboard untuk admin mengelola data
- Portal customer untuk mengajukan pengetesan dan melihat hasil
- Sistem manajemen motor dan jadwal pengetesan

## 2. Roles & Responsibilities

### 2.1 Customer
- Dapat mengunjungi website dan melihat landing page
- Dapat mendaftar akun melalui aplikasi web
- Dapat melihat ketersediaan jadwal pengetesan motor di calendar
- Dapat mengajukan permohonan pengetesan melalui web
- Dapat mendaftarkan motor atas nama pribadi atau tim
- Dapat menambahkan informasi motor lengkap (nama motor, CC, tipe mesin 4-tak atau 2-tak, dll)
- Dapat menambahkan lebih dari satu motor ke akun mereka
- Dapat melihat riwayat hasil pengetesan melalui web
- Dapat mengekspor hasil pengetesan ke format PDF
- Hanya dapat mengakses dan mengelola data milik sendiri

### 2.2 Operator
- Memiliki akses terbatas ke aplikasi web (terutama untuk desktop app)
- Dapat melihat semua data motor yang terdaftar
- Dapat melihat semua permintaan pengetesan
- Dapat melihat semua hasil pengetesan
- Dapat mengelola antrian pengetesan (manage test queue)
- Berperan sebagai penghubung antara customer dan sistem pengetesan

### 2.3 Admin
- Akses komprehensif ke seluruh sistem web
- Mengelola semua data pengguna dan pengetesan
- Mengakses laporan dan statistik pengetesan
- Mengelola konfigurasi global sistem
- Mengelola user management untuk semua role
- Dapat mengelola semua motor dan hasil pengetesan
- Dapat mengekspor semua data dan laporan
- Memiliki akses ke audit logs dan system configuration

### 2.4 Superadmin
- Akses penuh ke seluruh sistem tanpa batasan
- Memiliki semua permissions yang tersedia di sistem
- Dapat mengelola admin dan role assignment
- Akses ke semua fitur administrasi tingkat tertinggi
- Kontrol penuh atas konfigurasi sistem dan keamanan

## 3. Alur Proses Bisnis

### 3.1 Pendaftaran dan Pengajuan Test
1. User mengunjungi website dan melihat landing page
2. User mendaftar akun melalui aplikasi web
3. User login dan melihat ketersediaan jadwal pengetesan motor di calendar
4. User mengajukan permohonan pengetesan dyno
5. User mengisi informasi lengkap:
   - Nama pendaftar (atas nama pribadi atau tim)
   - Informasi motor: nama motor, CC, tipe mesin (4-tak atau 2-tak), dan spesifikasi lainnya
6. User dapat menambahkan lebih dari satu motor untuk ditest
7. Permohonan masuk ke dalam antrian pengetesan
8. Admin dapat mengelola dan memproses permohonan pengetesan

### 3.2 Manajemen Data dan Hasil Pengetesan
1. Hasil pengetesan tersimpan sebagai record di sistem web
2. Data dapat diekspor ke format PDF
3. User dapat mengakses riwayat hasil pengetesan melalui web
4. Admin dapat mengelola semua data pengetesan dan laporan

## 4. Key Features

### 4.1 Fitur Manajemen Hasil Pengetesan
- **Parameter Pengetesan yang Ditampilkan:**
    - RPM Mesin (rotations per minute)
    - Kecepatan motor dalam km/h (kilometers per hour)
    - Torsi (torque measurement)
    - Horsepower (HP)
    - AFR - Air Fuel Ratio (opsional)
    - Grafik torsi & HP vs RPM (line chart visualization)

- **Data Management:**
    - Semua hasil pengetesan tercatat dan tersimpan di database
    - Data dapat diakses melalui aplikasi web
    - Record tersimpan sebagai riwayat lengkap semua pengetesan
    - Sistem manajemen data terpusat via web interface

### 4.2 Fitur Visualisasi Data
- Grafik line chart yang menampilkan hubungan HP & Torsi terhadap RPM
- Kemampuan overlay multiple test results (line sebelumnya tetap terlihat)
- Perbandingan visual antar pengetesan untuk analisis performa

### 4.3 Fitur Manajemen Data
- **Record Management:**
    - Setiap pengetesan terecord sebagai list terpisah
    - Riwayat lengkap semua pengetesan
    - Data tersimpan di sistem web

- **Export & Reporting:**
    - Export hasil pengetesan ke format PDF
    - Template laporan yang mencakup semua parameter pengetesan
    - Chart dan grafik dalam laporan PDF

### 4.4 Fitur Web Application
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

## 5. User Experience Requirements
- Interface yang user-friendly untuk semua role (customer, operator, admin, superadmin)
- Responsive web design untuk akses multi-device
- Clear navigation dan workflow yang intuitif
- Error handling dan validasi data yang comprehensive
- Intuitive dashboard dengan role-based access control untuk setiap user role

## 6. Data Management Requirements
- Backup otomatis dan recovery system
- Data retention policy untuk riwayat pengetesan
- Security measures untuk data protection
- Audit trail untuk tracking perubahan data
- Secure database management melalui web interface