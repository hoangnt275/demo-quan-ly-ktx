module.exports = function thanhToanController(container) {
    return {
        khoiTao: async (req, res, next) => {
            try {
                const result =
                    await container.thanhToanService.khoiTaoThanhToan(
                        req.user.id,
                        req.params.maHD,
                    );
                res.json(result);
            } catch (error) {
                next(error);
            }
        },

        callback: async (req, res, next) => {
            try {
                const result = await container.thanhToanService.callback(
                    req.body,
                );
                res.json(result);
            } catch (error) {
                next(error);
            }
        },
    };
};
