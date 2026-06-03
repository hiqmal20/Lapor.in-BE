import db from "../database.js";

// ================= GET KOMENTAR BY LAPORAN =================
export const getKomentarByLaporan = async (req, res) => {
  try {
    const { laporan_id } = req.params;

    // cek laporan ada atau tidak
    const [laporan] = await db.execute("SELECT * FROM laporan WHERE id = ?", [
      laporan_id,
    ]);

    if (laporan.length === 0)
      return res.status(404).json({ message: "Laporan tidak ditemukan" });

    const [rows] = await db.execute(
      `
      SELECT c.*, u.name AS user_name
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.laporan_id = ?
      ORDER BY c.created_at ASC
    `,
      [laporan_id],
    );

    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= TAMBAH KOMENTAR =================
export const addKomentar = async (req, res) => {
  try {
    const { laporan_id } = req.params;
    const { comment } = req.body;

    if (!comment)
      return res.status(400).json({ message: "Komentar tidak boleh kosong" });

    // cek laporan ada atau tidak
    const [laporan] = await db.execute("SELECT * FROM laporan WHERE id = ?", [
      laporan_id,
    ]);

    if (laporan.length === 0)
      return res.status(404).json({ message: "Laporan tidak ditemukan" });

    const [result] = await db.execute(
      "INSERT INTO comments (user_id, laporan_id, comment) VALUES (?, ?, ?)",
      [req.user.id, laporan_id, comment],
    );

    res.status(201).json({
      message: "Komentar berhasil ditambahkan",
      comment: {
        id: result.insertId,
        user_id: req.user.id,
        laporan_id: parseInt(laporan_id),
        comment,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ================= DELETE KOMENTAR =================
export const deleteKomentar = async (req, res) => {
  try {
    const { id } = req.params;

    // cek komentar ada atau tidak
    const [comments] = await db.execute("SELECT * FROM comments WHERE id = ?", [
      id,
    ]);

    if (comments.length === 0)
      return res.status(404).json({ message: "Komentar tidak ditemukan" });

    const commentData = comments[0];

    // yang bisa hapus: pemilik komentar, admin, super_admin, atau superadmin
    if (
      commentData.user_id !== req.user.id &&
      req.user.role !== "admin" &&
      req.user.role !== "super_admin" &&
      req.user.role !== "superadmin"
    ) {
      return res.status(403).json({ message: "Akses ditolak" });
    }

    await db.execute("DELETE FROM comments WHERE id = ?", [id]);

    res.json({ message: "Komentar berhasil dihapus" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
