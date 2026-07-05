const express = require("express");
const { z } = require("zod");
const validate = require("../middlewares/validate");
const { auth } = require("../middlewares/auth");
const phongController = require("../controllers/phongController");

const querySchema = z.object({
    khuNha: z.string().optional(),
    loaiPhong: z.enum(["P4", "P6", "P8"]).optional(),
});

module.exports = function phongRoutes(container) {
    const router = express.Router();
    const controller = phongController(container);

    router.get(
        "/trong",
        auth("SINHVIEN"),
        validate(querySchema, "query"),
        controller.phongTrong,
    );
    return router;
};
