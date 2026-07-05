module.exports = function hoaDonController(container) {
    return {
        lapHoaDon: async (req, res, next) => {
            try {
                const result = await container.hoaDonService.lapHoaDon(
                    req.body,
                );
                res.status(201).json(result);
            } catch (error) {
                next(error);
            }
        },

        chuaThanhToan: async (req, res, next) => {
            try {
                const result =
                    await container.hoaDonService.hoaDonChuaThanhToan(
                        req.user.id,
                    );
                res.json(result);
            } catch (error) {
                next(error);
            }
        },
    };
};
