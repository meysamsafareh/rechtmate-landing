import { Link } from "react-router-dom";

export default function PageNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-slate-400">404</p>
        <h1 className="mt-3 text-2xl font-semibold text-slate-900">Page not found</h1>
        <p className="mt-2 text-sm text-slate-600">The page you requested does not exist.</p>
        <Link to="/Dashboard" className="mt-6 inline-flex rounded-lg bg-[#1B3A5C] px-4 py-2.5 text-sm font-semibold text-white">
          Return to RechtMate
        </Link>
      </div>
    </main>
  );
}
