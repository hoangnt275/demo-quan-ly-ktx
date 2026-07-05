const express = require("express");
const { z } = require("zod");
const validate = require("../middlewares/validate");
const authController = require("../controllers/authController");

const loginSchema = z.object({
    taiKhoan: z.string().min(1, "Tài khoản là bắt buộc"),
    matKhau: z.string().min(1, "Mật khẩu là bắt buộc"),
});

module.exports = function authRoutes(container) {
    const router = express.Router();
    const controller = authController(container);

    router.post("/login", validate(loginSchema), controller.login);
    return router;
};
