const { AppError } = require("../middlewares/auth");

function tinhHanThanhToan(ky) {
    const [year, month] = ky.split("-").map(Number);
    const lastDay = new Date(year, month, 0);
    lastDay.setDate(lastDay.getDate() + 10);
    return lastDay.toISOString().slice(0, 10);
}

class HoaDonService {
    constructor({ hoaDonRepository }) {
        this.hoaDonRepository = hoaDonRepository;
    }

    async lapHoaDon(input) {
        // UC005: chỉ số mới phải lớn hơn hoặc bằng chỉ số cũ trước khi tính tiền.
        if (
            input.chiSoDienMoi < input.chiSoDienCu ||
            input.chiSoNuocMoi < input.chiSoNuocCu
        ) {
            throw new AppError(
                400,
                "Chỉ số mới phải lớn hơn hoặc bằng chỉ số cũ",
            );
        }

        const phiDichVu = input.phiDichVu || 0;
        const tienDien =
            (input.chiSoDienMoi - input.chiSoDienCu) * input.donGiaDien;
        const tienNuoc =
            (input.chiSoNuocMoi - input.chiSoNuocCu) * input.donGiaNuoc;
        const tongTien = input.tienPhong + tienDien + tienNuoc + phiDichVu;

        // UC005: tạo hóa đơn CHUA_TT, hạn thanh toán là cuối kỳ cộng 10 ngày.
        const maHD = await this.hoaDonRepository.create({
            ...input,
            phiDichVu,
            tongTien,
            hanThanhToan: tinhHanThanhToan(input.ky),
        });

        return { maHD, tongTien, trangThaiTT: "CHUA_TT" };
    }

    async hoaDonChuaThanhToan(mssv) {
        return this.hoaDonRepository.findUnpaidByStudent(mssv);
    }
}

module.exports = HoaDonService;
