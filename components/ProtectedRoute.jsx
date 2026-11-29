import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import UserNotRegisteredError from "@/components/UserNotRegisteredError";

function LoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-[#1B3A5C]" />
    </div>
  );
}

export default function ProtectedRoute() {
  const { isAuthenticated, isLoadingAuth, authChecked, authError } = useAuth();
  const location = useLocation();

  if (isLoadingAuth || !authChecked) return <LoadingFallback />;
  if (authError?.type === "user_not_registered") return <UserNotRegisteredError />;
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}
