import { useState } from "react";
import api from "../../api";
import Message from "../../components/Message.jsx";

const initialForm = {
    maPhong: "A101",
    mssv: "20230001",
    ky: "2026-07",
    tienPhong: 700000,
    chiSoDienCu: 10,
    chiSoDienMoi: 15,
    donGiaDien: 3500,
    chiSoNuocCu: 20,
    chiSoNuocMoi: 23,
    donGiaNuoc: 8000,
    phiDichVu: 50000,
};

const numberFields = [
    "tienPhong",
    "chiSoDienCu",
    "chiSoDienMoi",
    "donGiaDien",
    "chiSoNuocCu",
    "chiSoNuocMoi",
    "donGiaNuoc",
    "phiDichVu",
];

export default function LapHoaDon() {
    const [form, setForm] = useState(initialForm);
    const [message, setMessage] = useState({ type: "", text: "" });

    const tongTien =
        Number(form.tienPhong) +
        (Number(form.chiSoDienMoi) - Number(form.chiSoDienCu)) *
            Number(form.donGiaDien) +
        (Number(form.chiSoNuocMoi) - Number(form.chiSoNuocCu)) *
            Number(form.donGiaNuoc) +
        Number(form.phiDichVu || 0);

    function update(field, value) {
        setForm({
            ...form,
            [field]: numberFields.includes(field) ? Number(value) : value,
        });
    }

    async function submit(event) {
        event.preventDefault();
        try {
            const { data } = await api.post("/hoa-don", form);
            setMessage({
                type: "success",
                text: `Đã lập hóa đơn #${data.maHD}, tổng tiền ${data.tongTien.toLocaleString("vi-VN")}đ`,
            });
        } catch (error) {
            setMessage({
                type: "error",
                text: error.response?.data?.message || "Không lập được hóa đơn",
            });
        }
    }

    return (
        <section>
            <div className="pageHead">
                <div>
                    <p>UC005</p>
                    <h1>Lập hóa đơn</h1>
                </div>
            </div>
            <Message type={message.type}>{message.text}</Message>
            <form className="card form wide" onSubmit={submit}>
                <div className="formGrid">
                    <label>
                        Mã phòng
                        <input
                            value={form.maPhong}
                            onChange={(event) =>
                                update("maPhong", event.target.value)
                            }
                        />
                    </label>
                    <label>
                        MSSV
                        <input
                            value={form.mssv}
                            onChange={(event) =>
                                update("mssv", event.target.value)
                            }
                        />
                    </label>
                    <label>
                        Kỳ
                        <input
                            value={form.ky}
                            onChange={(event) =>
                                update("ky", event.target.value)
                            }
                        />
                    </label>
                    <label>
                        Tiền phòng
                        <input
                            type="number"
                            value={form.tienPhong}
                            onChange={(event) =>
                                update("tienPhong", event.target.value)
                            }
                        />
                    </label>
                    <label>
                        Điện cũ
                        <input
                            type="number"
                            value={form.chiSoDienCu}
                            onChange={(event) =>
                                update("chiSoDienCu", event.target.value)
                            }
                        />
                    </label>
                    <label>
                        Điện mới
                        <input
                            type="number"
                            value={form.chiSoDienMoi}
                            onChange={(event) =>
                                update("chiSoDienMoi", event.target.value)
                            }
                        />
                    </label>
                    <label>
                        Đơn giá điện
                        <input
                            type="number"
                            value={form.donGiaDien}
                            onChange={(event) =>
                                update("donGiaDien", event.target.value)
                            }
                        />
                    </label>
                    <label>
                        Nước cũ
                        <input
                            type="number"
                            value={form.chiSoNuocCu}
                            onChange={(event) =>
                                update("chiSoNuocCu", event.target.value)
                            }
                        />
                    </label>
                    <label>
                        Nước mới
                        <input
                            type="number"
                            value={form.chiSoNuocMoi}
                            onChange={(event) =>
                                update("chiSoNuocMoi", event.target.value)
                            }
                        />
                    </label>
                    <label>
                        Đơn giá nước
                        <input
                            type="number"
                            value={form.donGiaNuoc}
                            onChange={(event) =>
                                update("donGiaNuoc", event.target.value)
                            }
                        />
                    </label>
                    <label>
                        Phí dịch vụ
                        <input
                            type="number"
                            value={form.phiDichVu}
                            onChange={(event) =>
                                update("phiDichVu", event.target.value)
                            }
                        />
                    </label>
                </div>
                <div className="totalBox">
                    Tổng tạm tính:{" "}
                    <strong>{tongTien.toLocaleString("vi-VN")}đ</strong>
                </div>
                <button type="submit">Lập hóa đơn</button>
            </form>
        </section>
    );
}
