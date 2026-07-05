module.exports = function dangKyController(container) {
    return {
        dangKy: async (req, res, next) => {
            try {
                const result = await container.dangKyService.dangKy(
                    req.user.id,
                    req.body,
                );
                res.status(201).json(result);
            } catch (error) {
                next(error);
            }
        },

        cuaToi: async (req, res, next) => {
            try {
                const result = await container.dangKyService.donCuaToi(
                    req.user.id,
                );
                res.json(result);
            } catch (error) {
                next(error);
            }
        },
    };
};
