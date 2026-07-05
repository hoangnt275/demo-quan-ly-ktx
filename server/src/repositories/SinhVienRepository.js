class SinhVienRepository {
    constructor(db) {
        this.db = db;
    }

    async findById(mssv) {
        const [rows] = await this.db.execute(
            "SELECT * FROM SINHVIEN WHERE mssv = ?",
            [mssv],
        );
        return rows[0] || null;
    }
}

module.exports = SinhVienRepository;
