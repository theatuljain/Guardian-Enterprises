/*
  Admin panel, served only on the admin sub-domain (admin.<domain>; admin.localhost in dev).
  The sidebar mirrors the public website so a non-technical user finds things fast.
  Access is protected by Supabase Auth — a signed-in admin is required (see services/auth.js).
*/
import { useEffect, useState } from 'react';
import { Routes, Route, NavLink, Navigate, useLocation, useParams } from 'react-router-dom';
import {
  TbLayoutDashboard, TbUsers, TbHome, TbExternalLink, TbMenu2, TbX,
  TbArticle, TbSettings, TbInfoCircle, TbPhoto, TbChartCandle, TbBox, TbChevronRight, TbBolt,
  TbLogout, TbUserCircle,
} from 'react-icons/tb';
import infinity from '../assets/brand/infinity.png';
import { useAuth, signOut, myUsername } from '../services/auth';
import { LoginScreen, ResetScreen } from './Auth';
import { siteUrl } from './registry';
import { tradeMenu, productMenu, findTrade, findProduct } from './pagesConfig';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import HomePage from './pages/HomePage';
import AboutAdmin from './pages/AboutAdmin';
import GalleryAdmin from './pages/GalleryAdmin';
import SiteSettings from './pages/SiteSettings';
import InsurancePoints from './pages/InsurancePoints';
import IpoList from './pages/IpoList';
import FdRatesAdmin from './pages/FdRatesAdmin';
import BondsAdmin from './pages/BondsAdmin';
import MtfAdmin from './pages/MtfAdmin';
import LoansAdmin from './pages/LoansAdmin';
import PageText from './pages/PageText';
import LivePage from './pages/LivePage';
import Account from './pages/Account';
import HighlightLines from './HighlightLines';

/* ---- editors chosen by page kind ---- */
/* Appends the page's hero highlight-lines editor below any data editor, so every
   page's hero stats are editable from admin — whether its data is live (API) or manual. */
function WithHero({ cfg, children }) {
  return (
    <div className="space-y-6">
      {children}
      {cfg.stats && <HighlightLines path={cfg.path} defaults={cfg.stats} />}
    </div>
  );
}

function editorFor(cfg) {
  switch (cfg.kind) {
    case 'api': return <LivePage cfg={cfg} />;        // LivePage already adds the hero editor
    case 'text': return <PageText cfg={cfg} />;       // PageText already adds the hero editor
    case 'fd': return <WithHero cfg={cfg}><FdRatesAdmin /></WithHero>;
    case 'ipo': return <WithHero cfg={cfg}><IpoList /></WithHero>;
    case 'bonds': return <WithHero cfg={cfg}><BondsAdmin /></WithHero>;
    case 'mtf': return <MtfAdmin />;                  // MtfAdmin already adds the hero editor
    case 'insurance': return <WithHero cfg={cfg}><InsurancePoints /></WithHero>;
    case 'loans': return <WithHero cfg={cfg}><LoansAdmin /></WithHero>;
    default: return <Navigate to="/" replace />;
  }
}

function TradeEditor() {
  const { slug } = useParams();
  const cfg = findTrade(slug);
  return cfg ? editorFor(cfg) : <Navigate to="/" replace />;
}
function ProductEditor() {
  const { slug } = useParams();
  const cfg = findProduct(slug);
  return cfg ? editorFor(cfg) : <Navigate to="/" replace />;
}

