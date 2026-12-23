import { useState } from 'react'
import Modal from './Modal'
import { supabase } from '../lib/supabase'
import { OFFER_STATUSES, formatMoney } from '../lib/constants'

const EMPTY = { customer_id: '', title: '', amount: '', status: 'draft', notes: '' }

export default function OfferForm({ open, offer, customers, onClose, onSaved }) {
  const [form, setForm] = useState(
    offer
      ? { ...EMPTY, ...offer, amount: offer.amount ?? '' }
      : { ...EMPTY, customer_id: customers[0]?.id ?? '' }
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Teklif başlığı zorunludur.')
      return
    }
    setSaving(true)
    setError(null)
    const payload = {
      title: form.title.trim(),
      customer_id: form.customer_id || null,
      amount: Number(form.amount) || 0,
      status: form.status,
      notes: form.notes,
    }
    const { error: err } = offer
      ? await supabase.from('offers').update(payload).eq('id', offer.id)
      : await supabase.from('offers').insert(payload)
    setSaving(false)
    if (err) {
      setError('Kaydedilemedi: ' + err.message)
      return
    }
    onSaved()
    onClose()
  }

  return (
    <Modal open={open} title={offer ? 'Teklifi Düzenle' : 'Yeni Teklif'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Müşteri</label>
          <select
            value={form.customer_id}
            onChange={set('customer_id')}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          >
            <option value="">Bağımsız teklif (müşteri yok)</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <Field label="Teklif Başlığı *" value={form.title} onChange={set('title')} placeholder="Örn. Web Sitesi Yenileme" required />
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Tutar (TL)</label>
            <div className="relative">
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={set('amount')}
                placeholder="0"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 pr-12 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">TL</span>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Durum</label>
            <select
              value={form.status}
              onChange={set('status')}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            >
              {Object.entries(OFFER_STATUSES).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Notlar</label>
          <textarea
            value={form.notes}
            onChange={set('notes')}
            rows={3}
            className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            placeholder="Teklif detayları..."
          />
        </div>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
          >
            İptal
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
          >
            {saving ? 'Kaydediliyor...' : offer ? 'Güncelle' : 'Kaydet'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Field({ label, value, onChange, placeholder, required }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
      />
    </div>
  )
}
