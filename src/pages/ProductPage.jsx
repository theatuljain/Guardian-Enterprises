import { useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiCheckCircle } from 'react-icons/fi';
import { PageHero, Section, SectionHeading, FeatureGrid, Steps, CTABanner, InfoTable } from '../components/ui/Blocks';
import { fade } from '../components/ui/motion';
import { tradePages, productPages, insurancePages, loanPages } from '../data/pages';
import CompanyLogo from '../components/CompanyLogo';
import TopStocks from '../components/TopStocks';
import UsStocks from '../components/UsStocks';
import FdRates from '../components/FdRates';
import { leadUrl } from '../services/leads';
import { useContent } from '../services/content';
import { pageTextKey, mergePageText } from '../data/pageText';
import { partnersKey, defaultCategoryPartners } from '../data/insurance';

const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

function EMICalculator({ principal = 500000, rate = 10.5 }) {
  const [p, setP] = useState(principal);
  const [r, setR] = useState(rate);
  const [n, setN] = useState(60);
  const mr = r / 1200;
  const emi = mr ? (p * mr * (1 + mr) ** n) / ((1 + mr) ** n - 1) : p / n;
  const total = emi * n;
  const interest = total - p;
  const pPct = (p / total) * 100;
  const fields = [
    { label: 'Loan amount', v: p, set: setP, min: 50000, max: Math.max(principal * 4, 1000000), step: 10000, fmt: inr(p) },
    { label: 'Interest rate (p.a.)', v: r, set: setR, min: 6, max: 24, step: 0.05, fmt: `${r.toFixed(2)}%` },
    { label: 'Tenure (months)', v: n, set: setN, min: 6, max: 360, step: 6, fmt: `${n} months` },
  ];
  return (
    <motion.div variants={fade} className="grid gap-6 rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-5">
      <div className="space-y-6 lg:col-span-3">
        {fields.map((f) => (
          <div key={f.label}>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-slate-600">{f.label}</span>
              <span className="rounded-md bg-brand-50 px-2.5 py-1 font-bold text-brand-600">{f.fmt}</span>
            </div>
            <input type="range" min={f.min} max={f.max} step={f.step} value={f.v} onChange={(e) => f.set(Number(e.target.value))} />
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center justify-center rounded-2xl bg-slate-50 p-6 lg:col-span-2">
        <div className="relative h-36 w-36 rounded-full" style={{ background: `conic-gradient(#3355D1 0 ${pPct}%, #8FA4E6 ${pPct}% 100%)` }}>
          <div className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-white">
            <span className="text-[11px] text-slate-400">Monthly EMI</span>
            <span className="font-heading text-lg font-extrabold text-navy">{inr(emi)}</span>
          </div>
        </div>
        <div className="mt-5 w-full space-y-2 text-sm">
          <p className="flex justify-between"><span className="flex items-center gap-2 text-slate-500"><span className="h-2.5 w-2.5 rounded-full bg-brand-500" />Principal</span><b className="text-slate-800">{inr(p)}</b></p>
          <p className="flex justify-between"><span className="flex items-center gap-2 text-slate-500"><span className="h-2.5 w-2.5 rounded-full bg-brand-300" />Interest</span><b className="text-slate-800">{inr(interest)}</b></p>
          <p className="flex justify-between border-t border-slate-200 pt-2"><span className="text-slate-500">Total payable</span><b className="text-navy">{inr(total)}</b></p>
        </div>
      </div>
    </motion.div>
  );
}

/** Insurance partner box. The whole list (add/remove/points) is managed from the admin panel. */
function PartnerCard({ partner: p, from }) {
  const points = p.points || [];
  return (
    <motion.div variants={fade} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }} className="flex flex-col rounded-3xl border border-slate-100 bg-white p-7 shadow-sm transition-shadow hover:shadow-[0_24px_50px_-20px_rgba(14,30,91,0.3)]">
      <CompanyLogo id={p.id} name={p.name} color={p.color} size="xl" className="self-start" />
      <p className="mt-4 font-heading text-xl font-extrabold text-navy">{p.name}</p>
      {p.stat?.v && <p className="mt-0.5 text-xs text-slate-500">{p.stat.l}: <b className="text-emerald-600">{p.stat.v}</b></p>}
      <ul className="mb-6 mt-5 space-y-2.5">
        {points.map((t, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-slate-600"><FiCheckCircle className="mt-0.5 shrink-0 text-emerald-500" /> {t}</li>
        ))}
      </ul>
      <Link to={leadUrl(from, p.id)} aria-label={`Apply now: ${p.name}`} className="btn-shine mt-auto rounded-lg bg-brand-500 py-3 text-center font-semibold text-white transition hover:bg-brand-600">Apply Now</Link>
    </motion.div>
  );
}

/** Live partner grid for an insurance category. */
function InsurancePartners({ page }) {
  const partners = useContent(partnersKey(page.category), defaultCategoryPartners(page.category));
  if (!partners.length) return null;
  return (
    <Section className="bg-[#F6F8FC]">
      <SectionHeading eyebrow="Our partners" title={page.partnersTitle} sub="Compare plans side by side — same premium as the insurer, plus free claim support." />
      <div className={`grid gap-6 sm:grid-cols-2 ${partners.length === 4 ? '' : 'lg:grid-cols-3'}`}>
        {partners.map((p) => <PartnerCard key={p.id} partner={p} from={page.lead.from} />)}
      </div>
      <p className="mt-6 text-center text-[11px] text-slate-400">*Indicative figures based on insurers' public disclosures; please verify the latest numbers before buying.</p>
    </Section>
  );
}

export function ProductTemplate({ page: base }) {
  const override = useContent(pageTextKey(base.lead?.from), null);
  const page = mergePageText(base, override);
  return (
    <>
      <PageHero {...page} />

      {page.topStocks && <TopStocks />}

      {page.usStocks && <UsStocks />}

      {page.fdTable && <FdRates />}

      {page.features && (
        <Section className="bg-white">
          <SectionHeading eyebrow="Features" title={page.featuresTitle} />
          <FeatureGrid items={page.features} />
        </Section>
      )}

      {page.category && (
        <InsurancePartners page={page} />
      )}

      {page.plans && (
        <Section className="bg-white">
          <SectionHeading eyebrow="Plans" title={page.plansTitle} sub="Indicative premiums. Final premium depends on age, cover and the insurer's underwriting." />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {page.plans.map((pl) => (
              <motion.div key={pl.name} variants={fade} whileHover={{ y: -6 }} className="flex flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-xl hover:shadow-navy/10">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-600">{pl.type}</span>
                </div>
                <p className="mt-3 flex-1 font-heading font-bold text-navy">{pl.name}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div><p className="text-slate-400">Cover</p><p className="font-bold text-slate-800">{pl.cover}</p></div>
                  <div><p className="text-slate-400">Premium</p><p className="font-bold text-slate-800">{pl.premium}</p></div>
                </div>
                <Link to={leadUrl(page.lead.from)} className="mt-4 block rounded-lg border border-brand-500 py-2 text-center text-sm font-semibold text-brand-500 transition hover:bg-brand-500 hover:text-white">Get quote</Link>
              </motion.div>
            ))}
          </div>
        </Section>
      )}

      {page.emi && (
        <Section className="bg-[#F6F8FC]">
          <SectionHeading eyebrow="EMI calculator" title="Plan your EMI before you borrow" />
          <EMICalculator principal={page.emi.principal} rate={page.emi.rate} />
        </Section>
      )}

      {page.table && (
        <Section className="bg-white">
          <SectionHeading title={page.table.title} />
          <InfoTable head={page.table.head} rows={page.table.rows} />
        </Section>
      )}

      <Section className="bg-white">
        <SectionHeading eyebrow="How it works" title="Get started in 4 simple steps" />
        <Steps steps={page.steps} />
      </Section>

      <CTABanner {...page.banner} to={leadUrl(page.lead.from)} />
    </>
  );
}

/** Adds the lead source, so the form page knows where the visitor came from. */
const withLead = (pages, slug, prefix) => pages[slug] && { ...pages[slug], lead: { from: prefix + slug } };

export function TradeRoute() {
  const { slug } = useParams();
  const page = withLead(tradePages, slug, '');
  return page ? <ProductTemplate key={slug} page={page} /> : <Navigate to="/" replace />;
}
export function ProductRoute() {
  const { slug } = useParams();
  const page = withLead(productPages, slug, '');
  return page ? <ProductTemplate key={slug} page={page} /> : <Navigate to="/" replace />;
}
export function InsuranceRoute() {
  const { slug } = useParams();
  const page = withLead(insurancePages, slug, 'insurance-');
  return page ? <ProductTemplate key={slug} page={page} /> : <Navigate to="/products/insurance" replace />;
}
export function LoanRoute() {
  const { slug } = useParams();
  const page = withLead(loanPages, slug, 'loan-');
  return page ? <ProductTemplate key={slug} page={page} /> : <Navigate to="/products/loans" replace />;
}
