const SinhVienRepository = require("./SinhVienRepository");
const QuanLyRepository = require("./QuanLyRepository");
const PhongRepository = require("./PhongRepository");
const DonDangKyRepository = require("./DonDangKyRepository");
const PhanPhongRepository = require("./PhanPhongRepository");
const HoaDonRepository = require("./HoaDonRepository");

class UnitOfWork {
    constructor(pool) {
        this.pool = pool;
    }

    async run(work) {
        const connection = await this.pool.getConnection();
        try {
            await connection.beginTransaction();
            const repositories = {
                sinhVienRepository: new SinhVienRepository(connection),
                quanLyRepository: new QuanLyRepository(connection),
                phongRepository: new PhongRepository(connection),
                donDangKyRepository: new DonDangKyRepository(connection),
                phanPhongRepository: new PhanPhongRepository(connection),
                hoaDonRepository: new HoaDonRepository(connection),
            };
            const result = await work(repositories);
            await connection.commit();
            return result;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
}

module.exports = UnitOfWork;
