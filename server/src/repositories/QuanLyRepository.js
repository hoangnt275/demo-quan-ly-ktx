class QuanLyRepository {
    constructor(db) {
        this.db = db;
    }

    async findById(maQL) {
        const [rows] = await this.db.execute(
            "SELECT * FROM QUANLY WHERE maQL = ?",
            [maQL],
        );
        return rows[0] || null;
    }
}

module.exports = QuanLyRepository;
