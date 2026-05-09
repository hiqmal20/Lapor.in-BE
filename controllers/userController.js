    import db from "../database.js";
import bcrypt from "bcrypt";

// ================= GET ALL USERS =================
export const getAllUsers = async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC"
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
      "SELECT id, name, email, role, created_at FROM users WHERE id = ?",
      [id]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan" });

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= CREATE USER =================
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "Semua field wajib diisi" });

    const allowedRoles = ["user", "admin", "super_admin"];
    if (role && !allowedRoles.includes(role))
      return res.status(400).json({ message: "Role tidak valid" });

    const [existingUser] = await db.execute(
      "SELECT * FROM users WHERE email = ?",
      [email]
    );

    if (existingUser.length > 0)
      return res.status(400).json({ message: "Email sudah digunakan" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.execute(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, role || "user"]
    );

    res.status(201).json({
      message: "User berhasil dibuat",
      user: {
        id: result.insertId,
        name,
        email,
        role: role || "user",
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= UPDATE USER =================
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, role } = req.body;

    const [rows] = await db.execute("SELECT * FROM users WHERE id = ?", [id]);

    if (rows.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan" });

    const allowedRoles = ["user", "admin", "super_admin"];
    if (role && !allowedRoles.includes(role))
      return res.status(400).json({ message: "Role tidak valid" });

    const updatedName = name || rows[0].name;
    const updatedEmail = email || rows[0].email;
    const updatedRole = role || rows[0].role;
    const updatedPassword = password
      ? await bcrypt.hash(password, 10)
      : rows[0].password;

    await db.execute(
      "UPDATE users SET name = ?, email = ?, password = ?, role = ? WHERE id = ?",
      [updatedName, updatedEmail, updatedPassword, updatedRole, id]
    );

    res.json({
      message: "User berhasil diupdate",
      user: {
        id: parseInt(id),
        name: updatedName,
        email: updatedEmail,
        role: updatedRole,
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

    // cegah super_admin hapus dirinya sendiri
    if (parseInt(id) === req.user.id)
      return res.status(400).json({ message: "Tidak bisa menghapus akun sendiri" });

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