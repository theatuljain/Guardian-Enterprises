/*
  Everything about leads goes through this file.

  leadUrl(from, item)  -> link to the common form page, e.g. /apply?from=stocks&item=HDFCBANK
  submitLead(lead)     -> saves one lead to the Supabase `leads` table (anyone may insert)
  fetchLeads()         -> all leads, newest first (admin panel; signed-in admin only)

  Without Supabase configured, leads are kept in the visitor's own browser only
  (localStorage key `ge_leads`) and do NOT reach the team.
*/
import { supabase } from './supabase';

const STORE = 'ge_leads';
const LAST_PAGE = 'ge_last_page';

export const LEAD_PATH = '/apply';

export const leadUrl = (from, item) => `${LEAD_PATH}?${new URLSearchParams(item ? { from, item } : { from })}`;

export const cleanMobile = (v) => v.replace(/\D/g, '').slice(0, 10);
export const isValidMobile = (v) => /^[6-9]\d{9}$/.test(v);
export const isValidName = (v) => v.trim().length >= 2;

/** Remember the page the visitor was on before opening the form. */
export function rememberPage(path) {
  try { sessionStorage.setItem(LAST_PAGE, path); } catch { /* storage blocked */ }
}
export function lastPage() {
  try { return sessionStorage.getItem(LAST_PAGE); } catch { return null; }
}

/**
 * Builds the record that is stored for every lead.
 * `context` comes from resolveLead() in src/data/leadSources.js.
 */
export function buildLead({ name, mobile, context, page }) {
  return {
    name: name.trim(),
    mobile,
    source: context.source, // e.g. 'stocks', 'mutual-funds', 'insurance-life'
    sourceLabel: context.sourceLabel, // e.g. 'Life Insurance'
    itemId: context.itemId || null, // e.g. 'hdfc-life'
    itemName: context.itemName || null, // e.g. 'HDFC Life'
    page: page || context.page, // page the visitor came from
    createdAt: new Date().toISOString(),
  };
}

// The admin UI uses camelCase; the database columns are snake_case.
const toRow = (l) => ({
  name: l.name,
  mobile: l.mobile,
  source: l.source,
  source_label: l.sourceLabel ?? null,
  item_id: l.itemId ?? null,
  item_name: l.itemName ?? null,
  page: l.page ?? null,
  created_at: l.createdAt,
});
const fromRow = (r) => ({
  name: r.name,
  mobile: r.mobile,
  source: r.source,
  sourceLabel: r.source_label,
  itemId: r.item_id,
  itemName: r.item_name,
  page: r.page,
  createdAt: r.created_at,
});

export async function submitLead(lead) {
  if (supabase) {
    const { error } = await supabase.from('leads').insert(toRow(lead));
    if (error) throw new Error('Could not submit. Please try again.');
    return;
  }
  const all = JSON.parse(localStorage.getItem(STORE) || '[]');
  localStorage.setItem(STORE, JSON.stringify([...all, lead]));
}

/** All leads, newest first (admin panel). */
export async function fetchLeads() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(`Leads fetch failed`);
  return (data || []).map(fromRow);
}
