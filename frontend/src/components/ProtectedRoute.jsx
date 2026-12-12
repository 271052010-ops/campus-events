import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function ProtectedRoute({ children }) {
  const { username } = useAuth();
  const location = useLocation();

  if (!username) {
    // remember where they were going so we can send them back after login
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}
