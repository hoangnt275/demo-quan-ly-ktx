module.exports = function xepPhongController(container) {
    return {
        xepPhong: async (req, res, next) => {
            try {
                const result = await container.xepPhongService.xepPhong(
                    req.user.id,
                    req.body,
                );
                res.json(result);
            } catch (error) {
                next(error);
            }
        },
    };
};
