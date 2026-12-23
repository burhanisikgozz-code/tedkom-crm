export const CUSTOMER_STATUSES = {
  active: { label: 'Aktif', tone: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  potential: { label: 'Potansiyel', tone: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
  passive: { label: 'Pasif', tone: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
}

export const OFFER_STATUSES = {
  draft: { label: 'Taslak', tone: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
  sent: { label: 'Gönderildi', tone: 'bg-sky-50 text-sky-700 ring-sky-600/20' },
  accepted: { label: 'Kabul Edildi', tone: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  rejected: { label: 'Reddedildi', tone: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
}

export function formatMoney(value) {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(
    Number(value) || 0
  )
}

export function formatDate(value) {
  return new Date(value).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' })
}
