import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { formatMoney, OFFER_STATUSES } from '../lib/constants'
import { Users, FileText, TrendingUp, Clock, Plus, ArrowRight } from 'lucide-react'

export default function Dashboard({ onNavigate }) {
  const [stats, setStats] = useState({ customers: 0, offers: 0, accepted: 0, revenue: 0 })
  const [recentOffers, setRecentOffers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      const [custRes, offerRes] = await Promise.all([
        supabase.from('customers').select('id', { count: 'exact', head: true }),
        supabase.from('offers').select('id, title, amount, status, created_at').order('created_at', { ascending: false }).limit(5),
      ])
      const allOffers = await supabase.from('offers').select('amount, status')
      setStats({
        customers: custRes.count ?? 0,
        offers: allOffers.data?.length ?? 0,
        accepted: allOffers.data?.filter((o) => o.status === 'accepted').length ?? 0,
        revenue: allOffers.data?.filter((o) => o.status === 'accepted').reduce((s, o) => s + Number(o.amount), 0) ?? 0,
      })
      setRecentOffers(offerRes.data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const cards = [
    { label: 'Müşteri', value: stats.customers, icon: Users, page: 'customers', tone: 'bg-brand-50 text-brand-600' },
    { label: 'Toplam Teklif', value: stats.offers, icon: FileText, page: 'offers', tone: 'bg-sky-50 text-sky-600' },
    { label: 'Kabul Edilen', value: stats.accepted, icon: TrendingUp, page: 'offers', tone: 'bg-emerald-50 text-emerald-600' },
    { label: 'Kazanılan Tutar', value: formatMoney(stats.revenue), icon: Clock, page: 'offers', tone: 'bg-amber-50 text-amber-600' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Panel</h1>
        <p className="mt-1 text-sm text-slate-500">CRM özetiniz ve son hareketler</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, page, tone }) => (
          <button
            key={label}
            onClick={() => onNavigate(page)}
            className="group rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
            {loading ? (
              <div className="mt-1 h-7 w-20 animate-pulse rounded bg-slate-100" />
            ) : (
              <p className="mt-1 text-xl font-bold text-slate-900">{value}</p>
            )}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-sm font-semibold text-slate-900">Son Teklifler</h2>
          <button
            onClick={() => onNavigate('offers')}
            className="flex items-center gap-1 text-xs font-medium text-brand-600 transition-colors hover:text-brand-700"
          >
            Tümünü Gör <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
        {loading ? (
          <div className="space-y-3 p-6">
            {[...Array(3)].map((_, i) => <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100" />)}
          </div>
        ) : recentOffers.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-slate-400">
            Henüz teklif yok. Teklifler sekmesinden ilk teklifinizi ekleyin.
          </div>
        ) : (
          <ul className="divide-y divide-slate-50">
            {recentOffers.map((o) => (
              <li key={o.id} className="flex items-center justify-between px-6 py-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">{o.title}</p>
                  <p className="text-xs text-slate-400">
                    {new Date(o.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-700">{formatMoney(o.amount)}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${OFFER_STATUSES[o.status]?.tone ?? ''}`}>
                    {OFFER_STATUSES[o.status]?.label ?? o.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
