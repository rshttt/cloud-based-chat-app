# cloud-based-chat-app
Aplikasi chatting menggunakan antarmuka website berbasis cloud.

## Rancangan Arsitektur Sistem
Berikut adalah penjelasan lengkap mengenai rancangan arsitektur yang diterapkan menggunakan **Railway** untuk web service dan **Alibaba Cloud** untuk database.

---

### 1. Diagram Arsitektur (Mermaid)

```mermaid
graph LR
    %% Node Definitions
    User(("Client / User<br>(Browser/Mobile)"))
    
    subgraph Railway_Cloud ["Railway PaaS (App Environment)"]
        FE["React Frontend<br>(Vite Static/SPA Host)"]
        BE["Laravel Backend API<br>(PHP 8.4)"]
        WS["Laravel Reverb<br>(Websocket Server)"]
    end
    
    subgraph Alibaba_Cloud ["Alibaba Cloud (Data Environment)"]
        DB[("PolarDB RDS<br>(Managed MySQL/Postgres)")]
    end
    
    subgraph Google_Cloud ["Google Cloud Platform"]
        GCS["Google Cloud Storage<br>(Media & Avatar Assets)"]
    end

    %% Connection Lines
    User -->|1. Akses UI / HTTPS| FE
    User -->|2. Request API / REST HTTPS| BE
    User <-->|3. Real-Time Chat / WebSockets| WS
    
    BE -->|4. Query Data / TCP Port 3306/5432| DB
    BE -->|5. Upload/Retrieve File| GCS
    User -->|6. Load Media Assets Direct| GCS
    
    %% Style adjustments for Nodes
    classDef railway fill:#2b223b,stroke:#e93d82,stroke-width:2px,color:#fff;
    classDef alibaba fill:#ff6a00,stroke:#ff3b00,stroke-width:2px,color:#fff;
    classDef gcp fill:#4285F4,stroke:#34A853,stroke-width:2px,color:#fff;
    classDef client fill:#333,stroke:#666,stroke-width:2px,color:#fff;
    
    class FE,BE,WS railway;
    class DB alibaba;
    class GCS gcp;
    class User client;

    %% Style adjustments for Subgraph Containers to prevent text overlay
    style Railway_Cloud fill:#4b5563,stroke:#e93d82,stroke-width:1px,color:#fff
    style Alibaba_Cloud fill:#4b5563,stroke:#ff6a00,stroke-width:1px,color:#fff
    style Google_Cloud fill:#4b5563,stroke:#4285F4,stroke-width:1px,color:#fff
```

---

### 2. Deskripsi Komponen Arsitektur

#### A. Presentation Layer (Frontend)
*   **Teknologi:** React (Vite) + TypeScript.
*   **Hosting:** **Railway (Static / Web Service)**.
*   **Fungsi:** 
    *   Merender antarmuka pengguna (UI) aplikasi chat secara responsif.
    *   Mengelola state aplikasi di sisi client.
    *   Melakukan koneksi real-time ke WebSocket server menggunakan library `laravel-echo` dan `pusher-js`.

#### B. Application & Real-Time Layer (Backend)
*   **Teknologi:** Laravel 13 (PHP 8.4) & Laravel Reverb.
*   **Hosting:** **Railway (Web Service + Background Workers)**.
*   **Fungsi:**
    *   **REST API:** Menangani autentikasi (Laravel Sanctum), manajemen user, pembuatan room chat, dan bisnis logik lainnya.
    *   **Laravel Reverb:** Server WebSocket bawaan Laravel yang berjalan di background untuk menghantarkan pesan chat secara instan (real-time) tanpa bergantung pada pihak ketiga seperti Pusher.

#### C. Database Layer (Data Store)
*   **Teknologi:** **Alibaba Cloud PolarDB RDS** (MySQL atau PostgreSQL).
*   **Hosting:** Alibaba Cloud.
*   **Fungsi:**
    *   Menyimpan data persisten seperti informasi akun pengguna, riwayat pesan, metadata grup/room chat, dan konfigurasi aplikasi.
    *   Menjamin ketersediaan tinggi (*High Availability*), keamanan data melalui backup otomatis, dan performa tinggi sebagai *Managed Database Service*.

