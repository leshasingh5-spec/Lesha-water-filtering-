import { useMemo, useState } from 'react';
import {
  Droplets,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  ClipboardList,
  Truck,
  Wrench,
  Snowflake,
  Star,
  ShieldCheck,
  Save,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { languages, strings, rtlLanguages, type LangCode, type Strings } from '@/lib/i18n';
import { saveOrder } from '@/lib/supabase';

const PHONE = '9030635291';
const WHATSAPP = 'https://wa.me/919030635291';
const PRICES = { cold: 50, normal: 20 } as const;

function Section({
  icon,
  title,
  children,
  accent = false,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ${
        accent ? 'ring-2 ring-amber-400' : 'ring-sky-100'
      }`}
    >
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
          {icon}
        </span>
        <h2 className="text-lg font-bold text-sky-900">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState<LangCode>('en');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [qty, setQty] = useState('1');
  const [bottleType, setBottleType] = useState<'normal' | 'cold'>('normal');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  const t: Strings = strings[lang];
  const rtl = rtlLanguages.includes(lang);
  const dir = rtl ? 'rtl' : 'ltr';

  const quantity = Math.max(1, parseInt(qty, 10) || 1);
  const total = useMemo(
    () => quantity * (bottleType === 'cold' ? PRICES.cold : PRICES.normal),
    [quantity, bottleType]
  );

  async function placeOrder() {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setStatus('error');
      return;
    }
    setSaving(true);
    setStatus('idle');
    try {
      // Best effort: never block or fail the order if the database is unreachable
      await Promise.race([
        saveOrder({ name, phone, quantity, bottle_type: bottleType, address, note }),
        new Promise((resolve) => setTimeout(resolve, 3000)),
      ]);
    } catch {
      // ignore — WhatsApp order still goes out below
    }
    const msg = encodeURIComponent(
      `Hi Lesha Water! New Order:\nName: ${name}\nPhone: ${phone}\nBottles: ${qty} x ${
        bottleType === 'cold' ? 'Cold' : 'Normal'
      }\nAddress: ${address}${note ? `\nNote: ${note}` : ''}`
    );
    window.open(`${WHATSAPP}?text=${msg}`, '_blank');
    setStatus('saved');
    setSaving(false);
  }

  const priceRows: [string, number][] = [
    [t.coldBottle, PRICES.cold],
    [t.normalBottle, PRICES.normal],
  ];

  return (
    <div dir={dir} className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-sky-50 pb-16 font-sans text-slate-800">
      <header className="sticky top-0 z-20 bg-sky-600/95 text-white shadow-lg backdrop-blur">
        <div className="mx-auto flex max-w-lg flex-col items-center gap-1 px-4 py-3">
          <div className="flex items-center gap-2">
            <Droplets className="h-6 w-6" />
            <h1 className="text-xl font-extrabold tracking-tight">Lesha Water Filtering</h1>
          </div>
          <p className="text-xs opacity-90">{t.tagline}</p>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as LangCode)}
            className="mt-1 rounded-full border-none bg-white px-4 py-1.5 text-sm font-semibold text-sky-700 shadow focus:outline-none"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="mx-auto max-w-lg space-y-4 px-4 pt-6">
        <section className="rounded-3xl bg-gradient-to-br from-sky-600 via-sky-500 to-cyan-400 p-8 text-center text-white shadow-xl">
          <h2 className="text-3xl font-extrabold leading-tight">{t.heroTitle}</h2>
          <p className="mt-2 opacity-95">{t.heroSubtitle}</p>
          <div className="mt-6 flex flex-col gap-3">
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 py-3 font-bold shadow-md transition hover:bg-emerald-600 active:scale-95"
            >
              <MessageCircle className="h-5 w-5" /> {t.orderWhatsapp}
            </a>
            <a
              href={`tel:${PHONE}`}
              className="flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-sky-700 shadow-md transition hover:bg-sky-50 active:scale-95"
            >
              <Phone className="h-5 w-5" /> {t.callNow}
            </a>
          </div>
        </section>

        <Section icon={<Star className="h-5 w-5" />} title={t.priceList}>
          <ul>
            {priceRows.map(([label, price]) => (
              <li key={label} className="flex items-center justify-between border-b border-dashed border-slate-200 py-3 last:border-0">
                <span className="flex items-center gap-2">
                  {label === t.coldBottle && <Snowflake className="h-4 w-4 text-cyan-500" />}
                  {label}
                </span>
                <b className="text-lg text-sky-700">Rs {price}</b>
              </li>
            ))}
          </ul>
        </Section>

        <Section icon={<Truck className="h-5 w-5" />} title={t.deliveryInfo} accent>
          <ul className="space-y-2">
            <li className="flex gap-2">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
              <p>{t.deliveryNote1}</p>
            </li>
            <li className="flex gap-2">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
              <p>{t.deliveryNote2}</p>
            </li>
          </ul>
        </Section>

        <Section icon={<ClipboardList className="h-5 w-5" />} title={t.orderRules}>
          <ul className="space-y-3">
            <li className="flex gap-2">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              <p>
                <b className="text-amber-700">{t.rule1.split(',')[0]},</b>
                {t.rule1.slice(t.rule1.split(',')[0].length)}
              </p>
            </li>
            <li className="flex gap-2">
              <Droplets className="mt-0.5 h-5 w-5 shrink-0 text-sky-500" />
              <p>{t.rule2}</p>
            </li>
            <li className="flex gap-2">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              <p>{t.rule3}</p>
            </li>
          </ul>
        </Section>

        <Section icon={<Wrench className="h-5 w-5" />} title={t.services}>
          <div className="grid grid-cols-2 gap-3">
            {t.serviceList.map((s) => (
              <div key={s} className="flex items-center gap-2 rounded-xl bg-sky-50 p-3 text-sm font-medium">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
                {s}
              </div>
            ))}
          </div>
        </Section>

        <Section icon={<MessageCircle className="h-5 w-5" />} title={t.quickOrder}>
          <div className="space-y-3">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.yourName}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-sky-500 focus:outline-none"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t.yourPhone}
              type="tel"
              inputMode="tel"
              className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-sky-500 focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder={t.bottleCount}
                type="number"
                min="1"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-sky-500 focus:outline-none"
              />
              <select
                value={bottleType}
                onChange={(e) => setBottleType(e.target.value as 'normal' | 'cold')}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 focus:border-sky-500 focus:outline-none"
              >
                <option value="normal">{t.normalBottle} - Rs {PRICES.normal}</option>
                <option value="cold">{t.coldBottle} - Rs {PRICES.cold}</option>
              </select>
            </div>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t.yourAddress}
              rows={2}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-sky-500 focus:outline-none"
            />
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.extraNote}
              rows={2}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:border-sky-500 focus:outline-none"
            />
            <div className="rounded-xl bg-sky-50 px-4 py-3 text-sm">
              <span className="text-slate-600">{t.orderTotal}: </span>
              <b className="text-sky-700">
                Rs {total} ({qty || 1} {quantity === 1 ? t.bottle : t.bottles})
              </b>
            </div>
            <button
              onClick={placeOrder}
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-sky-600 px-6 py-3.5 font-bold text-white shadow-md transition hover:bg-sky-700 active:scale-95 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
              {t.placeOrder}
            </button>
            <p className="text-center text-xs text-slate-500">Order will also be sent on WhatsApp</p>
            {status === 'saved' && (
              <p className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-700">
                <ShieldCheck className="h-4 w-4" /> {t.orderSaved}
              </p>
            )}
            {status === 'error' && (
              <p className="flex items-center gap-2 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">
                <AlertCircle className="h-4 w-4" /> {t.orderError}
              </p>
            )}
          </div>
        </Section>

        <Section icon={<MapPin className="h-5 w-5" />} title={t.liveLocation}>
          <p className="mb-4">
            10-1-658/A Chintal Basthi, Beside Vijay Marie Hospital Back Side Gate, Khairatabad, Hyderabad.
          </p>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Lesha+Water+Filtering+Chintal+Basthi+Khairatabad+Hyderabad"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-2 rounded-full bg-sky-600 px-6 py-3 font-bold text-white shadow-md transition hover:bg-sky-700 active:scale-95"
          >
            <MapPin className="h-5 w-5" /> {t.openMaps}
          </a>
          <iframe
            src="https://maps.google.com/maps?q=Chintal%20Basthi%20Khairatabad%20Hyderabad&t=&z=15&ie=UTF8&iwloc=&output=embed"
            width="100%"
            height="220"
            className="mt-4 rounded-xl border-0"
            loading="lazy"
          />
        </Section>

        <footer className="rounded-2xl bg-sky-900 p-5 text-center text-sm text-white/90">
          <p className="font-bold">Lesha Water Filtering</p>
          <p className="mt-1">{t.footer}</p>
        </footer>
      </main>
    </div>
  );
}
