import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiArrowRight, FiSliders, FiX } from 'react-icons/fi';
import { TbStarFilled } from 'react-icons/tb';
import { Container, PageHero, Section, SectionHeading, CTABanner } from '../components/ui/Blocks';
import { fade, stagger } from '../components/ui/motion';
import CompanyLogo from '../components/CompanyLogo';
import { productPages } from '../data/pages';
import { leadUrl } from '../services/leads';
import { funds, amcs, fundCategories, collections, getAmc } from '../data/funds';
import LiveFunds from '../components/LiveFunds';

const pct = (n) => `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`;
const riskColor = {
  Low: 'bg-emerald-50 text-emerald-700',
  'Low to Moderate': 'bg-emerald-50 text-emerald-700',
  Moderate: 'bg-amber-50 text-amber-700',
  High: 'bg-orange-50 text-orange-700',
  'Very High': 'bg-rose-50 text-rose-700',
};

function Stars({ n }) {
  return (
    <span className="flex text-[11px]">
      {[1, 2, 3, 4, 5].map((i) => <TbStarFilled key={i} className={i <= n ? 'text-amber-400' : 'text-slate-200'} />)}
    </span>
  );
}

function AmcLogo({ id, size = 'md' }) {
  const a = getAmc(id);
  return <CompanyLogo id={id} name={a.short} color={a.color} size={size} />;
}

function FundRow({ f }) {
  return (
    <motion.div layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <Link to={leadUrl('mutual-funds', f.slug)} className="group grid grid-cols-12 items-center gap-3 border-b border-slate-100 px-4 py-4 transition-colors last:border-0 hover:bg-brand-50/40 sm:px-5">
        <div className="col-span-12 flex items-center gap-3 sm:col-span-6">
          <AmcLogo id={f.amc} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-navy transition-colors group-hover:text-brand-600">{f.name}</p>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500">{f.sub}</span>
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${riskColor[f.risk]}`}>{f.risk}</span>
              <Stars n={f.rating} />
            </div>
          </div>
        </div>
        {[['1Y', f.returns.y1], ['3Y', f.returns.y3], ['5Y', f.returns.y5]].map(([k, v]) => (
          <div key={k} className="col-span-3 text-right sm:col-span-1">
            <p className="text-[10px] text-slate-400 sm:hidden">{k}</p>
            <p className={`text-sm font-bold ${v >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>{pct(v)}</p>
          </div>
        ))}
        <div className="col-span-3 text-right sm:col-span-1">
          <p className="text-[10px] text-slate-400 sm:hidden">Exp.</p>
          <p className="text-sm text-slate-600">{f.expense}%</p>
        </div>
        <div className="col-span-12 flex justify-end sm:col-span-2">
          <span className="rounded-lg border border-brand-500 px-4 py-1.5 text-sm font-semibold text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">Invest</span>
        </div>
      </Link>
    </motion.div>
  );
}

const sorts = {
  y3: ['3Y returns', (a, b) => b.returns.y3 - a.returns.y3],
  y5: ['5Y returns', (a, b) => b.returns.y5 - a.returns.y5],
  y1: ['1Y returns', (a, b) => b.returns.y1 - a.returns.y1],
  aum: ['Fund size', (a, b) => b.aum - a.aum],
  expense: ['Lowest expense', (a, b) => a.expense - b.expense],
  rating: ['Rating', (a, b) => b.rating - a.rating],
};

