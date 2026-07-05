import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api";
import Message from "../components/Message.jsx";

export default function MockPay() {
    const [searchParams] = useSearchParams();
    const [message, setMessage] = useState({ type: "", text: "" });
    const payment = useMemo(
        () => ({
            maHD: Number(searchParams.get("maHD")),
            maGiaoDich: searchParams.get("maGiaoDich"),
            chuKySuccess:
                searchParams.get("chuKySuccess") || searchParams.get("chuKy"),
            chuKyFailed: searchParams.get("chuKyFailed"),
        }),
        [searchParams],
    );

    async function callback(ketQua) {
        const chuKy =
            ketQua === "SUCCESS" ? payment.chuKySuccess : payment.chuKyFailed;
        try {
            const { data } = await api.post("/thanh-toan/callback", {
                maHD: payment.maHD,
                ketQua,
                maGiaoDich: payment.maGiaoDich,
                chuKy,
            });
            setMessage({
                type: ketQua === "SUCCESS" ? "success" : "error",
                text: `Callback ${ketQua}: ${data.trangThaiTT}`,
            });
        } catch (error) {
            setMessage({
                type: "error",
                text: error.response?.data?.message || "Callback thất bại",
            });
        }
    }

    return (
        <section className="mockPay card">
            <p>Cổng thanh toán mô phỏng</p>
            <h1>Hóa đơn #{payment.maHD}</h1>
            <p>Mã giao dịch: {payment.maGiaoDich}</p>
            <div className="actions">
                <button type="button" onClick={() => callback("SUCCESS")}>
                    Thanh toán thành công
                </button>
                <button
                    className="danger"
                    type="button"
                    onClick={() => callback("FAILED")}
                >
                    Thất bại
                </button>
            </div>
            <Message type={message.type}>{message.text}</Message>
            <Link to="/sv/hoa-don">Quay lại hóa đơn</Link>
        </section>
    );
}
