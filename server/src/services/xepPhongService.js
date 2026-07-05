const { AppError } = require("../middlewares/auth");

class XepPhongService {
    constructor({ unitOfWork }) {
        this.unitOfWork = unitOfWork;
    }

    async xepPhong(maQL, { maDon, maPhong }) {
        return this.unitOfWork.run(
            async ({
                donDangKyRepository,
                phongRepository,
                phanPhongRepository,
            }) => {
                const don = await donDangKyRepository.findById(maDon);
                // UC002-1: chỉ xử lý đơn đang chờ duyệt.
                if (!don || don.trangThai !== "CHO_DUYET") {
                    throw new AppError(
                        409,
                        "Đơn không hợp lệ hoặc đã được xử lý",
                    );
                }

                // UC002-2: khóa hàng phòng để tránh hai quản lý xếp vượt sức chứa.
                const phong = await phongRepository.lockById(maPhong);
                if (
                    !phong ||
                    phong.trangThai !== "HOAT_DONG" ||
                    phong.soSVHienTai >= phong.sucChua
                ) {
                    throw new AppError(
                        409,
                        "Phòng đã đầy, vui lòng chọn phòng khác",
                    );
                }

                // UC002-3: cùng transaction thêm phân phòng, tăng sĩ số, cập nhật đơn.
                await phanPhongRepository.create({
                    mssv: don.mssv,
                    maPhong,
                    maQL,
                });
                await phongRepository.incrementOccupancy(maPhong);
                await donDangKyRepository.updateStatus(maDon, "DA_XEP");

                console.log(
                    `[DEMO EMAIL] Da thong bao sinh vien ${don.mssv} duoc xep vao phong ${maPhong}`,
                );
                return { maDon, maPhong, trangThai: "DA_XEP" };
            },
        );
    }
}

module.exports = XepPhongService;
