class PhanPhongRepository {
    constructor(db) {
        this.db = db;
    }

    async create({ mssv, maPhong, maQL }) {
        const [result] = await this.db.execute(
            "INSERT INTO PHAN_PHONG (mssv, maPhong, maQL, trangThai) VALUES (?, ?, ?, 'DANG_O')",
            [mssv, maPhong, maQL],
        );
        return result.insertId;
    }
}

module.exports = PhanPhongRepository;
