# Lapor.in Backend API 🚀

Backend API untuk aplikasi Lapor.in menggunakan Node.js, Express.js, dan MySQL.

## 📁 Struktur Project

```
lapor.in/
├── src/
│   ├── config/
│   │   └── database.js          # Konfigurasi database MySQL
│   ├── controllers/
│   │   └── authController.js    # Controller untuk autentikasi
│   ├── middlewares/
│   │   ├── authMiddleware.js    # Middleware autentikasi JWT
│   │   └── roleMiddleware.js    # Middleware untuk role-based access
│   ├── routes/
│   │   └── authRoutes.js        # Routes untuk autentikasi
│   └── app.js                   # Main Express app
├── database/
│   └── setup.sql                # SQL script untuk setup database
├── docs/
│   └── API_ENDPOINTS.md         # Dokumentasi API endpoints
├── .env                         # Environment variables
├── .gitignore                   # Git ignore rules
├── index.js                     # Entry point aplikasi
├── package.json                 # Dependencies dan scripts
└── README.md                    # Dokumentasi project
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

Copy `.env` file dan sesuaikan konfigurasi:

```env
PORT=3000
JWT_SECRET=laporin_secret_key
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=db_laporin
DB_PORT=3306
```

### 3. Setup Database

Jalankan SQL script di MySQL:

```sql
-- Jalankan file database/setup.sql
```

### 4. Run Development Server

```bash
npm run dev
```

Server akan berjalan di `http://localhost:3000`

## 📝 API Endpoints

Lihat dokumentasi lengkap di [`docs/API_ENDPOINTS.md`](docs/API_ENDPOINTS.md)

### Authentication

- `POST /api/laporin/auth/register` - Registrasi user baru
- `POST /api/laporin/auth/login` - Login user

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Token)
- **Password Hashing**: bcrypt
- **Development**: nodemon

## 📋 Scripts

```bash
npm run dev      # Jalankan development server dengan nodemon
npm start        # Jalankan production server
npm test         # Jalankan tests (belum diimplementasi)
```

## 🔧 Environment Variables

| Variable     | Description          | Default    |
| ------------ | -------------------- | ---------- |
| `PORT`       | Port server          | 3000       |
| `JWT_SECRET` | Secret key untuk JWT | -          |
| `DB_HOST`    | Host database MySQL  | localhost  |
| `DB_USER`    | Username database    | root       |
| `DB_PASS`    | Password database    | (empty)    |
| `DB_NAME`    | Nama database        | db_laporin |
| `DB_PORT`    | Port database        | 3306       |

## 📚 Dependencies

### Production

- `express` - Web framework
- `mysql2` - MySQL client
- `bcrypt` - Password hashing
- `jsonwebtoken` - JWT authentication
- `cors` - Cross-origin resource sharing
- `dotenv` - Environment variables

### Development

- `nodemon` - Auto-restart development server

## 🤝 Contributing

1. Fork repository
2. Buat feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## 📄 License

This project is licensed under the ISC License.
