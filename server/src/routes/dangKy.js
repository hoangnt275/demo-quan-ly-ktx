const express = require("express");
const { z } = require("zod");
const validate = require("../middlewares/validate");
const { auth } = require("../middlewares/auth");
const dangKyController = require("../controllers/dangKyController");

const dangKySchema = z.object({
    maPhong: z.string().min(1, "Mã phòng là bắt buộc"),
    nguyenVong: z.string().max(255).optional(),
});

module.exports = function dangKyRoutes(container) {
    const router = express.Router();
    const controller = dangKyController(container);

    router.post(
        "/",
        auth("SINHVIEN"),
        validate(dangKySchema),
        controller.dangKy,
    );
    router.get("/cua-toi", auth("SINHVIEN"), controller.cuaToi);
    return router;
};
