import { useEffect, useState } from "react";
import api from "../../api";
import Message from "../../components/Message.jsx";

export default function DonCuaToi() {
    const [items, setItems] = useState([]);
    const [error, setError] = useState("");

    useEffect(() => {
        api.get("/dang-ky/cua-toi")
            .then(({ data }) => setItems(data))
            .catch((err) =>
                setError(err.response?.data?.message || "Không tải được đơn"),
            );
    }, []);

    return (
        <section>
            <div className="pageHead">
                <div>
                    <p>UC001</p>
                    <h1>Đơn đăng ký của tôi</h1>
                </div>
            </div>
            <Message type="error">{error}</Message>
            <div className="gridList">
                {items.map((item) => (
                    <article className="card" key={item.maDon}>
                        <div className="rowBetween">
                            <strong>Đơn #{item.maDon}</strong>
                            <span className={`badge ${item.trangThai}`}>
                                {item.trangThai}
                            </span>
                        </div>
                        <p>Phòng nguyện vọng: {item.maPhong}</p>
                        <p>
                            {item.khuNha} · {item.loaiPhong}
                        </p>
                    </article>
                ))}
                {items.length === 0 && (
                    <p className="empty">Chưa có đơn đăng ký.</p>
                )}
            </div>
        </section>
    );
}
