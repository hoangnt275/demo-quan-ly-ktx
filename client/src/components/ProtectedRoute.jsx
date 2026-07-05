import { Navigate } from "react-router-dom";
import { getAuth } from "../auth";

export default function ProtectedRoute({ roles, children }) {
    const auth = getAuth();

    if (!auth) {
        return <Navigate to="/login" replace />;
    }

    if (roles?.length && !roles.includes(auth.role)) {
        return (
            <Navigate
                to={auth.role === "QUANLY" ? "/ql/duyet-don" : "/sv/dang-ky"}
                replace
            />
        );
    }

    return children;
}
