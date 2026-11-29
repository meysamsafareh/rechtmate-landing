import { NavLink, Navigate, Outlet, Route, Routes } from "react-router-dom";
import {
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  Inbox,
  LayoutDashboard,
  LogOut,
  Scale,
} from "lucide-react";
import Dashboard from "@/pages/Dashboard";
import Cases from "@/pages/Cases";
import CaseDetail from "@/pages/CaseDetail";
import Deadlines from "@/pages/Deadlines";
import CalendarView from "@/pages/CalendarView";
import CourtInbox from "@/pages/CourtInbox";
import CourtNotifications from "@/pages/CourtNotifications";
import ClientPortal from "@/pages/ClientPortal";
import Login from "@/pages/Login";
import PageNotFound from "@/lib/PageNotFound";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/lib/AuthContext";

const navigation = [
  { to: "/Dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/Cases", label: "Cases", icon: BriefcaseBusiness },
  { to: "/Deadlines", label: "Deadlines", icon: Clock3 },
  { to: "/CalendarView", label: "Calendar", icon: CalendarDays },
  { to: "/CourtInbox", label: "Court inbox", icon: Inbox },
  { to: "/CourtNotifications", label: "Court notifications", icon: Bell },
];

function ApplicationLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <aside className="border-b border-slate-200 bg-white lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3 px-6 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B3A5C] text-white">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <div className="font-semibold tracking-tight text-[#1B3A5C]">RechtMate</div>
            <div className="text-xs text-slate-500">Legal case management</div>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:py-3">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#1B3A5C]/10 text-[#1B3A5C]"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden border-t border-slate-200 p-4 lg:block">
          <div className="mb-3 truncate text-xs text-slate-500">{user?.email || "Signed in"}</div>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 lg:ml-64">
        <div className="min-h-screen p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/ClientPortal" element={<ClientPortal />} />
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<ApplicationLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="Dashboard" element={<Dashboard />} />
          <Route path="Cases" element={<Cases />} />
          <Route path="CaseDetail" element={<CaseDetail />} />
          <Route path="Deadlines" element={<Deadlines />} />
          <Route path="CalendarView" element={<CalendarView />} />
          <Route path="CourtInbox" element={<CourtInbox />} />
          <Route path="CourtNotifications" element={<CourtNotifications />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}
