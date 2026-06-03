import db from "../database.js";

// =================================================================
// 1. GET ALL LAPORAN (UNTUK MANAGE REPORTS - GLOBAL)
// =================================================================
export const getAllLaporan = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT 
        laporan.*, 
        categories.name as category_name,
        users.name as user_name,
        admins.name as admin_name
      FROM laporan 
      LEFT JOIN categories ON laporan.category_id = categories.id
      LEFT JOIN users ON laporan.user_id = users.id
      LEFT JOIN users admins ON laporan.admin_id = admins.id
      ORDER BY laporan.created_at DESC
    `);
    res.json({ data: rows });
  } catch (error) {
    console.error("Error getAllLaporan:", error);
    res.status(500).json({ message: "Gagal mengambil semua data laporan." });
  }
};

// =================================================================
// 2. GET LAPORAN BY ID (DETAIL LAPORAN)
// =================================================================
export const getLaporanById = async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.execute(`
      SELECT 
        laporan.*, 
        categories.name as category_name,
        users.name as user_name,
        admins.name as admin_name
      FROM laporan 
      LEFT JOIN categories ON laporan.category_id = categories.id 
      LEFT JOIN users ON laporan.user_id = users.id
      LEFT JOIN users admins ON laporan.admin_id = admins.id
      WHERE laporan.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Laporan tidak ditemukan." });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error("Error getLaporanById:", error);
    res.status(500).json({ message: "Gagal mengambil detail laporan." });
  }
};

// =================================================================
// 3. GET MY LAPORAN (UNTUK CITIZEN / USER BIASA)
// =================================================================
export const getMyLaporan = async (req, res) => {
  const userId = req.user.id;
  try {
    const [rows] = await db.execute(`
      SELECT 
        laporan.*, 
        categories.name as category_name,
        users.name as user_name,
        admins.name as admin_name
      FROM laporan 
      LEFT JOIN categories ON laporan.category_id = categories.id 
      LEFT JOIN users ON laporan.user_id = users.id
      LEFT JOIN users admins ON laporan.admin_id = admins.id
      WHERE laporan.user_id = ?
      ORDER BY laporan.created_at DESC
    `, [userId]);
    res.json({ data: rows });
  } catch (error) {
    console.error("Error getMyLaporan:", error);
    res.status(500).json({ message: "Gagal mengambil data laporan Anda." });
  }
};

// =================================================================
// 4. GET ADMIN LAPORAN (KHUSUS TUGAS ADMIN YANG SEDANG LOGIN)
// =================================================================
export const getAdminLaporan = async (req, res) => {
  const adminId = req.user.id; // Mengunci data hanya untuk admin yang sedang login
  try {
    const [rows] = await db.execute(`
      SELECT 
        laporan.*, 
        categories.name as category_name,
        users.name as user_name,
        admins.name as admin_name
      FROM laporan 
      LEFT JOIN categories ON laporan.category_id = categories.id 
      LEFT JOIN users ON laporan.user_id = users.id
      LEFT JOIN users admins ON laporan.admin_id = admins.id
      WHERE laporan.admin_id = ?
      ORDER BY laporan.created_at DESC
    `, [adminId]);
    
    res.json({ data: rows });
  } catch (error) {
    console.error("Error getAdminLaporan:", error);
    res.status(500).json({ message: "Gagal mengambil data laporan tugas Anda." });
  }
};

// =================================================================
// 5. CREATE LAPORAN (OTOMATIS ASSIGN JIKA ON DUTY, NULL JIKA SEMUA OFF)
// =================================================================
export const createLaporan = async (req, res) => {
  const { title, description, category_id, priority, location } = req.body;
  const userId = req.user.id;
  const image = req.file ? req.file.filename : null;

  try {
    // Cari admin yang STATUSNYA AKTIF (is_on_duty = 1) dengan beban kerja paling ringan
    const [activeAdmins] = await db.execute(`
      SELECT u.id 
      FROM users u
      LEFT JOIN laporan l ON u.id = l.admin_id AND l.status IN ('pending', 'under_review')
      WHERE u.role = 'admin' AND u.is_on_duty = 1
      GROUP BY u.id
      ORDER BY COUNT(l.id) ASC
      LIMIT 1
    `);

    // Sesuai request: Jika ada admin ON DUTY pilih dia, jika semua OFF DUTY set jadi NULL (Available)
    const assignedAdminId = activeAdmins.length > 0 ? activeAdmins[0].id : null;

    const [result] = await db.execute(`
      INSERT INTO laporan (title, description, category_id, priority, location, user_id, image, status, admin_id, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, NOW(), NOW())
    `, [title, description, category_id, priority || 'medium', location, userId, image, assignedAdminId]);

    res.status(201).json({ 
      message: "Laporan berhasil dibuat", 
      id: result.insertId,
      assigned_to: assignedAdminId 
    });
  } catch (error) {
    console.error("Error createLaporan:", error);
    res.status(500).json({ message: "Gagal membuat laporan baru." });
  }
};

