class HoaDonRepository {
    constructor(db) {
        this.db = db;
    }

    async create(data) {
        const [result] = await this.db.execute(
            `INSERT INTO HOADON
       (mssv, maPhong, ky, tienPhong, chiSoDienCu, chiSoDienMoi, donGiaDien,
        chiSoNuocCu, chiSoNuocMoi, donGiaNuoc, phiDichVu, tongTien, trangThaiTT, hanThanhToan)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'CHUA_TT', ?)`,
            [
                data.mssv,
                data.maPhong,
                data.ky,
                data.tienPhong,
                data.chiSoDienCu,
                data.chiSoDienMoi,
                data.donGiaDien,
                data.chiSoNuocCu,
                data.chiSoNuocMoi,
                data.donGiaNuoc,
                data.phiDichVu,
                data.tongTien,
                data.hanThanhToan,
            ],
        );
        return result.insertId;
    }

    async findUnpaidByStudent(mssv) {
        const [rows] = await this.db.execute(
            "SELECT * FROM HOADON WHERE mssv = ? AND trangThaiTT IN ('CHUA_TT','DANG_XU_LY','QUA_HAN') ORDER BY hanThanhToan ASC",
            [mssv],
        );
        return rows;
    }

    async findById(maHD) {
        const [rows] = await this.db.execute(
            "SELECT * FROM HOADON WHERE maHD = ?",
            [maHD],
        );
        return rows[0] || null;
    }

    async findByIdForUpdate(maHD) {
        const [rows] = await this.db.execute(
            "SELECT * FROM HOADON WHERE maHD = ? FOR UPDATE",
            [maHD],
        );
        return rows[0] || null;
    }

    async updatePaymentStatus(maHD, trangThaiTT) {
        await this.db.execute(
            "UPDATE HOADON SET trangThaiTT = ? WHERE maHD = ?",
            [trangThaiTT, maHD],
        );
    }

    async findPaymentByTransaction(maGiaoDich) {
        const [rows] = await this.db.execute(
            "SELECT * FROM THANHTOAN WHERE maGiaoDich = ?",
            [maGiaoDich],
        );
        return rows[0] || null;
    }

    async createPayment({ maHD, soTien, ketQua, maGiaoDich }) {
        const [result] = await this.db.execute(
            "INSERT INTO THANHTOAN (maHD, soTien, ketQua, maGiaoDich) VALUES (?, ?, ?, ?)",
            [maHD, soTien, ketQua, maGiaoDich],
        );
        return result.insertId;
    }
}

module.exports = HoaDonRepository;
