import { NavLink, Route, Routes } from "react-router-dom";
import { DashboardPage } from "./pages/DashboardPage";
import { MeetingsPage } from "./pages/MeetingsPage";
import { MeetingDetailPage } from "./pages/MeetingDetailPage";
import { NewMeetingPage } from "./pages/NewMeetingPage";
import { OverduePage } from "./pages/OverduePage";

const linkClass = ({ isActive }) =>
  `rounded-xl px-4 py-2 text-sm font-medium ${isActive ? "bg-indigo-600 text-white" : "text-slate-700 hover:bg-slate-100"}`;

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Dizigroup meetActionsTrack</h1>
            <p className="text-sm text-slate-600">Suivi des actions de réunion pour DIZIGROUP</p>
          </div>
          <nav className="flex flex-wrap gap-2">
            <NavLink to="/" className={linkClass}>Dashboard</NavLink>
            <NavLink to="/meetings" className={linkClass}>Comptes rendus</NavLink>
            <NavLink to="/meetings/new" className={linkClass}>Nouveau compte rendu</NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/meetings" element={<MeetingsPage />} />
          <Route path="/meetings/new" element={<NewMeetingPage />} />
          <Route path="/meetings/:meetingId" element={<MeetingDetailPage />} />
          <Route path="/overdue" element={<OverduePage />} />
        </Routes>
      </main>
    </div>
  );
}
