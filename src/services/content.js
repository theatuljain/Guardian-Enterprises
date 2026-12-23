/*
  Website content that the admin panel can change.

  Every editable block reads its value with useContent(key, defaultValue):
  until the admin saves something for that key, the default from the code is shown.

  Storage is the Supabase `content` table (key -> jsonb value):
  - the website reads it with the public (anon) key — anyone can read
  - the admin writes it only while signed in — Row Level Security enforces this
  Without Supabase configured (no env), the code defaults are shown and nothing saves.
*/
import { useSyncExternalStore } from 'react';
import { supabase, hasSupabase } from './supabase';

/** True when there is a backend to save admin changes to. */
export const hasBackend = hasSupabase;

let cache = {};
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Loads all saved content. Called once before the app renders, and again when the tab regains focus. */
export async function loadContent() {
  if (!supabase) return;
  try {
    const { data, error } = await supabase.from('content').select('key, value');
    if (error || !data) return;
    const next = {};
    for (const row of data) next[row.key] = row.value;
    cache = next;
    emit();
  } catch { /* offline or no backend: defaults stay */ }
}

/** Saved value for `key`, or `fallback` when the admin has not changed it. */
export function useContent(key, fallback) {
  const value = useSyncExternalStore(subscribe, () => cache[key]);
  return value ?? fallback;
}

export const isCustomised = (key) => cache[key] !== undefined;

/**
 * Non-hook read, for data files and helper functions that run outside React.
 * Content is loaded before the app renders, so this already has the saved value.
 */
export const contentValue = (key, fallback) => cache[key] ?? fallback;

/** Saves a value. Pass null to go back to the default. Requires a signed-in admin. */
export async function saveContent(key, value) {
  if (!supabase) throw new Error('No backend configured');
  const clearing = value === null || value === undefined;
  if (clearing) {
    const { error } = await supabase.from('content').delete().eq('key', key);
    if (error) throw error;
  } else {
    const { error } = await supabase.from('content').upsert({ key, value }, { onConflict: 'key' });
    if (error) throw error;
  }
  const next = { ...cache };
  if (clearing) delete next[key];
  else next[key] = value;
  cache = next;
  emit();
}

if (typeof window !== 'undefined') window.addEventListener('focus', loadContent);
