# Lapor.in API Endpoints - Thunderclient

## 🚀 Server Running

- **URL**: `http://localhost:3000`
- **Database**: `db_laporin`
- **Port**: `3000`

---

## 📝 Authentication Endpoints

### 1. Register (POST)

**URL**: `POST http://localhost:3000/api/laporin/auth/register`

**Request Body** (JSON):

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response** (200):

```json
{
  "message": "Registrasi Lapor.in berhasil ✅"
}
```

**Error Response** (400):

```json
{
  "message": "Semua field harus diisi ❌"
}
```

---

### 2. Login (POST)

**URL**: `POST http://localhost:3000/api/laporin/auth/login`

**Request Body** (JSON):

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response** (200):

```json
{
  "message": "Login berhasil ke Lapor.in 🚀",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

**Error Response** (404):

```json
{
  "message": "User tidak ditemukan ❌"
}
```

**Error Response** (400):

```json
{
  "message": "Password salah ❌"
}
```

---

## 📋 Catatan

- Pastikan database `db_laporin` sudah dibuat
- Pastikan table `users` sudah ada dengan kolom: `id`, `name`, `email`, `password`, `role`
- JWT Token dikirim di response, simpan untuk akses endpoint yang memerlukan autentikasi
- Password di-hash menggunakan bcrypt dengan salt 10

---

## 🔧 Troubleshooting

Jika mendapat error saat test:

1. Pastikan MySQL running
2. Pastikan database `db_laporin` sudah dibuat
3. Pastikan server jalan: `npm run dev`
4. Check `.env` file sudah benar
