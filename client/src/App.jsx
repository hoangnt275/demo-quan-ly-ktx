import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { getRole } from "./auth";
import Login from "./pages/Login.jsx";
import DangKyPhong from "./pages/sv/DangKyPhong.jsx";
import DonCuaToi from "./pages/sv/DonCuaToi.jsx";
import HoaDonCuaToi from "./pages/sv/HoaDonCuaToi.jsx";
import DuyetDon from "./pages/ql/DuyetDon.jsx";
import LapHoaDon from "./pages/ql/LapHoaDon.jsx";
import MockPay from "./pages/MockPay.jsx";

function HomeRedirect() {
    const role = getRole();
    if (role === "QUANLY") return <Navigate to="/ql/duyet-don" replace />;
    if (role === "SINHVIEN") return <Navigate to="/sv/dang-ky" replace />;
    return <Navigate to="/login" replace />;
}

export default function App() {
    return (
        <>
            <Navbar />
            <main className="shell">
                <Routes>
                    <Route path="/" element={<HomeRedirect />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/mock-pay" element={<MockPay />} />
                    <Route
                        path="/sv/dang-ky"
                        element={
                            <ProtectedRoute roles={["SINHVIEN"]}>
                                <DangKyPhong />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/sv/don-cua-toi"
                        element={
                            <ProtectedRoute roles={["SINHVIEN"]}>
                                <DonCuaToi />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/sv/hoa-don"
                        element={
                            <ProtectedRoute roles={["SINHVIEN"]}>
                                <HoaDonCuaToi />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/ql/duyet-don"
                        element={
                            <ProtectedRoute roles={["QUANLY"]}>
                                <DuyetDon />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/ql/lap-hoa-don"
                        element={
                            <ProtectedRoute roles={["QUANLY"]}>
                                <LapHoaDon />
                            </ProtectedRoute>
                        }
                    />
                </Routes>
            </main>
        </>
    );
}
