import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Spinner from "../components/ui/Spinner.jsx";

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback = {
      donor:        "/app/donor/dashboard",
      organisation: "/app/org/dashboard",
      volunteer:    "/app/vol/dashboard",
      admin:        "/app/admin/dashboard",
    };
    return <Navigate to={fallback[user.role] || "/"} replace />;
  }

  return children;
}
