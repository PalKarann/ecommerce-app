import { Navigate } from "react-router-dom";

export default function ProtectedCustomer({ children }) {
  const token = localStorage.getItem("customerToken");
  return token ? children : <Navigate to="/customer/login" />;
}