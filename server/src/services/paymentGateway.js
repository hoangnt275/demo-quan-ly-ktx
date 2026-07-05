const crypto = require("crypto");
const { config } = require("../config");

function taoChuKy({ maHD, ketQua, maGiaoDich }) {
    return crypto
        .createHmac("sha256", config.paymentSecret)
        .update(`${maHD}|${ketQua}|${maGiaoDich}`)
        .digest("hex");
}

function taoUrlThanhToan({ maHD }) {
    const maGiaoDich = `GD-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
    const chuKySuccess = taoChuKy({ maHD, ketQua: "SUCCESS", maGiaoDich });
    const chuKyFailed = taoChuKy({ maHD, ketQua: "FAILED", maGiaoDich });
    const params = new URLSearchParams({
        maHD: String(maHD),
        maGiaoDich,
        chuKy: chuKySuccess,
        chuKySuccess,
        chuKyFailed,
    });
    return {
        maGiaoDich,
        chuKy: chuKySuccess,
        payUrl: `${config.clientUrl}/mock-pay?${params.toString()}`,
    };
}

function kiemTraChuKy({ maHD, ketQua, maGiaoDich, chuKy }) {
    const expected = taoChuKy({ maHD, ketQua, maGiaoDich });
    const received = Buffer.from(chuKy || "");
    const expectedBuffer = Buffer.from(expected);
    return (
        received.length === expectedBuffer.length &&
        crypto.timingSafeEqual(expectedBuffer, received)
    );
}

module.exports = { taoChuKy, taoUrlThanhToan, kiemTraChuKy };
