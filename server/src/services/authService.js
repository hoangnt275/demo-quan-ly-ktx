const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { config } = require("../config");
const { AppError } = require("../middlewares/auth");

class AuthService {
    constructor({ sinhVienRepository, quanLyRepository }) {
        this.sinhVienRepository = sinhVienRepository;
        this.quanLyRepository = quanLyRepository;
    }

    async login({ taiKhoan, matKhau }) {
        const id = taiKhoan.trim();
        let user = await this.sinhVienRepository.findById(id);
        let role = "SINHVIEN";
        let passwordHash = user?.matKhau;

        if (!user) {
            user = await this.quanLyRepository.findById(id);
            role = "QUANLY";
            passwordHash = user?.matKhau;
        }

        if (!user || !(await bcrypt.compare(matKhau, passwordHash))) {
            throw new AppError(401, "Sai tài khoản hoặc mật khẩu");
        }

        const token = jwt.sign({ id, role }, config.jwtSecret, {
            expiresIn: "8h",
        });
        return { token, role, hoTen: user.hoTen, id };
    }
}

module.exports = AuthService;
