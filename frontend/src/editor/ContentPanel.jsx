import { api } from '../services/api.js';
import { Upload, Plus, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { blank } from '../data/portfolio.js';

export function ContentPanel({ draft, patch, run, setMessage }) {
  const sections = draft.sections;
  function change(i, v) {
    patch({ sections: sections.map((s, j) => (i === j ? { ...s, ...v } : s)) });
  }
  function move(i, j) {
    const a = [...sections];
    a.splice(j, 0, ...a.splice(i, 1));
    patch({ sections: a });
  }
  return (
    <>
      <label className="upload">
        <Upload size={17} />
        Import resume PDF
        <input
          hidden
          type="file"
          accept="application/pdf"
          onChange={(e) => {
            const file = e.target.files[0];
            e.target.value = '';
            if (!file) return;
            if (
              (draft.name || sections.some((s) => s.text)) &&
              !confirm('Replace current content with this resume?')
            )
              return;
            run(async () => {
              if (file.size > 10485760) throw Error('Maximum PDF size is 10 MB.');
              const r = await api('pdf', file);
              patch({ ...blank, ...r });
              setMessage('Review imported details before publishing.');
            });
          }}
        />
      </label>
      {Object.entries({
        name: 'Full name',
        role: 'Headline',
        contact: 'Public email',
        photo: 'Photo URL (https)',
        bio: 'About',
      }).map(([k, label]) => {
        const Tag = k === 'bio' ? 'textarea' : 'input';
        return (
          <label key={k}>
            {label}
            <Tag value={draft[k] || ''} onChange={(e) => patch({ [k]: e.target.value })} />
          </label>
        );
      })}
      {sections.map((s, i) => (
        <div className="groupbox" key={i}>
          <div className="flex items-center gap-2">
            <input
              aria-label="Section title"
              value={s.title}
              onChange={(e) => change(i, { title: e.target.value })}
            />
            <button title="Move up" disabled={!i} onClick={() => move(i, i - 1)}>
              <ArrowUp size={16} />
            </button>
            <button
              title="Move down"
              disabled={i === sections.length - 1}
              onClick={() => move(i, i + 1)}
            >
              <ArrowDown size={16} />
            </button>
            <button
              title="Delete section"
              onClick={() => patch({ sections: sections.filter((_, j) => i !== j) })}
            >
              <Trash2 size={16} />
            </button>
          </div>
          <textarea
            placeholder="Add details or links…"
            value={s.text}
            onChange={(e) => change(i, { text: e.target.value })}
          />
        </div>
      ))}
      <button
        className="btn"
        onClick={() => patch({ sections: [...sections, { title: 'New section', text: '' }] })}
      >
        <Plus size={17} /> Add section
      </button>
    </>
  );
}
