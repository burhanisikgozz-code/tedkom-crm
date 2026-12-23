import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import Dashboard from './pages/Dashboard'
import Customers from './pages/Customers'
import Offers from './pages/Offers'
import Sidebar from './components/Sidebar'
import MobileNav from './components/MobileNav'
import { Users, FileText, LayoutDashboard } from 'lucide-react'

const NAV = [
  { id: 'dashboard', label: 'Panel', icon: LayoutDashboard },
  { id: 'customers', label: 'Müşteriler', icon: Users },
  { id: 'offers', label: 'Teklifler', icon: FileText },
]

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [customerCount, setCustomerCount] = useState(0)
  const [offerCount, setOfferCount] = useState(0)

  useEffect(() => {
    supabase.from('customers').select('id', { count: 'exact', head: true }).then(({ count }) => setCustomerCount(count ?? 0))
    supabase.from('offers').select('id', { count: 'exact', head: true }).then(({ count }) => setOfferCount(count ?? 0))
  }, [page])

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar nav={NAV} page={page} onNavigate={setPage} />
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10">
          {page === 'dashboard' && <Dashboard onNavigate={setPage} />}
          {page === 'customers' && <Customers />}
          {page === 'offers' && <Offers />}
        </div>
      </main>
      <MobileNav nav={NAV} page={page} onNavigate={setPage} />
    </div>
  )
}
