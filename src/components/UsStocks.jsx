import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SectionHeading, Section } from './ui/Blocks';
import { fade } from './ui/motion';
import { fetchUs } from '../services/market';
import { usStocks } from '../data/usStocks';
import { leadUrl } from '../services/leads';

const usd = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function UsStocks() {
  const [data, setData] = useState({});
  useEffect(() => {
    let on = true;
    fetchUs(usStocks.map((s) => s.symbol)).then((d) => on && setData(d)).catch(() => {});
    return () => { on = false; };
  }, []);

  return (
    <Section className="bg-white">
      <SectionHeading eyebrow="US Markets" title="Popular US Stocks" sub="Live prices from US exchanges — invest in global giants from India." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {usStocks.map((s) => {
          const q = data[s.symbol];
          const up = q ? q.pct >= 0 : true;
          return (
            <motion.div key={s.symbol} variants={fade} initial="hidden" animate="visible" whileHover={{ y: -6 }} className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-[0_24px_50px_-20px_rgba(14,30,91,0.3)]">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy/5 font-heading text-xs font-extrabold text-navy">{s.symbol.slice(0, 4)}</span>
                <span className="text-[11px] font-semibold text-slate-400">{s.symbol}</span>
              </div>
              <p className="mt-3 font-heading font-bold text-navy">{s.name}</p>
              <div className="mt-auto pt-4">
                <p className="font-heading text-xl font-extrabold text-navy">{q ? usd(q.price) : '—'}</p>
                {q && Number.isFinite(q.pct) && (
                  <p className={`text-xs font-bold ${up ? 'text-emerald-600' : 'text-rose-500'}`}>{up ? '+' : ''}{q.pct.toFixed(2)}%</p>
                )}
              </div>
              <Link to={leadUrl('us-stocks', s.symbol)} aria-label={`Invest: ${s.name}`} className="btn-shine mt-4 rounded-lg bg-brand-500 py-2 text-center text-sm font-semibold text-white transition hover:bg-brand-600">Invest</Link>
            </motion.div>
          );
        })}
      </div>
      <p className="mt-6 text-center text-[11px] text-slate-400">Live US market prices, for information only. This is not a recommendation to buy.</p>
    </Section>
  );
}
