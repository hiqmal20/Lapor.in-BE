import db from "../database.js";

// ================= GET ALL LAPORAN =================
export const getAllLaporan = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT l.*, u.name AS user_name, c.name AS category_name
      FROM laporan l
      JOIN users u ON l.user_id = u.id
      LEFT JOIN categories c ON l.category_id = c.id
      ORDER BY l.created_at DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= GET LAPORAN BY ID =================
export const getLaporanById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(`
      SELECT l.*, u.name AS user_name, c.name AS category_name
      FROM laporan l
      JOIN users u ON l.user_id = u.id
      LEFT JOIN categories c ON l.category_id = c.id
      WHERE l.id = ?
    `, [id]);

    if (rows.length === 0)
      return res.status(404).json({ message: "Laporan tidak ditemukan" });

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= GET LAPORAN MILIK SENDIRI =================
export const getMyLaporan = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT l.*, c.name AS category_name
      FROM laporan l
      LEFT JOIN categories c ON l.category_id = c.id
      WHERE l.user_id = ?
      ORDER BY l.created_at DESC
    `, [req.user.id]);

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= CREATE LAPORAN =================
export const createLaporan = async (req, res) => {
  try {
    const { title, description, category_id } = req.body;
    const image = req.file ? req.file.filename : null;

    if (!title || !description)
      return res.status(400).json({ message: "Title dan deskripsi wajib diisi" });

    const [result] = await db.execute(
      "INSERT INTO laporan (user_id, category_id, title, description, image) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, category_id || null, title, description, image]
    );

    res.status(201).json({
      message: "Laporan berhasil dibuat",
      laporan_id: result.insertId,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= UPDATE STATUS LAPORAN (admin) =================
export const updateStatusLaporan = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatus = ["pending", "approved", "rejected"];
    if (!allowedStatus.includes(status))
      return res.status(400).json({ message: "Status tidak valid" });

    const [result] = await db.execute(
      "UPDATE laporan SET status = ? WHERE id = ?",
      [status, id]
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Laporan tidak ditemukan" });

    res.json({ message: `Status laporan diubah menjadi ${status}` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= DELETE LAPORAN =================
export const deleteLaporan = async (req, res) => {
  try {
    const { id } = req.params;

    // cek apakah laporan milik user atau admin/super_admin
    const [rows] = await db.execute("SELECT * FROM laporan WHERE id = ?", [id]);

    if (rows.length === 0)
      return res.status(404).json({ message: "Laporan tidak ditemukan" });

    const laporan = rows[0];
    const isOwner = laporan.user_id === req.user.id;
    const isAdminOrAbove = ["admin", "super_admin"].includes(req.user.role);

    if (!isOwner && !isAdminOrAbove)
      return res.status(403).json({ message: "Tidak boleh menghapus laporan orang lain" });

    await db.execute("DELETE FROM laporan WHERE id = ?", [id]);

    res.json({ message: "Laporan berhasil dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};