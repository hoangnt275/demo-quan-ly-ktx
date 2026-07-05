module.exports = function phongController(container) {
    return {
        phongTrong: async (req, res, next) => {
            try {
                const rooms = await container.dangKyService.phongTrong(
                    req.query,
                );
                res.json(rooms);
            } catch (error) {
                next(error);
            }
        },
    };
};