// =================================================================
// 6. UPDATE STATUS LAPORAN (REVIEW / APPROVE / REJECT)
// =================================================================
export const updateStatusLaporan = async (req, res) => {
  const { id } = req.params; 
  const { status, admin_note } = req.body;
  const adminId = req.user.id; 
  const adminRole = req.user.role;

  try {
    const [laporan] = await db.execute("SELECT * FROM laporan WHERE id = ?", [id]);
    if (laporan.length === 0) {
      return res.status(404).json({ message: "Laporan tidak ditemukan" });
    }


    const assignedAdminId = laporan[0].admin_id;
    if (assignedAdminId != null && number (assignedAdminId) !== adminId) {
      if (adminRole !== "super_admin" && adminRole !== "superadmin") {
        res.status(403).json(
          { message: "Gagal! Laporan ini sedang ditangani oleh admin lain. Anda tidak berhak mengubah jalannya laporan ini." 

          });
    }}

    const allowedStatus = ["pending", "under_review", "approved", "rejected"];
    if (status && !allowedStatus.includes(status)) {
      return res.status(400).json({ message: "Status tidak valid" });
    }

    const finalStatus = status || laporan[0].status;
    const finalNote = admin_note !== undefined ? admin_note : laporan[0].admin_note;

    const finalAdminId = assignedAdminId || adminId; // Jika belum ada admin yang ditugaskan, set admin_id ke admin yang melakukan update ini

    // Kunci admin_id ke admin yang melakukan update tindakan ini
    await db.execute(
      `UPDATE laporan 
       SET status = ?, admin_note = ?, admin_id = ?, updated_at = NOW() 
       WHERE id = ?`,
      [finalStatus, finalNote, adminId, id]
    );

    res.json({
      message: "Laporan berhasil diperbarui oleh admin",
      data: { id: parseInt(id), status: finalStatus, admin_note: finalNote, admin_id: finalAdminId }
    });
  } catch (error) {
    console.error("Error pada updateStatusLaporan:", error);
    res.status(500).json({ message: "Server error saat memperbarui laporan" });
  }
};  

// =================================================================
// 6B. CLAIM LAPORAN (AMBIL ALIH TUGAS YANG TERSEDIA / AVAILABLE)
// =================================================================
export const claimLaporan = async (req, res) => {
  const { id } = req.params;
  const adminId = req.user.id;
  try {
    const [result] = await db.execute(
      "UPDATE laporan SET admin_id = ?, updated_at = NOW() WHERE id = ?", 
      [adminId, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Laporan tidak ditemukan." });
    }
    res.json({ message: "Laporan berhasil diambil alih oleh Anda." });
  } catch (error) {
    console.error("Error claimLaporan:", error);
    res.status(500).json({ message: "Gagal mengambil tugas laporan." });
  }
};

// =================================================================
// 7. UPDATE LAPORAN (EDIT DATA OLEH USER)
// =================================================================
export const updateLaporan = async (req, res) => {
  const { id } = req.params;
  const { title, description, category_id, priority, location } = req.body;
  const userId = req.user.id;

  try {
    const [check] = await db.execute("SELECT user_id, image FROM laporan WHERE id = ?", [id]);
    if (check.length === 0) return res.status(404).json({ message: "Laporan tidak ditemukan." });
    if (check[0].user_id !== userId) return res.status(403).json({ message: "Anda tidak berhak mengedit laporan ini." });

    let image = check[0].image;
    if (req.file) image = req.file.filename;

    await db.execute(`
      UPDATE laporan 
      SET title = ?, description = ?, category_id = ?, priority = ?, location = ?, image = ?, updated_at = NOW()
      WHERE id = ?
    `, [title, description, category_id, priority, location, image, id]);

    res.json({ message: "Laporan berhasil diperbarui oleh pengguna." });
  } catch (error) {
    console.error("Error updateLaporan:", error);
    res.status(500).json({ message: "Gagal mengubah data laporan." });
  }
};

// =================================================================
// 8. DELETE LAPORAN
// =================================================================
export const deleteLaporan = async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.execute("DELETE FROM laporan WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Laporan tidak ditemukan." });
    }
    res.json({ message: "Laporan berhasil dihapus dari sistem." });
  } catch (error) {
    console.error("Error deleteLaporan:", error);
    res.status(500).json({ message: "Gagal menghapus laporan." });
  }
};

// =================================================================
// 9. GET ALL ADMIN DUTY STATUS (SUPER ADMIN MONITOR)
// =================================================================
export const getAdminDutyStatus = async (req, res) => {
  try {
    const [admins] = await db.execute(`
      SELECT id, name, email, phone, is_on_duty, updated_at 
      FROM users 
      WHERE role = 'admin'
      ORDER BY is_on_duty DESC, name ASC
    `);
    res.json({ data: admins });
  } catch (error) {
    console.error("Error getAdminDutyStatus:", error);
    res.status(500).json({ message: "Gagal mengambil status monitor kerja para admin." });
  }
};