function Filters({ cats, setCats, risks, setRisks, amcSel, setAmcSel, minRating, setMinRating }) {
  const toggle = (arr, set, v) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const Box = ({ checked, onChange, label }) => (
    <label className="flex cursor-pointer items-center gap-2.5 py-1 text-sm text-slate-600 hover:text-navy">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 rounded accent-[#3355D1]" />
      {label}
    </label>
  );
  return (
    <div className="space-y-6">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Category</p>
        {fundCategories.map((c) => <Box key={c.key} checked={cats.includes(c.key)} onChange={() => toggle(cats, setCats, c.key)} label={c.label} />)}
      </div>
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Risk</p>
        {['Low to Moderate', 'Moderate', 'High', 'Very High'].map((r) => <Box key={r} checked={risks.includes(r)} onChange={() => toggle(risks, setRisks, r)} label={r} />)}
      </div>
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Rating</p>
        <div className="flex gap-2">
          {[0, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setMinRating(n)} className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${minRating === n ? 'bg-navy text-white' : 'bg-slate-100 text-slate-600'}`}>{n ? `${n}★+` : 'All'}</button>
          ))}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Fund house</p>
        <div className="max-h-56 overflow-y-auto pr-1">
          {amcs.map((a) => <Box key={a.id} checked={amcSel.includes(a.id)} onChange={() => toggle(amcSel, setAmcSel, a.id)} label={a.short} />)}
        </div>
      </div>
    </div>
  );
}

export default function MutualFunds() {
  const listRef = useRef(null);
  const [q, setQ] = useState('');
  const [cats, setCats] = useState([]);
  const [risks, setRisks] = useState([]);
  const [amcSel, setAmcSel] = useState([]);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState('y3');
  const [col, setCol] = useState(null);
  const [showFilters, setShowFilters] = useState(false);

  const list = useMemo(() => {
    const c = collections.find((x) => x.key === col);
    return funds
      .filter((f) => (!cats.length || cats.includes(f.category)) && (!risks.length || risks.includes(f.risk)) && (!amcSel.length || amcSel.includes(f.amc)) && f.rating >= minRating && (!c || c.filter(f)) && f.name.toLowerCase().includes(q.toLowerCase()))
      .sort(sorts[sort][1]);
  }, [q, cats, risks, amcSel, minRating, sort, col]);

  const activeCount = cats.length + risks.length + amcSel.length + (minRating ? 1 : 0) + (col ? 1 : 0);
  const filterProps = { cats, setCats, risks, setRisks, amcSel, setAmcSel, minRating, setMinRating };

  const showCategory = (key) => {
    setCats([key]);
    setCol(null);
    listRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <PageHero {...productPages['mutual-funds']} lead={{ from: 'mutual-funds' }} />

      <LiveFunds />

      <Container className="pt-8">
        <div className="mb-6 grid items-end gap-5 lg:grid-cols-2">
          <div>
            <h2 className="font-heading text-2xl font-extrabold text-navy sm:text-3xl">Explore all funds</h2>
            <p className="mt-2 text-sm text-slate-500 sm:text-base">Compare {funds.length} direct mutual funds by returns, risk and cost.</p>
          </div>
          <div className="relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search funds" placeholder="Search funds, e.g. small cap, HDFC, index" className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-slate-800 shadow-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10" />
          </div>
        </div>
        <motion.div initial="hidden" animate="visible" variants={stagger} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {collections.map((c) => (
            <motion.button
              key={c.key}
              variants={fade}
              whileHover={{ y: -4 }}
              onClick={() => setCol(col === c.key ? null : c.key)}
              className={`rounded-2xl border p-4 text-left shadow-lg shadow-navy/5 transition ${col === c.key ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-100 bg-white'}`}
            >
              <p className={`font-heading text-sm font-bold ${col === c.key ? '' : 'text-navy'}`}>{c.label}</p>
              <p className={`mt-0.5 text-[11px] ${col === c.key ? 'text-white/80' : 'text-slate-500'}`}>{c.desc}</p>
            </motion.button>
          ))}
        </motion.div>
      </Container>

      <Container className="py-10">
        <div ref={listRef} className="grid scroll-mt-24 gap-6 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-heading font-bold text-navy">Filters</p>
                {activeCount > 0 && (
                  <button onClick={() => { setCats([]); setRisks([]); setAmcSel([]); setMinRating(0); setCol(null); }} className="text-xs font-semibold text-brand-500">Clear all</button>
                )}
              </div>
              <Filters {...filterProps} />
            </div>
          </aside>

          <div className="lg:col-span-9">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm text-slate-500"><b className="text-navy">{list.length}</b> funds</p>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowFilters(true)} className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 lg:hidden">
                  <FiSliders /> Filters {activeCount > 0 && <span className="rounded-full bg-brand-500 px-1.5 text-[10px] text-white">{activeCount}</span>}
                </button>
                <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-brand-500">
                  {Object.entries(sorts).map(([k, [l]]) => <option key={k} value={k}>Sort: {l}</option>)}
                </select>
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="hidden grid-cols-12 gap-3 border-b border-slate-100 bg-slate-50 px-5 py-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-400 sm:grid">
                <span className="col-span-6">Fund</span><span className="col-span-1 text-right">1Y</span><span className="col-span-1 text-right">3Y</span><span className="col-span-1 text-right">5Y</span><span className="col-span-1 text-right">Expense</span><span className="col-span-2" />
              </div>
              <AnimatePresence mode="popLayout">
                {list.map((f) => <FundRow key={f.slug} f={f} />)}
              </AnimatePresence>
              {!list.length && <p className="px-5 py-14 text-center text-sm text-slate-400">No funds match these filters.</p>}
            </div>
            <p className="mt-3 text-[11px] text-slate-400">Returns are annualised (CAGR) for 3Y/5Y and indicative for illustration. Mutual fund investments are subject to market risks; read all scheme-related documents carefully.</p>
          </div>
        </div>
      </Container>

      <Section className="bg-[#F6F8FC]">
        <SectionHeading eyebrow="By category" title="Find funds by category" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {fundCategories.map((c) => (
            <motion.div key={c.key} variants={fade} whileHover={{ y: -5 }}>
              <button type="button" onClick={() => showCategory(c.key)} className="group flex h-full w-full items-center text-left justify-between rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-xl hover:shadow-navy/10">
                <div>
                  <p className="font-heading font-bold text-navy group-hover:text-brand-600">{c.label}</p>
                  <p className="text-xs text-slate-500">{c.desc} · {funds.filter((f) => f.category === c.key).length} funds</p>
                  <p className="mt-2 text-[11px] text-slate-400">{c.subs.join(' · ')}</p>
                </div>
                <FiArrowRight className="shrink-0 text-brand-500 transition-transform group-hover:translate-x-1" />
              </button>
            </motion.div>
          ))}
        </div>
      </Section>

      <Section className="bg-white">
        <SectionHeading eyebrow="Fund houses" title="Invest with India's top AMCs" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {amcs.map((a) => (
            <motion.div key={a.id} variants={fade} whileHover={{ y: -5 }}>
              <Link to={leadUrl('mutual-funds', a.id)} className="group flex h-full flex-col items-center rounded-2xl border border-slate-100 bg-white p-4 text-center shadow-sm transition-shadow hover:shadow-lg">
                <AmcLogo id={a.id} size="lg" />
                <p className="mt-2 text-xs font-bold text-navy">{a.short}</p>
                <p className="text-[10px] text-slate-400">AUM {a.aum}</p>
                <span className="mt-3 w-full rounded-lg border border-brand-500 py-1 text-xs font-semibold text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">Invest</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </Section>

      <CTABanner {...productPages['mutual-funds'].banner} to={leadUrl('mutual-funds')} />

      <AnimatePresence>
        {showFilters && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-navy-deep/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowFilters(false)} />
            <motion.div className="fixed bottom-0 left-0 right-0 z-[61] max-h-[80vh] overflow-y-auto rounded-t-3xl bg-white p-5 lg:hidden" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 300, damping: 32 }}>
              <div className="mb-4 flex items-center justify-between"><p className="font-heading font-bold text-navy">Filters</p><button onClick={() => setShowFilters(false)} aria-label="Close filters"><FiX size={20} /></button></div>
              <Filters {...filterProps} />
              <button onClick={() => setShowFilters(false)} className="mt-6 w-full rounded-lg bg-brand-500 py-3 font-semibold text-white">Show {list.length} funds</button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