/* ---- sidebar ---- */
const menu = [
  { group: 'Overview', items: [{ to: '/', label: 'Dashboard', icon: TbLayoutDashboard }] },
  { group: 'Leads', items: [{ to: '/leads', label: 'All Leads', icon: TbUsers }] },
  {
    group: 'Pages',
    items: [
      { to: '/home', label: 'Home Page', icon: TbHome },
      { label: 'Trade & Invest', icon: TbChartCandle, base: '/trade', children: tradeMenu },
      { label: 'Products', icon: TbBox, base: '/products', children: productMenu },
      { to: '/about', label: 'About Page', icon: TbInfoCircle },
      { to: '/gallery', label: 'Gallery', icon: TbPhoto },
      { to: '/footer', label: 'Footer', icon: TbSettings },
    ],
  },
  { group: 'Coming soon', items: [{ label: 'Blogs & News', icon: TbArticle }] },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`;

function ExpandableItem({ item, onNavigate }) {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(pathname.startsWith(item.base));
  return (
    <li>
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white">
        <item.icon className="text-lg" /> {item.label}
        <TbChevronRight className={`ml-auto text-base transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <ul className="mb-1 ml-4 mt-0.5 space-y-0.5 border-l border-white/10 pl-2">
          {item.children.map((c) => (
            <li key={c.to}>
              <NavLink to={c.to} onClick={onNavigate} className={linkClass}>
                <span className="flex-1 truncate">{c.label}</span>
                {c.api && <span className="flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-emerald-300"><TbBolt className="text-[10px]" /> Live</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

function Sidebar({ onNavigate }) {
  return (
    <nav className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <img src={infinity} alt="" className="h-7" />
        <div className="leading-tight">
          <p className="font-brand text-sm font-extrabold tracking-wide text-white">GUARDIAN</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-silver">Admin</p>
        </div>
      </div>
      <div className="flex-1 space-y-5 overflow-y-auto px-3 pb-6">
        {menu.map((m) => (
          <div key={m.group}>
            <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{m.group}</p>
            <ul className="space-y-0.5">
              {m.items.map((it) =>
                it.children ? (
                  <ExpandableItem key={it.label} item={it} onNavigate={onNavigate} />
                ) : (
                  <li key={it.label}>
                    {it.to ? (
                      <NavLink to={it.to} end={it.to === '/'} onClick={onNavigate} className={linkClass}>
                        <it.icon className="text-lg" /> {it.label}
                      </NavLink>
                    ) : (
                      <span className="flex cursor-not-allowed items-center gap-2.5 px-3 py-2 text-sm text-slate-500">
                        <it.icon className="text-lg" /> {it.label}
                        <span className="ml-auto rounded bg-white/5 px-1.5 py-0.5 text-[10px]">Soon</span>
                      </span>
                    )}
                  </li>
                ),
              )}
            </ul>
          </div>
        ))}
      </div>
      <a href={siteUrl()} target="_blank" rel="noopener" className="m-3 flex items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5">
        <TbExternalLink /> Open website
      </a>
    </nav>
  );
}

function HeaderAccount() {
  const [name, setName] = useState('');
  useEffect(() => { myUsername().then((n) => n && setName(n)); }, []);
  return (
    <div className="ml-auto flex items-center gap-2">
      <NavLink to="/account" className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 sm:inline-flex">
        <TbUserCircle className="text-lg" /> {name || 'Account'}
      </NavLink>
      <button type="button" onClick={() => signOut()} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
        <TbLogout /> Sign out
      </button>
    </div>
  );
}

function AdminShell() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-slate-100 font-body">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-navy lg:block">
        <Sidebar />
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-navy">
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <button type="button" aria-label="Open menu" className="rounded-lg p-1.5 text-navy hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)}>
            {open ? <TbX className="text-2xl" /> : <TbMenu2 className="text-2xl" />}
          </button>
          <p className="truncate font-heading font-bold text-navy">Guardian Enterprises</p>
          <HeaderAccount />
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/trade/:slug" element={<TradeEditor />} />
            <Route path="/products/:slug" element={<ProductEditor />} />
            <Route path="/about" element={<AboutAdmin />} />
            <Route path="/gallery" element={<GalleryAdmin />} />
            <Route path="/footer" element={<SiteSettings />} />
            <Route path="/account" element={<Account />} />
            {/* legacy links from the old sidebar */}
            <Route path="/settings" element={<Navigate to="/footer" replace />} />
            <Route path="/insurance" element={<Navigate to="/products/insurance" replace />} />
            <Route path="/ipo" element={<Navigate to="/products/ipo" replace />} />
            <Route path="/bonds" element={<Navigate to="/products/corporate-bonds" replace />} />
            <Route path="/fd-rates" element={<Navigate to="/trade/fixed-deposits" replace />} />
            <Route path="/highlights" element={<Navigate to="/home" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function AdminApp() {
  const { session, recovery, endRecovery } = useAuth();

  useEffect(() => {
    document.title = 'Admin · Guardian Enterprises';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  if (recovery) return <ResetScreen onDone={endRecovery} />;
  if (session === undefined) {
    return <div className="grid min-h-screen place-items-center bg-navy text-sm text-silver">Loading…</div>;
  }
  if (!session) return <LoginScreen />;
  return <AdminShell />;
}
