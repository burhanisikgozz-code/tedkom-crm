import { Users, FileText, LayoutDashboard } from 'lucide-react'

export default function Sidebar({ nav, page, onNavigate }) {
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white md:flex">
      <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
          TK
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">TEDKOM</p>
          <p className="text-xs text-slate-400">CRM Sistemi</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {nav.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              page === id
                ? 'bg-brand-50 text-brand-700'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </nav>
      <div className="border-t border-slate-100 p-4 text-xs text-slate-400">
        TEDKOM CRM v1.0
      </div>
    </aside>
  )
}
