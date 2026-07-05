module.exports = function donDangKyController(container) {
    return {
        danhSach: async (req, res, next) => {
            try {
                const result = await container.donDangKyRepository.findByStatus(
                    req.query.trangThai || "CHO_DUYET",
                );
                res.json(result);
            } catch (error) {
                next(error);
            }
        },

        chiTiet: async (req, res, next) => {
            try {
                const result =
                    await container.donDangKyRepository.findDetailById(
                        req.params.maDon,
                    );
                if (!result) {
                    return res
                        .status(404)
                        .json({ message: "Không tìm thấy đơn đăng ký" });
                }
                return res.json(result);
            } catch (error) {
                next(error);
            }
        },
    };
};
