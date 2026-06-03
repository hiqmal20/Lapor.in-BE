import db from "../database.js";
import bcrypt from "bcrypt";

// ================= GET ALL USERS =================
export const getAllUsers = async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT id, name, email, role, is_on_duty, created_at FROM users ORDER BY created_at DESC",
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= GET USER BY ID =================
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(
      "SELECT id, name, email, role, is_on_duty, created_at FROM users WHERE id = ?",
      [id],
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan" });

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= CREATE USER (FIXED FOR ADMIN DUTY) =================
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "Semua field wajib diisi" });

    const allowedRoles = ["user", "admin", "super_admin", "superadmin"];
    if (role && !allowedRoles.includes(role))
      return res.status(400).json({ message: "Role tidak valid" });

    const [existingUser] = await db.execute(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );

    if (existingUser.length > 0)
      return res.status(400).json({ message: "Email sudah digunakan" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const finalRole = role || "user";

    // FIX: Jika role yang dipilih adalah admin, paksa is_on_duty berangka 0 murni (bukan NULL)
    const isOnDuty = finalRole === "admin" ? 0 : 0;

    const [result] = await db.execute(
      "INSERT INTO users (name, email, password, role, is_on_duty) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashedPassword, finalRole, isOnDuty],
    );

    res.status(201).json({
      message: "User berhasil dibuat",
      user: {
        id: result.insertId,
        name,
        email,
        role: finalRole,
        is_on_duty: isOnDuty
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= UPDATE USER / ROLE (FIXED FOR ADMIN DUTY) =================
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, role } = req.body;

    const [rows] = await db.execute("SELECT * FROM users WHERE id = ?", [id]);

    if (rows.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan" });

    const allowedRoles = ["user", "admin", "super_admin", "superadmin"];
    if (role && !allowedRoles.includes(role))
      return res.status(400).json({ message: "Role tidak valid" });

    const updatedName = name || rows[0].name;
    const updatedEmail = email || rows[0].email;
    const updatedRole = role || rows[0].role;
    const updatedPassword = password
      ? await bcrypt.hash(password, 10)
      : rows[0].password;

    // FIX: Skenario krusial perubahan role instan (seperti kasus Jack Brown)
    // Jika role diubah menjadi admin atau diturunkan, pastikan status duty bernilai angka aman (0)
    let isOnDuty = rows[0].is_on_duty;
    if (role && role === "admin" && (rows[0].is_on_duty === null || rows[0].is_on_duty === undefined)) {
      isOnDuty = 0;
    }

    await db.execute(
      "UPDATE users SET name = ?, email = ?, password = ?, role = ?, is_on_duty = ? WHERE id = ?",
      [updatedName, updatedEmail, updatedPassword, updatedRole, isOnDuty !== null ? isOnDuty : 0, id],
    );

    res.json({
      message: "User berhasil diupdate",
      user: {
        id: parseInt(id),
        name: updatedName,
        email: updatedEmail,
        role: updatedRole,
        is_on_duty: isOnDuty !== null ? isOnDuty : 0
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= DELETE USER =================
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (parseInt(id) === req.user.id)
      return res
        .status(400)
        .json({ message: "Tidak bisa menghapus akun sendiri" });

    const [rows] = await db.execute("SELECT * FROM users WHERE id = ?", [id]);

    if (rows.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan" });

    await db.execute("DELETE FROM users WHERE id = ?", [id]);

    res.json({ message: "User berhasil dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= TOGGLE DUTY STATUS =================
export const toggleDutyStatus = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query("SELECT is_on_duty FROM users WHERE id = ?", [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ message: "Admin tidak ditemukan" });
    }

    const currentStatus = rows[0].is_on_duty;
    // Jika kondisi awal data bawaan NULL / kotor, otomatis balikkan ke arah aktif (1)
    const newStatus = currentStatus === 1 ? 0 : 1;
    
    await db.query("UPDATE users SET is_on_duty = ? WHERE id = ?", [newStatus, id]);
    
    res.json({ success: true, is_on_duty: newStatus, message: "Status berhasil diubah" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Gagal update status" });
  }
};

// ================= GET MY PROFILE =================
export const getMyProfile = async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT id, name, email, role, phone, address, is_on_duty FROM users WHERE id = ?",
      [req.user.id]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan" });

console.log ("GET MY PROFILE - User Data:", rows[0]); // Debug log untuk memastikan data yang diambil


    res.json({ success: true, ...rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};