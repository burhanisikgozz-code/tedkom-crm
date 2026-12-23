import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { OFFER_STATUSES, formatMoney, formatDate } from '../lib/constants'
import OfferForm from '../components/OfferForm'
import EmptyState from '../components/EmptyState'
import { Plus, FileText, Pencil, Trash2, Search, User } from 'lucide-react'

export default function Offers() {
  const [offers, setOffers] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const load = useCallback(async function load() {
    setLoading(true)
    const [offersRes, customersRes] = await Promise.all([
      supabase.from('offers').select('*, customers(name)').order('created_at', { ascending: false }),
      supabase.from('customers').select('id, name').order('name'),
    ])
    if (offersRes.error) setError(offersRes.error.message)
    setOffers(offersRes.data ?? [])
    setCustomers(customersRes.data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function handleDelete(id) {
    if (!window.confirm('Bu teklif silinecek. Emin misiniz?')) return
    const { error: err } = await supabase.from('offers').delete().eq('id', id)
    if (err) setError(err.message)
    else load()
  }

  const filtered = offers.filter((o) => {
    const matchesQuery = !query || o.title.toLowerCase().includes(query.toLowerCase())
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter
    return matchesQuery && matchesStatus
  })

  const totalAmount = filtered.reduce((s, o) => s + Number(o.amount), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Teklifler</h1>
          <p className="mt-1 text-sm text-slate-500">
            {filtered.length} teklif · Toplam: <span className="font-semibold text-slate-700">{formatMoney(totalAmount)}</span>
          </p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true) }}
          className="flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" /> Yeni Teklif
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Teklif ara..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        >
          <option value="all">Tüm Durumlar</option>
          {Object.entries(OFFER_STATUSES).map(([key, { label }]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </div>

      {error && <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-white" />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={offers.length === 0 ? 'Henüz teklif yok' : 'Sonuç bulunamadı'}
          description={offers.length === 0 ? 'İlk teklifinizi ekleyerek başlayın.' : 'Arama veya filtre kriterlerinizi değiştirin.'}
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <th className="px-6 py-4 font-medium">Başlık</th>
                <th className="px-6 py-4 font-medium">Müşteri</th>
                <th className="px-6 py-4 font-medium">Tutar</th>
                <th className="px-6 py-4 font-medium">Durum</th>
                <th className="px-6 py-4 font-medium">Tarih</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((o) => (
                <tr key={o.id} className="transition-colors hover:bg-slate-50/60">
                  <td className="max-w-56 px-6 py-4">
                    <p className="truncate font-medium text-slate-800">{o.title}</p>
                    {o.notes && <p className="truncate text-xs text-slate-400">{o.notes}</p>}
                  </td>
                  <td className="px-6 py-4 text-slate-600">
                    {o.customers?.name ? (
                      <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-slate-300" />{o.customers.name}</span>
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-800">{formatMoney(o.amount)}</td>
                  <td className="px-6 py-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${OFFER_STATUSES[o.status]?.tone ?? ''}`}>
                      {OFFER_STATUSES[o.status]?.label ?? o.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-500">{formatDate(o.created_at)}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => { setEditing(o); setShowForm(true) }}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-brand-600"
                        title="Düzenle"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(o.id)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        title="Sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <OfferForm
        key={showForm ? (editing?.id ?? 'new') : 'closed'}
        open={showForm}
        offer={editing}
        customers={customers}
        onClose={() => setShowForm(false)}
        onSaved={load}
      />
    </div>
  )
}
