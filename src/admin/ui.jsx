/* Building blocks shared by the admin pages. */
import { useRef, useState } from 'react';
import { TbArrowUp, TbArrowDown, TbTrash, TbPlus, TbCheck, TbAlertTriangle, TbRotate, TbUpload, TbX, TbPhoto, TbEye, TbEyeOff } from 'react-icons/tb';
import { readImage } from './image';

export function PageTitle({ title, sub, children }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-navy">{title}</h1>
        {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Card({ title, sub, children, className = '' }) {
  return (
    <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 ${className}`}>
      {title && <h2 className="font-heading text-base font-bold text-navy">{title}</h2>}
      {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
      <div className={title || sub ? 'mt-4' : ''}>{children}</div>
    </section>
  );
}

const btn = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600 disabled:bg-slate-300',
  ghost: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50',
  danger: 'text-rose-600 hover:bg-rose-50 disabled:opacity-30',
};
export function Button({ variant = 'primary', className = '', ...props }) {
  return <button type="button" className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed ${btn[variant]} ${className}`} {...props} />;
}

export function TextInput({ label, value, onChange, maxLength, placeholder, type = 'text', className = '' }) {
  const [show, setShow] = useState(false);
  const isPw = type === 'password';
  return (
    <label className={`block min-w-0 ${className}`}>
      {label && <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>}
      <div className="relative">
        <input
          type={isPw && show ? 'text' : type}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 ${isPw ? 'pr-10' : ''}`}
        />
        {isPw && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? 'Hide password' : 'Show password'}
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 hover:text-slate-600"
          >
            {show ? <TbEyeOff /> : <TbEye />}
          </button>
        )}
      </div>
    </label>
  );
}

export function Select({ label, value, onChange, options, className = '' }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      {label && <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
      >
        {options.map((o) => {
          const [val, text] = Array.isArray(o) ? o : [o, o];
          return <option key={val} value={val}>{text}</option>;
        })}
      </select>
    </label>
  );
}

/** Round photo picker: upload an image (stored inline) or remove it. */
export function ImageInput({ value, onChange, fallback }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setBusy(true);
    try {
      onChange(await readImage(file));
    } catch (err) {
      setError(err.message || 'Could not read that image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full bg-slate-100 text-sm font-bold text-slate-500 ring-1 ring-slate-200">
        {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : (fallback || <TbPhoto className="text-xl text-slate-400" />)}
      </span>
      <div className="min-w-0">
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={pick} />
        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" onClick={() => ref.current?.click()} disabled={busy}><TbUpload /> {busy ? 'Reading…' : value ? 'Change photo' : 'Upload photo'}</Button>
          {value && <Button variant="danger" onClick={() => onChange('')}><TbX /> Remove</Button>}
        </div>
        {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : <p className="mt-1 text-xs text-slate-400">Square photo works best. Kept small automatically.</p>}
      </div>
    </div>
  );
}

export function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition ${checked ? 'bg-brand-500' : 'bg-slate-300'}`}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
      </button>
      {label}
    </label>
  );
}

/**
 * A list the admin can add to, remove from and reorder, kept between `min` and `max` items.
 * renderItem(item, update) draws the fields of one row.
 */
export function ListEditor({ items, onChange, min, max, newItem, addLabel, renderItem }) {
  const set = (i, value) => onChange(items.map((it, j) => (j === i ? value : it)));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div>
      <ol className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="rounded-xl bg-slate-50 p-3 sm:flex sm:items-end sm:gap-2">
            <span className="mb-2.5 hidden w-5 shrink-0 text-center text-xs font-bold text-slate-400 sm:block">{i + 1}</span>
            <div className="min-w-0 flex-1">{renderItem(item, (v) => set(i, v))}</div>
            <div className="mt-2 flex shrink-0 items-center justify-between sm:mb-0.5 sm:mt-0">
              <span className="text-xs font-bold text-slate-400 sm:hidden">Line {i + 1}</span>
              <div className="flex">
              <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)} className="rounded-md p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"><TbArrowUp /></button>
              <button type="button" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="rounded-md p-1.5 text-slate-500 hover:bg-white disabled:opacity-30"><TbArrowDown /></button>
              <button type="button" aria-label="Remove" disabled={items.length <= min} onClick={() => onChange(items.filter((_, j) => j !== i))} className={`rounded-md p-1.5 ${btn.danger}`}><TbTrash /></button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-3 flex items-center justify-between gap-3">
        <Button variant="ghost" disabled={items.length >= max} onClick={() => onChange([...items, newItem()])}><TbPlus /> {addLabel}</Button>
        <span className="text-xs text-slate-400">{items.length} of {max} (minimum {min})</span>
      </div>
    </div>
  );
}

export function SaveBar({ editor, children }) {
  const { dirty, busy, status, save, reset, customised } = editor;
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
      <div className="min-w-[180px] flex-1 text-sm">
        {status ? (
          <span className={`flex items-center gap-1.5 ${status.ok ? 'text-emerald-600' : 'text-rose-600'}`}>
            {status.ok ? <TbCheck /> : <TbAlertTriangle />} {status.text}
          </span>
        ) : (
          <span className="text-slate-400">{dirty ? 'You have unsaved changes.' : customised ? 'Showing your saved values.' : 'Showing the original values.'}</span>
        )}
      </div>
      <div className="ml-auto flex flex-wrap justify-end gap-2">
        {children}
        <Button variant="ghost" disabled={busy || !customised} onClick={reset}><TbRotate /> Reset to original</Button>
        <Button disabled={busy || !dirty} onClick={save}>{busy ? 'Saving…' : 'Save changes'}</Button>
      </div>
    </div>
  );
}
