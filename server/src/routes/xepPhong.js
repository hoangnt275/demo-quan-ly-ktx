const express = require("express");
const { z } = require("zod");
const validate = require("../middlewares/validate");
const { auth } = require("../middlewares/auth");
const xepPhongController = require("../controllers/xepPhongController");

const schema = z.object({
    maDon: z.coerce.number().int().positive("Mã đơn không hợp lệ"),
    maPhong: z.string().min(1, "Mã phòng là bắt buộc"),
});

module.exports = function xepPhongRoutes(container) {
    const router = express.Router();
    const controller = xepPhongController(container);

    router.post("/", auth("QUANLY"), validate(schema), controller.xepPhong);
    return router;
};
