const express = require("express");
const { z } = require("zod");
const validate = require("../middlewares/validate");
const { auth } = require("../middlewares/auth");
const thanhToanController = require("../controllers/thanhToanController");

const paramsSchema = z.object({
    maHD: z.coerce.number().int().positive("Mã hóa đơn không hợp lệ"),
});

const callbackSchema = z.object({
    maHD: z.coerce.number().int().positive(),
    ketQua: z.enum(["SUCCESS", "FAILED"]),
    maGiaoDich: z.string().min(1),
    chuKy: z.string().min(1),
});

module.exports = function thanhToanRoutes(container) {
    const router = express.Router();
    const controller = thanhToanController(container);

    router.post("/callback", validate(callbackSchema), controller.callback);
    router.post(
        "/:maHD",
        auth("SINHVIEN"),
        validate(paramsSchema, "params"),
        controller.khoiTao,
    );
    return router;
};
