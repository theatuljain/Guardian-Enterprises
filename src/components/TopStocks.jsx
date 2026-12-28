import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import CompanyLogo from './CompanyLogo';
import { SectionHeading, Section } from './ui/Blocks';
import { fade } from './ui/motion';
import { loadNiftyTop, dayChange } from '../services/marketData';
import { leadUrl } from '../services/leads';

const price = (n) => n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function TopStocks() {
  const [list, setList] = useState([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let on = true;
    loadNiftyTop().then((d) => on && setList(d)).catch(() => on && setFailed(true));
    return () => { on = false; };
  }, []);

  return (
    <Section className="bg-white">
      <SectionHeading eyebrow="Nifty 50" title="Top 10 Stocks" sub="Largest companies in the Nifty 50 by index weight." />
      {failed && <p className="text-center text-sm text-slate-500">Stock prices could not be loaded. Please try again in a while.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {list.map((s) => {
          const c = dayChange(s);
          const up = c.value >= 0;
          return (
            <motion.div key={s.symbol} variants={fade} initial="hidden" animate="visible" whileHover={{ y: -6 }} className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-[0_24px_50px_-20px_rgba(14,30,91,0.3)]">
              <div className="flex items-start justify-between gap-2">
                <CompanyLogo id={s.logo} name={s.name} color={s.color} size="lg" />
                <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700" title="Weight in Nifty 50">{s.weight}%</span>
              </div>
              <p className="mt-3 font-heading font-bold leading-snug text-navy">{s.name}</p>
              <p className="text-[11px] text-slate-400">{s.symbol} · {s.sector}</p>
              <div className="mt-auto pt-4">
                <p className="font-heading text-xl font-extrabold text-navy">₹{price(s.ltp)}</p>
                <p className={`text-xs font-bold ${up ? 'text-emerald-600' : 'text-rose-500'}`}>{up ? '+' : '−'}{price(Math.abs(c.value))} ({Math.abs(c.pct).toFixed(2)}%)</p>
              </div>
              <Link to={leadUrl('stocks', s.symbol)} aria-label={`Buy now: ${s.name}`} className="btn-shine mt-4 rounded-lg bg-brand-500 py-2 text-center text-sm font-semibold text-white transition hover:bg-brand-600">Buy Now</Link>
            </motion.div>
          );
        })}
      </div>
      <p className="mt-6 text-center text-[11px] text-slate-400">Prices are delayed and shown for information only. Index weights are indicative. This is not a recommendation to buy.</p>
    </Section>
  );
}
