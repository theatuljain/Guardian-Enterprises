/* What each page/sub-page in the admin sidebar is, and where its defaults come from. */
import { tradePages, productPages } from '../data/pages';
import { hubHeroStats } from '../data/heroStats';

/*
  kind:
    'text'  -> editable hero/features/banner text (PageText editor)
    'api'   -> data comes live from an API, nothing to edit (LivePage) + highlight lines
    'fd' | 'ipo' | 'bonds' | 'mtf' | 'insurance' | 'loans' -> its own data editor
*/
export const tradePagesConfig = [
  { slug: 'stocks', label: 'Stocks', path: '/trade/stocks', kind: 'api', live: 'Live stock prices from SmartAPI / Upstox', from: 'stocks', page: tradePages.stocks, stats: tradePages.stocks.stats },
  { slug: 'us-stocks', label: 'US Stocks', path: '/trade/us-stocks', kind: 'api', live: 'Live US prices from Finnhub', from: 'us-stocks', page: tradePages['us-stocks'], stats: tradePages['us-stocks'].stats },
  { slug: 'intraday', label: 'Intraday', path: '/trade/intraday', kind: 'text', from: 'intraday', page: tradePages.intraday, stats: tradePages.intraday.stats },
  { slug: 'futures-options', label: 'Futures & Options', path: '/trade/futures-options', kind: 'text', from: 'futures-options', page: tradePages['futures-options'], stats: tradePages['futures-options'].stats },
  { slug: 'commodities', label: 'Commodities', path: '/trade/commodities', kind: 'text', from: 'commodities', page: tradePages.commodities, stats: tradePages.commodities.stats },
  { slug: 'fixed-deposits', label: 'Fixed Deposits', path: '/trade/fixed-deposits', kind: 'fd', from: 'fixed-deposits', page: tradePages['fixed-deposits'], stats: tradePages['fixed-deposits'].stats },
  { slug: 'sip', label: 'SIP', path: '/trade/sip', kind: 'text', from: 'sip', page: tradePages.sip, stats: tradePages.sip.stats },
];

export const productPagesConfig = [
  { slug: 'demat-account', label: 'Demat Account', path: '/products/demat-account', kind: 'text', from: 'demat-account', page: productPages['demat-account'], stats: productPages['demat-account'].stats },
  { slug: 'mutual-funds', label: 'Mutual Funds', path: '/products/mutual-funds', kind: 'api', live: 'Live NAV & returns from mfapi', from: 'mutual-funds', page: productPages['mutual-funds'], stats: productPages['mutual-funds'].stats },
  { slug: 'ipo', label: 'IPO', path: '/products/ipo', kind: 'ipo', stats: hubHeroStats['/products/ipo'] },
  { slug: 'corporate-bonds', label: 'Corporate Bonds', path: '/products/corporate-bonds', kind: 'bonds', stats: hubHeroStats['/products/corporate-bonds'] },
  { slug: 'mtf', label: 'MTF', path: '/products/mtf', kind: 'mtf', stats: hubHeroStats['/products/mtf'] },
  { slug: 'insurance', label: 'Insurance', path: '/products/insurance', kind: 'insurance', stats: hubHeroStats['/products/insurance'] },
  { slug: 'loans', label: 'Loans', path: '/products/loans', kind: 'loans', stats: hubHeroStats['/products/loans'] },
  { slug: 'pro-insights', label: 'Pro Insights', path: '/products/pro-insights', kind: 'text', from: 'pro-insights', page: productPages['pro-insights'], stats: productPages['pro-insights'].stats },
];

export const findTrade = (slug) => tradePagesConfig.find((p) => p.slug === slug);
export const findProduct = (slug) => productPagesConfig.find((p) => p.slug === slug);

/* Sidebar menus that mirror the website's Trade & Invest and Products menus exactly.
   Some pages (IPO, Corporate Bonds, MTF) appear in both — they open the same editor. */
const slugOf = (to) => to.split('/').pop();
const isApi = (to) => (to.startsWith('/trade/') ? findTrade(slugOf(to)) : findProduct(slugOf(to)))?.kind === 'api';
const withApi = (items) => items.map((it) => ({ ...it, api: isApi(it.to) }));

export const tradeMenu = withApi([
  { to: '/trade/stocks', label: 'Stocks' },
  { to: '/products/ipo', label: 'IPO' },
  { to: '/trade/us-stocks', label: 'US Stocks' },
  { to: '/products/corporate-bonds', label: 'Corporate Bonds' },
  { to: '/trade/fixed-deposits', label: 'Fixed Deposits' },
  { to: '/trade/sip', label: 'SIP' },
  { to: '/trade/intraday', label: 'Intraday Trading' },
  { to: '/trade/futures-options', label: 'Futures & Options' },
  { to: '/trade/commodities', label: 'Commodities' },
  { to: '/products/mtf', label: 'Margin Trading (MTF)' },
]);

export const productMenu = withApi([
  { to: '/products/demat-account', label: 'Demat Account' },
  { to: '/products/mutual-funds', label: 'Mutual Funds' },
  { to: '/products/insurance', label: 'Insurance' },
  { to: '/products/ipo', label: 'IPO' },
  { to: '/products/pro-insights', label: 'Pro Insights' },
  { to: '/products/loans', label: 'Loans' },
  { to: '/products/mtf', label: 'MTF' },
  { to: '/products/corporate-bonds', label: 'Corporate Bonds' },
]);
