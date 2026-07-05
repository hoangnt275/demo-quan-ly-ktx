import { useEffect, useState } from "react";
import api from "../../api";
import Message from "../../components/Message.jsx";

export default function HoaDonCuaToi() {
    const [items, setItems] = useState([]);
    const [message, setMessage] = useState({ type: "", text: "" });

    async function load() {
        const { data } = await api.get("/hoa-don/chua-thanh-toan");
        setItems(data);
    }

    useEffect(() => {
        load().catch((err) =>
            setMessage({
                type: "error",
                text: err.response?.data?.message || "Không tải được hóa đơn",
            }),
        );
    }, []);

    async function pay(maHD) {
        try {
            const { data } = await api.post(`/thanh-toan/${maHD}`);
            window.location.href = data.payUrl;
        } catch (error) {
            setMessage({
                type: "error",
                text:
                    error.response?.data?.message ||
                    "Không khởi tạo được thanh toán",
            });
        }
    }

    return (
        <section>
            <div className="pageHead">
                <div>
                    <p>UC005</p>
                    <h1>Hóa đơn chưa thanh toán</h1>
                </div>
            </div>
            <Message type={message.type}>{message.text}</Message>
            <div className="tableWrap">
                <table>
                    <thead>
                        <tr>
                            <th>Mã HĐ</th>
                            <th>Kỳ</th>
                            <th>Phòng</th>
                            <th>Tổng tiền</th>
                            <th>Trạng thái</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item) => (
                            <tr key={item.maHD}>
                                <td>#{item.maHD}</td>
                                <td>{item.ky}</td>
                                <td>{item.maPhong}</td>
                                <td>
                                    {item.tongTien.toLocaleString("vi-VN")}đ
                                </td>
                                <td>
                                    <span
                                        className={`badge ${item.trangThaiTT}`}
                                    >
                                        {item.trangThaiTT}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        type="button"
                                        onClick={() => pay(item.maHD)}
                                    >
                                        Thanh toán
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {items.length === 0 && (
                    <p className="empty">Không có hóa đơn cần thanh toán.</p>
                )}
            </div>
        </section>
    );
}
