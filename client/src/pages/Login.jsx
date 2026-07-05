import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { setAuth } from "../auth";
import Message from "../components/Message.jsx";

export default function Login() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        taiKhoan: "20230001",
        matKhau: "123456",
    });
    const [error, setError] = useState("");

    async function submit(event) {
        event.preventDefault();
        setError("");
        try {
            const { data } = await api.post("/auth/login", form);
            setAuth(data);
            navigate(data.role === "QUANLY" ? "/ql/duyet-don" : "/sv/dang-ky");
        } catch (err) {
            setError(err.response?.data?.message || "Không đăng nhập được");
        }
    }

    return (
        <section className="loginPanel">
            <div className="loginIntro">
                <p>Hệ thống Quản lý Ký túc xá</p>
                <h1>Demo 3 use case</h1>
            </div>
            <form className="card form" onSubmit={submit}>
                <label>
                    Tài khoản
                    <input
                        value={form.taiKhoan}
                        onChange={(event) =>
                            setForm({ ...form, taiKhoan: event.target.value })
                        }
                    />
                </label>
                <label>
                    Mật khẩu
                    <input
                        type="password"
                        value={form.matKhau}
                        onChange={(event) =>
                            setForm({ ...form, matKhau: event.target.value })
                        }
                    />
                </label>
                <Message type="error">{error}</Message>
                <button type="submit">Đăng nhập</button>
                <div className="hint">
                    SV: 20230001 / 123456 · QL: QL01 / 123456
                </div>
            </form>
        </section>
    );
}
