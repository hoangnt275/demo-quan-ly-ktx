import { useEffect, useState } from "react";
import api from "../../api";
import Message from "../../components/Message.jsx";

export default function DangKyPhong() {
    const [filters, setFilters] = useState({ khuNha: "", loaiPhong: "" });
    const [rooms, setRooms] = useState([]);
    const [message, setMessage] = useState({ type: "", text: "" });

    async function loadRooms() {
        const params = {};
        if (filters.khuNha) params.khuNha = filters.khuNha;
        if (filters.loaiPhong) params.loaiPhong = filters.loaiPhong;
        const { data } = await api.get("/phong/trong", { params });
        setRooms(data);
    }

    useEffect(() => {
        loadRooms().catch(() =>
            setMessage({
                type: "error",
                text: "Không tải được danh sách phòng",
            }),
        );
    }, []);

    async function register(maPhong) {
        setMessage({ type: "", text: "" });
        try {
            const { data } = await api.post("/dang-ky", {
                maPhong,
                nguyenVong: "Đăng ký từ giao diện demo",
            });
            setMessage({
                type: "success",
                text: `Đã tạo đơn ${data.maDon}, trạng thái ${data.trangThai}`,
            });
        } catch (error) {
            setMessage({
                type: "error",
                text: error.response?.data?.message || "Không đăng ký được",
            });
        }
    }

    return (
        <section>
            <div className="pageHead">
                <div>
                    <p>UC001</p>
                    <h1>Đăng ký phòng ký túc xá</h1>
                </div>
                <form
                    className="filters"
                    onSubmit={(event) => {
                        event.preventDefault();
                        loadRooms();
                    }}
                >
                    <input
                        placeholder="Khu nhà"
                        value={filters.khuNha}
                        onChange={(event) =>
                            setFilters({
                                ...filters,
                                khuNha: event.target.value,
                            })
                        }
                    />
                    <select
                        value={filters.loaiPhong}
                        onChange={(event) =>
                            setFilters({
                                ...filters,
                                loaiPhong: event.target.value,
                            })
                        }
                    >
                        <option value="">Mọi loại</option>
                        <option value="P4">P4</option>
                        <option value="P6">P6</option>
                        <option value="P8">P8</option>
                    </select>
                    <button type="submit">Lọc</button>
                </form>
            </div>
            <Message type={message.type}>{message.text}</Message>
            <div className="tableWrap">
                <table>
                    <thead>
                        <tr>
                            <th>Phòng</th>
                            <th>Khu</th>
                            <th>Loại</th>
                            <th>Sức chứa</th>
                            <th>Đơn giá</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {rooms.map((room) => (
                            <tr key={room.maPhong}>
                                <td>{room.maPhong}</td>
                                <td>{room.khuNha}</td>
                                <td>{room.loaiPhong}</td>
                                <td>
                                    {room.soSVHienTai}/{room.sucChua}
                                </td>
                                <td>{room.donGia.toLocaleString("vi-VN")}đ</td>
                                <td>
                                    <button
                                        type="button"
                                        onClick={() => register(room.maPhong)}
                                    >
                                        Đăng ký
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
