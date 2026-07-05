const express = require("express");
const { z } = require("zod");
const validate = require("../middlewares/validate");
const { auth } = require("../middlewares/auth");
const hoaDonController = require("../controllers/hoaDonController");

const positiveInt = z.coerce.number().int().nonnegative();
const lapHoaDonSchema = z.object({
    maPhong: z.string().min(1),
    mssv: z.string().min(1),
    ky: z.string().regex(/^\d{4}-\d{2}$/, "Kỳ phải có dạng YYYY-MM"),
    tienPhong: positiveInt,
    chiSoDienCu: positiveInt,
    chiSoDienMoi: positiveInt,
    donGiaDien: positiveInt,
    chiSoNuocCu: positiveInt,
    chiSoNuocMoi: positiveInt,
    donGiaNuoc: positiveInt,
    phiDichVu: positiveInt.optional(),
});

module.exports = function hoaDonRoutes(container) {
    const router = express.Router();
    const controller = hoaDonController(container);

    router.post(
        "/",
        auth("QUANLY"),
        validate(lapHoaDonSchema),
        controller.lapHoaDon,
    );
    router.get("/chua-thanh-toan", auth("SINHVIEN"), controller.chuaThanhToan);
    return router;
};
