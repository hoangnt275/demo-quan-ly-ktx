const jwt = require("jsonwebtoken");
const { config } = require("../config");

class AppError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

function auth(...roles) {
    return (req, res, next) => {
        const header = req.headers.authorization || "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : null;

        if (!token) {
            return next(new AppError(401, "Chưa đăng nhập"));
        }

        try {
            const payload = jwt.verify(token, config.jwtSecret);
            if (roles.length > 0 && !roles.includes(payload.role)) {
                return next(new AppError(403, "Không có quyền truy cập"));
            }
            req.user = payload;
            return next();
        } catch (error) {
            return next(
                new AppError(
                    401,
                    "Phiên đăng nhập không hợp lệ hoặc đã hết hạn",
                ),
            );
        }
    };
}

module.exports = { auth, AppError };
