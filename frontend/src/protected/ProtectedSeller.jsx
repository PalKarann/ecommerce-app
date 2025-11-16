import { Navigate } from "react-router-dom";

export default function ProtectedSeller({ children }) {
  const token = localStorage.getItem("sellerToken");
  return token ? children : <Navigate to="/seller/login" />;
}
