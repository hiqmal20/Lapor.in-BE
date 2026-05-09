import db from "../database.js";

// ================= GET ALL CATEGORIES =================
export const getAllCategories = async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT * FROM categories ORDER BY id ASC"
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= GET CATEGORY BY ID =================
export const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(
      "SELECT * FROM categories WHERE id = ?",
      [id]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "Kategori tidak ditemukan" });

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= CREATE CATEGORY =================
export const createCategory = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name)
      return res.status(400).json({ message: "Nama kategori wajib diisi" });

    // cek duplikat
    const [existing] = await db.execute(
      "SELECT * FROM categories WHERE name = ?",
      [name]
    );

    if (existing.length > 0)
      return res.status(400).json({ message: "Kategori sudah ada" });

    const [result] = await db.execute(
      "INSERT INTO categories (name) VALUES (?)",
      [name]
    );

    res.status(201).json({
      message: "Kategori berhasil dibuat",
      category: {
        id: result.insertId,
        name,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= UPDATE CATEGORY =================
export const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name)
      return res.status(400).json({ message: "Nama kategori wajib diisi" });

    const [rows] = await db.execute(
      "SELECT * FROM categories WHERE id = ?",
      [id]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "Kategori tidak ditemukan" });

    await db.execute(
      "UPDATE categories SET name = ? WHERE id = ?",
      [name, id]
    );

    res.json({
      message: "Kategori berhasil diupdate",
      category: {
        id: parseInt(id),
        name,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= DELETE CATEGORY =================
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(
      "SELECT * FROM categories WHERE id = ?",
      [id]
    );

    if (rows.length === 0)
      return res.status(404).json({ message: "Kategori tidak ditemukan" });

    await db.execute("DELETE FROM categories WHERE id = ?", [id]);

    res.json({ message: "Kategori berhasil dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};