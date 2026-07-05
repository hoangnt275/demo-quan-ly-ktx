const pool = require("./db");
const UnitOfWork = require("./repositories/UnitOfWork");
const SinhVienRepository = require("./repositories/SinhVienRepository");
const QuanLyRepository = require("./repositories/QuanLyRepository");
const PhongRepository = require("./repositories/PhongRepository");
const DonDangKyRepository = require("./repositories/DonDangKyRepository");
const HoaDonRepository = require("./repositories/HoaDonRepository");
const AuthService = require("./services/authService");
const DangKyService = require("./services/dangKyService");
const XepPhongService = require("./services/xepPhongService");
const HoaDonService = require("./services/hoaDonService");
const ThanhToanService = require("./services/thanhToanService");
const paymentGateway = require("./services/paymentGateway");

const repositories = {
    sinhVienRepository: new SinhVienRepository(pool),
    quanLyRepository: new QuanLyRepository(pool),
    phongRepository: new PhongRepository(pool),
    donDangKyRepository: new DonDangKyRepository(pool),
    hoaDonRepository: new HoaDonRepository(pool),
};

const unitOfWork = new UnitOfWork(pool);

module.exports = {
    ...repositories,
    unitOfWork,
    authService: new AuthService(repositories),
    dangKyService: new DangKyService(repositories),
    xepPhongService: new XepPhongService({ unitOfWork }),
    hoaDonService: new HoaDonService(repositories),
    thanhToanService: new ThanhToanService({ unitOfWork, paymentGateway }),
};
