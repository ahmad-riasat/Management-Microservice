import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        Loading session...
      </div>
    );
  }

  if (!admin && !localStorage.getItem("mgmt_token")) {
    return <Navigate to="/login" replace />;
  }

  return children;
}