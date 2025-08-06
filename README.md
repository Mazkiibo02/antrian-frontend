# Frontend Sistem Antrian Online

Single-page application untuk menampilkan informasi antrian real-time dan panel admin.

## Fitur

### **Display Antrian (Public)**
- **Tampilan Antrian Saat Ini**: Menampilkan nomor antrian yang sedang dipanggil
- **Daftar Antrian Menunggu**: Menampilkan semua antrian dengan status waiting
- **Update Otomatis**: Data diperbarui setiap 5 detik tanpa refresh halaman
- **Responsif**: Tampilan yang responsif untuk desktop dan mobile
- **Animasi**: Efek visual untuk perubahan data

### **Admin Panel**
- **Login Admin**: Autentikasi admin dengan email dan password
- **Dashboard**: Tampilan kontrol antrian untuk admin
- **Navigasi Antrian**: Tombol "Selanjutnya" dan "Sebelumnya" untuk mengontrol antrian
- **Tambah Antrian**: Form untuk menambah antrian baru
- **Daftar Antrian**: Tabel dengan filter pencarian dan status
- **Logout**: Keluar dari panel admin

## Struktur File

```
frontend/
├── index.html      # Single-page application
├── style.css       # Styling CSS (responsive)
├── app.js          # JavaScript untuk semua fitur
├── README.md       # Dokumentasi ini
├── start_server.bat # Server untuk Windows
└── start_server.sh  # Server untuk Linux/Mac
```

## Cara Menjalankan

1. Pastikan backend Laravel sudah berjalan di `http://localhost:8000`
2. Buka file `index.html` di browser
3. Atau gunakan server lokal sederhana:
   ```bash
   # Windows
   start_server.bat
   
   # Linux/Mac
   chmod +x start_server.sh
   ./start_server.sh
   
   # Manual
   python -m http.server 8080
   # atau
   php -S localhost:8080
   # atau
   npx serve . -p 8080
   ```

## Cara Menggunakan

### **Display Antrian (Public)**
1. Buka halaman web
2. Secara default akan menampilkan halaman "Display Antrian"
3. Data akan update otomatis setiap 5 detik

### **Admin Panel**
1. Klik tombol "Admin Panel" di navigation bar
2. Login dengan email dan password admin
3. Setelah login berhasil, akan muncul dashboard admin
4. Gunakan tombol "Selanjutnya" dan "Sebelumnya" untuk navigasi antrian
5. Tambah antrian baru dengan form yang tersedia
6. Lihat daftar antrian dengan filter pencarian dan status

## API Endpoint

### **Public API (Tidak perlu autentikasi)**
- `GET /api/public/queue/now` - Data antrian yang sedang dipanggil
- `GET /api/public/queue/list` - Daftar antrian yang menunggu

### **Admin API (Perlu autentikasi)**
- `POST /api/admin/login` - Login admin
- `POST /api/admin/logout` - Logout admin
- `GET /api/admin/queues/current` - Antrian saat ini untuk admin
- `POST /api/admin/queues/next` - Panggil antrian berikutnya
- `POST /api/admin/queues/previous` - Kembali ke antrian sebelumnya
- `POST /api/admin/queues` - Tambah antrian baru
- `GET /api/admin/queues` - Daftar antrian dengan filter

## Konfigurasi

Jika backend berjalan di URL yang berbeda, edit file `app.js`:

```javascript
const API_BASE_URL = 'http://your-backend-url/api';
```

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Troubleshooting

### **CORS Error**
Jika muncul error CORS, pastikan backend Laravel sudah dikonfigurasi untuk mengizinkan request dari frontend.

### **Login Admin Gagal**
1. Pastikan ada data admin di database
2. Periksa email dan password yang benar
3. Pastikan backend berjalan dengan benar

### **Data Tidak Muncul**
1. Periksa console browser untuk error
2. Pastikan backend berjalan dan endpoint bisa diakses
3. Periksa URL API di `app.js`

### **Update Tidak Otomatis**
1. Periksa koneksi internet
2. Pastikan tidak ada error di console
3. Refresh halaman untuk restart polling

## Status Antrian

- `waiting` - Antrian menunggu
- `active` - Antrian sedang dipanggil
- `completed` - Antrian selesai
- `cancelled` - Antrian dibatalkan 