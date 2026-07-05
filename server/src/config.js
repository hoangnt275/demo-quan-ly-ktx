require("dotenv").config();

const config = {
    port: Number(process.env.PORT || 4000),
    db: {
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "root",
        database: process.env.DB_NAME || "quanly_ktx",
    },
    jwtSecret: process.env.JWT_SECRET || "doi_secret_nay",
    paymentSecret: process.env.PAYMENT_SECRET || "doi_secret_thanh_toan",
    clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
    moDangKy: process.env.MO_DANGKY || "2025-01-01",
    dongDangKy: process.env.DONG_DANGKY || "2026-12-31",
};

function isRegistrationOpen(now = new Date()) {
    const start = new Date(`${config.moDangKy}T00:00:00`);
    const end = new Date(`${config.dongDangKy}T23:59:59`);
    return now >= start && now <= end;
}

module.exports = { config, isRegistrationOpen };
