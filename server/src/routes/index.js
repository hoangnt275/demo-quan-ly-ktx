const express = require("express");
const authRoutes = require("./auth");
const phongRoutes = require("./phong");
const dangKyRoutes = require("./dangKy");
const donDangKyRoutes = require("./donDangKy");
const xepPhongRoutes = require("./xepPhong");
const hoaDonRoutes = require("./hoaDon");
const thanhToanRoutes = require("./thanhToan");

module.exports = function createRoutes(container) {
    const router = express.Router();

    router.use("/auth", authRoutes(container));
    router.use("/phong", phongRoutes(container));
    router.use("/dang-ky", dangKyRoutes(container));
    router.use("/don-dang-ky", donDangKyRoutes(container));
    router.use("/xep-phong", xepPhongRoutes(container));
    router.use("/hoa-don", hoaDonRoutes(container));
    router.use("/thanh-toan", thanhToanRoutes(container));

    return router;
};
