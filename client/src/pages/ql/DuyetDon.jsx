import { useEffect, useState } from "react";
import api from "../../api";
import Message from "../../components/Message.jsx";

export default function DuyetDon() {
    const [items, setItems] = useState([]);
    const [detail, setDetail] = useState(null);
    const [maPhong, setMaPhong] = useState("");
    const [message, setMessage] = useState({ type: "", text: "" });

    async function load() {
        const { data } = await api.get("/don-dang-ky", {
            params: { trangThai: "CHO_DUYET" },
        });
        setItems(data);
    }

    useEffect(() => {
        load().catch((err) =>
            setMessage({
                type: "error",
                text:
                    err.response?.data?.message ||
                    "Không tải được danh sách đơn",
            }),
        );
    }, []);

    async function openDetail(maDon) {
        const { data } = await api.get(`/don-dang-ky/${maDon}`);
        setDetail(data);
        setMaPhong(data.maPhong);
    }

    async function assign() {
        try {
            const { data } = await api.post("/xep-phong", {
                maDon: detail.maDon,
                maPhong,
            });
            setMessage({
                type: "success",
                text: `Đã xếp đơn ${data.maDon} vào phòng ${data.maPhong}`,
            });
            setDetail(null);
            await load();
        } catch (error) {
            setMessage({
                type: "error",
                text: error.response?.data?.message || "Không xếp phòng được",
            });
        }
    }

    return (
        <section>
            <div className="pageHead">
                <div>
                    <p>UC002</p>
                    <h1>Duyệt đơn và xếp phòng</h1>
                </div>
            </div>
            <Message type={message.type}>{message.text}</Message>
            <div className="split">
                <div className="tableWrap">
                    <table>
                        <thead>
                            <tr>
                                <th>Mã đơn</th>
                                <th>MSSV</th>
                                <th>Họ tên</th>
                                <th>Phòng</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.maDon}>
                                    <td>#{item.maDon}</td>
                                    <td>{item.mssv}</td>
                                    <td>{item.hoTen}</td>
                                    <td>{item.maPhong}</td>
                                    <td>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openDetail(item.maDon)
                                            }
                                        >
                                            Chi tiết
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {items.length === 0 && (
                        <p className="empty">Không có đơn chờ duyệt.</p>
                    )}
                </div>
                <aside className="card sidePanel">
                    {detail ? (
                        <>
                            <h2>Đơn #{detail.maDon}</h2>
                            <p>
                                {detail.hoTen} · {detail.mssv}
                            </p>
                            <p>
                                Nguyện vọng: {detail.nguyenVong || "Không ghi"}
                            </p>
                            <label>
                                Phòng xếp
                                <input
                                    value={maPhong}
                                    onChange={(event) =>
                                        setMaPhong(event.target.value)
                                    }
                                />
                            </label>
                            <button type="button" onClick={assign}>
                                Xếp phòng
                            </button>
                        </>
                    ) : (
                        <p className="empty">Chọn một đơn để xem chi tiết.</p>
                    )}
                </aside>
            </div>
        </section>
    );
}
