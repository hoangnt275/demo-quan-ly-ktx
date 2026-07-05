const { AppError } = require("./auth");

function validate(schema, source = "body") {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);
        if (!result.success) {
            const message =
                result.error.issues[0]?.message || "Dữ liệu không hợp lệ";
            return next(new AppError(400, message));
        }
        req[source] = result.data;
        return next();
    };
}

module.exports = validate;
