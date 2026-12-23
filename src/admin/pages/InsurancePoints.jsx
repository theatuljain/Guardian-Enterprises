import { useState } from 'react';
import { TbExternalLink, TbPlus, TbTrash } from 'react-icons/tb';
import {
  insuranceCategories, defaultCategoryPartners, partnersKey,
  PARTNER_POINTS_MIN, PARTNER_POINTS_MAX,
} from '../../data/insurance';
import { insurancePages } from '../../data/pages';
import CompanyLogo from '../../components/CompanyLogo';
import { siteUrl } from '../registry';
import { PageTitle, Card, TextInput, ListEditor, Button, SaveBar } from '../ui';
import { useEditor, requireFilled } from '../useEditor';
import { withUniqueKeys } from '../dataset';
import HighlightLines from '../HighlightLines';

const defaultStatLabel = (slug) =>
  slug === 'life' || slug === 'term' ? 'Claim settlement ratio*'
  : slug === 'motor' ? 'Cashless garages*'
  : slug === 'health' ? 'Network hospitals*'
  : 'Network hospitals*';

const blank = (slug) => ({ id: '', name: '', color: '', stat: { v: '', l: defaultStatLabel(slug) }, points: ['', ''] });

function PartnerCard({ partner: p, onChange, onRemove }) {
  const set = (patch) => onChange({ ...p, ...patch });
  return (
    <Card>
      <div className="mb-4 flex items-start gap-3">
        <CompanyLogo id={p.id} name={p.name || '?'} color={p.color} size="md" />
        <input
          value={p.name}
          maxLength={40}
          placeholder="Partner name"
          onChange={(e) => set({ name: e.target.value })}
          className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 font-heading text-base font-bold text-navy outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        />
        <button type="button" aria-label="Remove partner" onClick={onRemove} className="mt-1 rounded-md p-1.5 text-rose-600 hover:bg-rose-50"><TbTrash /></button>
      </div>
      <div className="mb-4 grid grid-cols-[1fr_1.4fr] gap-2">
        <TextInput label="Stat value" value={p.stat?.v || ''} maxLength={12} placeholder="99.5%" onChange={(v) => set({ stat: { ...p.stat, v } })} />
        <TextInput label="Stat label" value={p.stat?.l || ''} maxLength={30} placeholder="Claim settlement ratio*" onChange={(v) => set({ stat: { ...p.stat, l: v } })} />
      </div>
      <p className="mb-1.5 text-xs font-medium text-slate-500">Bullet points ({PARTNER_POINTS_MIN}–{PARTNER_POINTS_MAX})</p>
      <ListEditor
        items={p.points}
        onChange={(points) => set({ points })}
        min={PARTNER_POINTS_MIN}
        max={PARTNER_POINTS_MAX}
        newItem={() => ''}
        addLabel="Add point"
        renderItem={(text, update) => <TextInput value={text} maxLength={60} placeholder="e.g. Tax benefits under section 80C" onChange={update} />}
      />
    </Card>
  );
}

function CategoryEditor({ slug }) {
  const ed = useEditor(
    partnersKey(slug),
    defaultCategoryPartners(slug),
    (rows) => {
      if (!rows.length) return 'Add at least one partner.';
      if (rows.some((r) => !r.name.trim())) return 'Every partner needs a name.';
      const pts = rows.map((r) => requireFilled(r.points, [null])).find(Boolean);
      return pts || null;
    },
    (rows) => withUniqueKeys(rows, 'id', 'name'),
  );
  const { draft, edit } = ed;
  const setAt = (i, v) => edit(draft.map((p, j) => (j === i ? v : p)));

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => edit([...draft, blank(slug)])}><TbPlus /> Add partner</Button>
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        {draft.map((p, i) => (
          <PartnerCard key={i} partner={p} onChange={(v) => setAt(i, v)} onRemove={() => edit(draft.filter((_, j) => j !== i))} />
        ))}
      </div>
      <div className="sticky bottom-0 z-10 mt-5 rounded-2xl border border-slate-200 bg-white px-5 shadow-lg">
        <SaveBar editor={ed} />
      </div>
    </>
  );
}

export default function InsurancePoints() {
  const [slug, setSlug] = useState(insuranceCategories[0].slug);
  const category = insuranceCategories.find((c) => c.slug === slug);

  return (
    <>
      <PageTitle title="Insurance Partners" sub="Add, remove and edit the partner boxes shown on each insurance type.">
        <a href={siteUrl(`/products/insurance/${slug}`)} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-brand-600 hover:bg-brand-50">
          <TbExternalLink /> View {category.short} page
        </a>
      </PageTitle>

      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {insuranceCategories.map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setSlug(c.slug)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ring-1 transition ${c.slug === slug ? 'bg-navy text-white ring-navy' : 'bg-white text-slate-600 ring-slate-200 hover:ring-brand-300'}`}
          >
            {c.short}
          </button>
        ))}
      </div>

      <CategoryEditor key={slug} slug={slug} />
      <p className="mt-3 text-xs text-slate-400">Logos are matched by partner name automatically where a logo file exists; others show initials.</p>
      {insurancePages[slug]?.stats && (
        <div className="mt-6">
          <HighlightLines key={slug} path={`/products/insurance/${slug}`} defaults={insurancePages[slug].stats} />
        </div>
      )}
    </>
  );
}
