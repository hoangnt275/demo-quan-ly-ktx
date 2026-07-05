const { isRegistrationOpen } = require("../config");
const { AppError } = require("../middlewares/auth");

class DangKyService {
    constructor({
        sinhVienRepository,
        phongRepository,
        donDangKyRepository,
        isRegistrationOpenFn = isRegistrationOpen,
    }) {
        this.sinhVienRepository = sinhVienRepository;
        this.phongRepository = phongRepository;
        this.donDangKyRepository = donDangKyRepository;
        this.isRegistrationOpen = isRegistrationOpenFn;
    }

    async phongTrong(filters) {
        return this.phongRepository.findAvailable(filters);
    }

    async dangKy(mssv, { maPhong, nguyenVong }) {
        // UC001-3a: ngoài thời gian đăng ký thì chặn tạo đơn.
        if (!this.isRegistrationOpen()) {
            throw new AppError(409, "Cổng đăng ký hiện đang đóng");
        }

        const sinhVien = await this.sinhVienRepository.findById(mssv);
        if (!sinhVien) {
            throw new AppError(
                401,
                "Phiên đăng nhập không hợp lệ hoặc đã hết hạn",
            );
        }

        // UC001-3: sinh viên đang nợ kỷ luật không được đăng ký.
        if (Boolean(sinhVien.noKyLuat)) {
            throw new AppError(
                403,
                "Sinh viên đang bị treo do vi phạm kỷ luật",
            );
        }

        const pending =
            await this.donDangKyRepository.findPendingByStudent(mssv);
        if (pending) {
            throw new AppError(409, "Bạn đã có một đơn đăng ký đang chờ duyệt");
        }

        const phong = await this.phongRepository.findById(maPhong);
        // UC001-5a: phòng không tồn tại, bảo trì hoặc hết chỗ đều yêu cầu chọn phòng khác.
        if (
            !phong ||
            phong.trangThai !== "HOAT_DONG" ||
            phong.soSVHienTai >= phong.sucChua
        ) {
            throw new AppError(409, "Đã hết chỗ ở, vui lòng chọn phòng khác");
        }

        const maDon = await this.donDangKyRepository.create({
            mssv,
            maPhong,
            nguyenVong,
        });
        console.log(
            `[DEMO EMAIL] Da gui email xac nhan dang ky cho ${mssv}, ma don ${maDon}`,
        );
        return { maDon, trangThai: "CHO_DUYET" };
    }

    async donCuaToi(mssv) {
        return this.donDangKyRepository.findByStudent(mssv);
    }
}

module.exports = DangKyService;
