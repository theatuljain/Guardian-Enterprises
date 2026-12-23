/*
  Admin authentication (Supabase Auth).

  The owner can sign in with their username (mobile / email / anything) OR their
  email. A username is resolved to the account email by the `email_for_login`
  database function, then Supabase checks the password.

  Forgot-password emails go to the account email. Clicking the link re-opens the
  admin in "recovery" mode where a new password can be set.
*/
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

async function resolveEmail(login) {
  const value = login.trim();
  if (value.includes('@')) return value;
  const { data, error } = await supabase.rpc('email_for_login', { login: value });
  if (error) throw new Error('Could not sign in. Please try again.');
  return data || null;
}

/** session: undefined = loading, null = signed out, object = signed in. */
export function useAuth() {
  const [session, setSession] = useState(supabase ? undefined : null);
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    if (!supabase) return undefined;
    let alive = true;
    supabase.auth.getSession().then(({ data }) => { if (alive) setSession(data.session); });
    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
      setSession(next);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  return { session, recovery, endRecovery: () => setRecovery(false) };
}

export async function signInWithLogin(login, password) {
  const email = await resolveEmail(login);
  if (!email) throw new Error('Invalid username or password.');
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error('Invalid username or password.');
}

export async function sendReset(login) {
  const email = await resolveEmail(login);
  if (!email) throw new Error('No account found for that username or email.');
  const base = window.location.origin + (window.location.pathname.startsWith('/admin') ? '/admin' : '');
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: base });
  if (error) throw new Error('Could not send the reset email. Please try again.');
}

export async function updatePassword(password) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(error.message || 'Could not update the password.');
}

export async function updateUsername(username) {
  const name = username.trim();
  if (!name) throw new Error('Username cannot be empty.');
  const { data: u } = await supabase.auth.getUser();
  const id = u?.user?.id;
  if (!id) throw new Error('Not signed in.');
  const { error } = await supabase.from('admin_profiles').update({ username: name }).eq('user_id', id);
  if (error) {
    if (error.code === '23505') throw new Error('That username is already taken.');
    throw new Error('Could not update the username.');
  }
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut();
}

/** The signed-in admin's chosen username (for display). */
export async function myUsername() {
  const { data: u } = await supabase.auth.getUser();
  const id = u?.user?.id;
  if (!id) return null;
  const { data } = await supabase.from('admin_profiles').select('username').eq('user_id', id).maybeSingle();
  return data?.username || u?.user?.email || null;
}
