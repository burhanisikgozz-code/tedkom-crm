import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { CUSTOMER_STATUSES } from '../lib/constants'
import CustomerForm from '../components/CustomerForm'
import EmptyState from '../components/EmptyState'
import { Plus, Users, Pencil, Trash2, Search, Mail, Phone } from 'lucide-react'

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const load = useCallback(async function load() {
    setLoading(true)
    const { data, error: err } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false })
    if (err) setError(err.message)
    setCustomers(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function handleDelete(id) {
    if (!window.confirm('Bu müşteri ve bağlı teklifleri silinecek. Emin misiniz?')) return
    const { error: err } = await supabase.from('customers').delete().eq('id', id)
    if (err) setError(err.message)
    else load()
  }

  const filtered = customers.filter((c) => {
    const matchesQuery = !query || c.name.toLowerCase().includes(query.toLowerCase()) || (c.company ?? '').toLowerCase().includes(query.toLowerCase())
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter
    return matchesQuery && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Müşteriler</h1>
          <p className="mt-1 text-sm text-slate-500">{customers.length} müşteri kayıtlı</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true) }}
          className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" /> Yeni Müşteri
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Müşteri ara..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        >
          <option value="all">Tüm Durumlar</option>
          {Object.entries(CUSTOMER_STATUSES).map(([key, { label }]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {error && <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[...Array(6)].map((_, i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-white" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={customers.length === 0 ? 'Henüz müşteri yok' : 'Sonuç bulunamadı'}
          description={customers.length === 0 ? 'İlk müşterinizi ekleyerek başlayın.' : 'Arama veya filtre kriterlerinizi değiştirin.'}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((c) => (
            <div key={c.id} className="group rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
                    {c.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{c.name}</p>
                    {c.company && <p className="text-xs text-slate-400">{c.company}</p>}
                  </div>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${CUSTOMER_STATUSES[c.status]?.tone ?? ''}`}>
                  {CUSTOMER_STATUSES[c.status]?.label ?? c.status}
                </span>
              </div>
              <div className="space-y-1.5 text-sm text-slate-500">
                {c.contact_person && <p>{c.contact_person}</p>}
                {c.email && (
                  <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-slate-300" />{c.email}</p>
                )}
                {c.phone && (
                  <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-slate-300" />{c.phone}</p>
                )}
              </div>
              {c.notes && <p className="mt-3 line-clamp-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">{c.notes}</p>}
              <div className="mt-4 flex justify-end gap-1 transition-opacity md:opacity-0 md:group-hover:opacity-100">
                <button
                  onClick={() => { setEditing(c); setShowForm(true) }}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-50 hover:text-brand-600"
                >
                  <Pencil className="h-3.5 w-3.5" /> Düzenle
                </button>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Sil
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <CustomerForm
        key={showForm ? (editing?.id ?? 'new') : 'closed'}
        open={showForm}
        customer={editing}
        onClose={() => setShowForm(false)}
        onSaved={load}
      />
    </div>
  )
}
