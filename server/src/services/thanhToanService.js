const { AppError } = require("../middlewares/auth");

class ThanhToanService {
    constructor({ unitOfWork, paymentGateway }) {
        this.unitOfWork = unitOfWork;
        this.paymentGateway = paymentGateway;
    }

    async khoiTaoThanhToan(mssv, maHD) {
        return this.unitOfWork.run(async ({ hoaDonRepository }) => {
            const hoaDon = await hoaDonRepository.findByIdForUpdate(maHD);
            if (!hoaDon || hoaDon.mssv !== mssv) {
                throw new AppError(404, "Không tìm thấy hóa đơn");
            }

            // UC005 máy trạng thái: DA_TT không cho khởi tạo thanh toán lại.
            if (hoaDon.trangThaiTT === "DA_TT") {
                throw new AppError(409, "Hóa đơn đã được thanh toán");
            }

            if (!["CHUA_TT", "QUA_HAN"].includes(hoaDon.trangThaiTT)) {
                throw new AppError(409, "Hóa đơn đang được xử lý");
            }

            // UC005 máy trạng thái: CHUA_TT|QUA_HAN --KHOI_TAO_TT--> DANG_XU_LY.
            await hoaDonRepository.updatePaymentStatus(maHD, "DANG_XU_LY");
            return this.paymentGateway.taoUrlThanhToan({ maHD });
        });
    }

    async callback({ maHD, ketQua, maGiaoDich, chuKy }) {
        if (
            !this.paymentGateway.kiemTraChuKy({
                maHD,
                ketQua,
                maGiaoDich,
                chuKy,
            })
        ) {
            throw new AppError(400, "Chữ ký thanh toán không hợp lệ");
        }

        return this.unitOfWork.run(async ({ hoaDonRepository }) => {
            const existingPayment =
                await hoaDonRepository.findPaymentByTransaction(maGiaoDich);
            const hoaDon = await hoaDonRepository.findByIdForUpdate(maHD);

            if (!hoaDon) {
                throw new AppError(404, "Không tìm thấy hóa đơn");
            }

            // UC005 idempotent: giao dịch đã ghi hoặc hóa đơn đã gạch nợ thì trả trạng thái hiện tại.
            if (existingPayment || hoaDon.trangThaiTT === "DA_TT") {
                return { maHD, trangThaiTT: hoaDon.trangThaiTT };
            }

            await hoaDonRepository.createPayment({
                maHD,
                soTien: hoaDon.tongTien,
                ketQua,
                maGiaoDich,
            });

            const nextStatus = ketQua === "SUCCESS" ? "DA_TT" : "CHUA_TT";
            // UC005 máy trạng thái: callback thành công gạch nợ, thất bại quay về CHUA_TT.
            await hoaDonRepository.updatePaymentStatus(maHD, nextStatus);
            return { maHD, trangThaiTT: nextStatus };
        });
    }
}

module.exports = ThanhToanService;