#### D. Storage Layer (Object Storage - Rencana Produksi)
*   **Teknologi:** **Google Cloud Storage (GCS)**.
*   **Status Implementasi:**
    *   **Di Sisi Kode:** Kode program backend Laravel *sudah diimplementasikan* menggunakan paket `spatie/laravel-google-cloud-storage`.
    *   **Di Sisi Infrastruktur:** Akun dan bucket GCS *belum di-setup* (belum aktif). Namun secara sistem, aplikasi sudah siap migrasi ke GCS hanya dengan mengisi kredensial pada `.env`.
*   **Fungsi (Jika GCS Aktif):**
    *   Menyimpan file media, gambar, dokumen, dan foto avatar secara tersentralisasi pada cloud storage agar tidak membebani server aplikasi.

---

### 3. Alur Komunikasi & Aliran Data (Data Flow)

1.  **Akses Aplikasi:** User membuka browser dan mengakses URL frontend yang di-hosting di Railway. Browser mengunduh aset statis (HTML, JS, CSS).
2.  **Autentikasi & API Call:** User login/register. Request dikirim ke Laravel API di Railway melalui protokol HTTPS. Backend memproses data dan memvalidasinya ke **Alibaba Cloud PolarDB RDS**.
3.  **Koneksi Real-time:** Setelah login, client membuka koneksi WebSocket persisten (WSS) ke **Laravel Reverb** (yang juga berjalan di Railway).
4.  **Pengiriman Pesan (Chat Flow):**
    *   User A mengirim pesan melalui REST API ke Laravel Backend.
    *   Laravel menyimpan pesan ke **Alibaba Cloud PolarDB RDS** dan (jika ada lampiran gambar) mengunggahnya ke **GCS** *(saat ini akun GCS belum di-setup)*.
    *   Setelah sukses disimpan, Laravel memicu event broadcast.
    *   **Laravel Reverb** mendorong (push) pesan tersebut secara real-time melalui WebSocket ke User B yang sedang aktif.

---

### 4. Analisis Multi-Cloud (Kelebihan & Solusi Tantangan)

> **Penting:** Bagian ini menunjukkan pemahaman mendalam tentang arsitektur Cloud Computing (Multi-Cloud).

#### 🟢 Kelebihan Desain Ini
1.  **Separation of Concerns:** Beban komputasi aplikasi (Railway) terpisah secara fisik dengan beban penyimpanan data (Alibaba Cloud). Kegagalan pada web server tidak akan merusak integritas database.
2.  **Scalability:** Railway memudahkan auto-scaling backend dan websocket server secara cepat, sementara PolarDB RDS di Alibaba Cloud bisa di-scale up (RAM/CPU) secara independen tanpa downtime.
3.  **Cost Efficiency:** Menggunakan database lokal/development di Railway bisa membatasi resource, sementara memindahkannya ke PolarDB RDS memberikan performa enterprise dengan harga terkontrol.

#### ⚠️ Tantangan Utama & Solusinya
*   **Cross-Cloud Latency (Tantangan Utama):**
    *   *Masalah:* Railway dan Alibaba Cloud adalah provider yang berbeda. Jika container Railway Anda berjalan di region Amerika Serikat (US-West), sedangkan PolarDB RDS Anda berada di Jakarta (ap-southeast-5), setiap query database dari backend ke database akan memakan waktu sekitar **150ms - 200ms**. Hal ini akan membuat aplikasi terasa lambat.
    *   *Solusi:* **Dekatkan Region!** Pastikan Anda men-deploy backend Railway pada region yang terdekat dengan database Alibaba Cloud Anda (misal: Railway Singapore/Tokyo, dan RDS Alibaba Cloud di Singapore/Jakarta).
*   **Database Security (Akses Lintas Cloud):**
    *   *Masalah:* Database diletakkan di Alibaba Cloud, namun harus bisa diakses oleh backend Railway.
    *   *Solusi:* Jangan pernah membuka database ke publik (`0.0.0.0/0`). Gunakan fitur **Whitelisting IP** di Alibaba Cloud RDS untuk hanya menerima koneksi dari IP Static outbound milik Railway, dan aktifkan **SSL/TLS Connection** pada konfigurasi database Laravel (`DB_SSLMODE=require`).
