module.exports = function authController(container) {
    return {
        login: async (req, res, next) => {
            try {
                const result = await container.authService.login(req.body);
                res.json(result);
            } catch (error) {
                next(error);
            }
        },
    };
};
