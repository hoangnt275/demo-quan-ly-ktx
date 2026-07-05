class DonDangKyRepository {
    constructor(db) {
        this.db = db;
    }

    async findPendingByStudent(mssv) {
        const [rows] = await this.db.execute(
            "SELECT * FROM DON_DANGKY WHERE mssv = ? AND trangThai = 'CHO_DUYET' LIMIT 1",
            [mssv],
        );
        return rows[0] || null;
    }

    async create({ mssv, maPhong, nguyenVong }) {
        const [result] = await this.db.execute(
            "INSERT INTO DON_DANGKY (mssv, maPhong, nguyenVong, trangThai) VALUES (?, ?, ?, 'CHO_DUYET')",
            [mssv, maPhong, nguyenVong || null],
        );
        return result.insertId;
    }

    async findByStudent(mssv) {
        const [rows] = await this.db.execute(
            `SELECT d.maDon, d.maPhong, p.khuNha, p.loaiPhong, d.nguyenVong, d.trangThai, d.ngayTao
       FROM DON_DANGKY d
       JOIN PHONG p ON p.maPhong = d.maPhong
       WHERE d.mssv = ?
       ORDER BY d.ngayTao DESC`,
            [mssv],
        );
        return rows;
    }

    async findByStatus(trangThai = "CHO_DUYET") {
        const [rows] = await this.db.execute(
            `SELECT d.maDon, d.mssv, sv.hoTen, d.maPhong, p.khuNha, p.loaiPhong, d.nguyenVong, d.trangThai, d.ngayTao
       FROM DON_DANGKY d
       JOIN SINHVIEN sv ON sv.mssv = d.mssv
       JOIN PHONG p ON p.maPhong = d.maPhong
       WHERE d.trangThai = ?
       ORDER BY d.ngayTao ASC`,
            [trangThai],
        );
        return rows;
    }

    async findDetailById(maDon) {
        const [rows] = await this.db.execute(
            `SELECT d.*, sv.hoTen, sv.email, sv.gioiTinh, sv.soDienThoai, sv.noKyLuat,
              p.khuNha, p.loaiPhong, p.sucChua, p.soSVHienTai, p.donGia, p.trangThai AS trangThaiPhong
       FROM DON_DANGKY d
       JOIN SINHVIEN sv ON sv.mssv = d.mssv
       JOIN PHONG p ON p.maPhong = d.maPhong
       WHERE d.maDon = ?`,
            [maDon],
        );
        return rows[0] || null;
    }

    async findById(maDon) {
        const [rows] = await this.db.execute(
            "SELECT * FROM DON_DANGKY WHERE maDon = ?",
            [maDon],
        );
        return rows[0] || null;
    }

    async updateStatus(maDon, trangThai) {
        await this.db.execute(
            "UPDATE DON_DANGKY SET trangThai = ? WHERE maDon = ?",
            [trangThai, maDon],
        );
    }
}

module.exports = DonDangKyRepository;
