class PhongRepository {
    constructor(db) {
        this.db = db;
    }

    async findAvailable(filters = {}) {
        const params = [];
        const conditions = ["soSVHienTai < sucChua", "trangThai = 'HOAT_DONG'"];

        if (filters.khuNha) {
            conditions.push("khuNha LIKE ?");
            params.push(`%${filters.khuNha}%`);
        }

        if (filters.loaiPhong) {
            conditions.push("loaiPhong = ?");
            params.push(filters.loaiPhong);
        }

        const [rows] = await this.db.execute(
            `SELECT maPhong, khuNha, loaiPhong, sucChua, soSVHienTai, donGia
       FROM PHONG
       WHERE ${conditions.join(" AND ")}
       ORDER BY donGia ASC, maPhong ASC`,
            params,
        );
        return rows;
    }

    async findById(maPhong) {
        const [rows] = await this.db.execute(
            "SELECT * FROM PHONG WHERE maPhong = ?",
            [maPhong],
        );
        return rows[0] || null;
    }

    async lockById(maPhong) {
        const [rows] = await this.db.execute(
            "SELECT * FROM PHONG WHERE maPhong = ? FOR UPDATE",
            [maPhong],
        );
        return rows[0] || null;
    }

    async incrementOccupancy(maPhong) {
        await this.db.execute(
            "UPDATE PHONG SET soSVHienTai = soSVHienTai + 1 WHERE maPhong = ?",
            [maPhong],
        );
    }
}

module.exports = PhongRepository;
