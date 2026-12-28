/*
  Mutual-fund NAV + returns from mfapi.in (official AMFI data, free, no key).
  For each scheme code returns { nav, date, name, r1, r3, r5 } (returns in %).
*/
function parse(dmy) {
  const [d, m, y] = dmy.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}

// NAV at or just before `daysAgo` days back (history is newest-first).
function navBack(history, daysAgo) {
  const target = Date.now() - daysAgo * 86400000;
  for (const h of history) {
    if (parse(h.date) <= target) return Number(h.nav);
  }
  return null;
}

function cagr(now, then, years) {
  if (!then || then <= 0) return null;
  return +(((now / then) ** (1 / years) - 1) * 100).toFixed(1);
}

export async function fundsLive(codes) {
  const out = {};
  await Promise.all(
    codes.map(async (code) => {
      try {
        const res = await fetch(`https://api.mfapi.in/mf/${code}`);
        if (!res.ok) return;
        const d = await res.json();
        const hist = d.data || [];
        if (!hist.length) return;
        const nav = Number(hist[0].nav);
        out[code] = {
          nav,
          date: hist[0].date,
          name: d.meta?.scheme_name || '',
          r1: cagr(nav, navBack(hist, 365), 1),
          r3: cagr(nav, navBack(hist, 365 * 3), 3),
          r5: cagr(nav, navBack(hist, 365 * 5), 5),
        };
      } catch { /* skip this fund */ }
    }),
  );
  return out;
}
