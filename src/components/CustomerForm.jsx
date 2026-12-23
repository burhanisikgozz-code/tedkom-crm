import { useState } from 'react'
import Modal from './Modal'
import { supabase } from '../lib/supabase'
import { CUSTOMER_STATUSES } from '../lib/constants'

const EMPTY = { name: '', contact_person: '', email: '', phone: '', company: '', notes: '', status: 'active' }

export default function CustomerForm({ open, customer, onClose, onSaved }) {
  const [form, setForm] = useState(customer ?? EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name.trim()) {
      setError('Müşteri adı zorunludur.')
      return
    }
    setSaving(true)
    setError(null)
    const payload = { ...form, name: form.name.trim() }
    const { error: err } = customer
      ? await supabase.from('customers').update(payload).eq('id', customer.id)
      : await supabase.from('customers').insert(payload)
    setSaving(false)
    if (err) {
      setError('Kaydedilemedi: ' + err.message)
      return
    }
    onSaved()
    onClose()
  }

  return (
    <Modal open={open} title={customer ? 'Müşteriyi Düzenle' : 'Yeni Müşteri'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Müşteri Adı *" value={form.name} onChange={set('name')} placeholder="Örn. Yılmaz Ltd. Şti." required />
        <div className="grid grid-cols-2 gap-4">
          <Field label="Yetkili Kişi" value={form.contact_person} onChange={set('contact_person')} placeholder="Ad Soyad" />
          <Field label="Firma" value={form.company} onChange={set('company')} placeholder="Firma unvanı" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="E-posta" type="email" value={form.email} onChange={set('email')} placeholder="ornek@firma.com" />
          <Field label="Telefon" value={form.phone} onChange={set('phone')} placeholder="0555 555 55 55" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Durum</label>
          <select
            value={form.status}
            onChange={set('status')}
            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          >
            {Object.entries(CUSTOMER_STATUSES).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Notlar</label>
          <textarea
            value={form.notes}
            onChange={set('notes')}
            rows={3}
            className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            placeholder="Ek bilgiler..."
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
            {saving ? 'Kaydediliyor...' : customer ? 'Güncelle' : 'Kaydet'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Field({ label, type = 'text', value, onChange, placeholder, required }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
      />
    </div>
  )
}
