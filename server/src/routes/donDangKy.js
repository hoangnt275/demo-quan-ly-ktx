const express = require("express");
const { z } = require("zod");
const validate = require("../middlewares/validate");
const { auth } = require("../middlewares/auth");
const donDangKyController = require("../controllers/donDangKyController");

const querySchema = z.object({
    trangThai: z.enum(["CHO_DUYET", "DA_XEP", "TU_CHOI"]).optional(),
});

const paramsSchema = z.object({
    maDon: z.coerce.number().int().positive("Mã đơn không hợp lệ"),
});

module.exports = function donDangKyRoutes(container) {
    const router = express.Router();
    const controller = donDangKyController(container);

    router.get(
        "/",
        auth("QUANLY"),
        validate(querySchema, "query"),
        controller.danhSach,
    );
    router.get(
        "/:maDon",
        auth("QUANLY"),
        validate(paramsSchema, "params"),
        controller.chiTiet,
    );
    return router;
};
