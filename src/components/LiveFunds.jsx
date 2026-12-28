import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Section, SectionHeading } from './ui/Blocks';
import { fetchFunds } from '../services/market';
import { liveFunds } from '../data/liveFunds';
import { leadUrl } from '../services/leads';

const pct = (v) => (v == null ? '—' : `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`);
const col = (v) => (v == null ? 'text-slate-400' : v >= 0 ? 'text-emerald-600' : 'text-rose-500');

export default function LiveFunds() {
  const [data, setData] = useState({});
  useEffect(() => {
    let on = true;
    fetchFunds(liveFunds.map((f) => f.code)).then((d) => on && setData(d)).catch(() => {});
    return () => { on = false; };
  }, []);

  return (
    <Section className="bg-[#F6F8FC]">
      <SectionHeading eyebrow="Live NAV" title="Popular Funds — Live NAV" sub="Latest NAV and returns from official AMFI data. Updated daily." />
      <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {['Fund', 'NAV', '1Y', '3Y', '5Y', ''].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {liveFunds.map((f) => {
              const q = data[f.code];
              return (
                <tr key={f.code} className="hover:bg-brand-50/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy">{f.name}</p>
                    <p className="text-[11px] text-slate-400">{f.house} · {f.cat}</p>
                  </td>
                  <td className="px-4 py-3 font-bold text-navy">{q ? '₹' + q.nav.toFixed(2) : '—'}</td>
                  <td className={`px-4 py-3 font-bold ${col(q?.r1)}`}>{pct(q?.r1)}</td>
                  <td className={`px-4 py-3 font-bold ${col(q?.r3)}`}>{pct(q?.r3)}</td>
                  <td className={`px-4 py-3 font-bold ${col(q?.r5)}`}>{pct(q?.r5)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link to={leadUrl('mutual-funds', f.code)} className="whitespace-nowrap rounded-lg border border-brand-500 px-4 py-1.5 text-sm font-semibold text-brand-600 transition hover:bg-brand-500 hover:text-white">Invest</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-center text-[11px] text-slate-400">NAV &amp; returns from official AMFI data (via mfapi). For information only; past performance is not a guarantee of future returns.</p>
    </Section>
  );
}
