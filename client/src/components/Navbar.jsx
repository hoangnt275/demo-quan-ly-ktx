import { NavLink, useNavigate } from "react-router-dom";
import { clearAuth, getAuth } from "../auth";

export default function Navbar() {
    const navigate = useNavigate();
    const auth = getAuth();

    if (!auth) {
        return null;
    }

    function logout() {
        clearAuth();
        navigate("/login");
    }

    return (
        <header className="topbar">
            <div>
                <strong>KTX Demo</strong>
                <span>
                    {auth.hoTen} · {auth.role}
                </span>
            </div>
            <nav>
                {auth.role === "SINHVIEN" && (
                    <>
                        <NavLink to="/sv/dang-ky">Đăng ký</NavLink>
                        <NavLink to="/sv/don-cua-toi">Đơn của tôi</NavLink>
                        <NavLink to="/sv/hoa-don">Hóa đơn</NavLink>
                    </>
                )}
                {auth.role === "QUANLY" && (
                    <>
                        <NavLink to="/ql/duyet-don">Duyệt đơn</NavLink>
                        <NavLink to="/ql/lap-hoa-don">Lập hóa đơn</NavLink>
                    </>
                )}
                <button className="ghost" type="button" onClick={logout}>
                    Đăng xuất
                </button>
            </nav>
        </header>
    );
}
