import { ProjectFields } from './ProjectFields.jsx';
import { isProjects } from '../data/projects.js';
import { api } from '../services/api.js';
import { Upload, Plus, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { blank } from '../data/portfolio.js';

const pdfLimit = import.meta.env.VITE_VERCEL_DEPLOYMENT ? 4 : 10;
const photoLimit = import.meta.env.VITE_VERCEL_DEPLOYMENT ? 4 : 5;
const mebibyte = 1024 * 1024;

export function ContentPanel({ draft, patch, run, setMessage, resumeProvider }) {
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
        Import CV with AI
        <input
          hidden
          type="file"
          accept="application/pdf"
          onChange={(e) => {
            const file = e.target.files[0];
            e.target.value = '';
            if (!file) return;
            if (
              (draft.name || sections.some((s) => s.text || s.projects?.length)) &&
              !confirm('Replace current content with this resume?')
            )
              return;
            run(async () => {
              if (file.size > pdfLimit * mebibyte)
                throw Error(`Maximum PDF size is ${pdfLimit} MB.`);
              const useKimi =
                resumeProvider === 'kimi' &&
                confirm(
                  'Send rendered CV pages to Kimi through NVIDIA NIM to read and organize your CV? Choose Cancel to import locally.',
                );
              const { importInfo, ...fields } = await api(
                useKimi ? 'pdf?provider=kimi' : 'pdf',
                file,
              );
              patch({ ...blank, ...fields });
              const extraction = importInfo?.extraction === 'kimi-vision' ? 'Kimi Vision · ' : '';
              const method =
                extraction +
                (importInfo?.provider === 'kimi'
                  ? 'Kimi'
                  : (importInfo?.kimiUnavailable ? 'Kimi unavailable · ' : '') +
                    (importInfo?.ai ? 'Local AI' : 'Basic parser'));
              const fallback = useKimi && !extraction ? ' Used the PDF text layer.' : '';
              setMessage(
                method +
                  ' · ' +
                  fields.sections.length +
                  ' sections imported.' +
                  fallback +
                  ' Review before publishing.',
              );
            });
          }}
        />
      </label>
      <p className="text-xs text-[#52685e]">
        PDF · Up to {pdfLimit} MB. Cloud extraction supports scans up to 10 pages. Local import
        requires selectable text.
      </p>
      {Object.entries({
        name: 'Full name',
        role: 'Headline',
        contact: 'Public email',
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
      <div className="grid gap-2">
        <label>
          Profile photo
          <input
            className="block w-full rounded-lg border border-[#cbd7ce] p-2 text-sm"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.currentTarget.files[0];
              event.currentTarget.value = '';
              if (!file) return;
              run(async () => {
                if (file.size > photoLimit * mebibyte)
                  throw Error(`Choose a photo up to ${photoLimit} MB.`);
                const { photo } = await api('photo', file);
                patch({ photo });
                setMessage('Photo uploaded. Save your draft or publish to keep the change.');
              });
            }}
          />
        </label>
        <p className="text-xs text-[#52685e]">JPEG, PNG, or WebP up to {photoLimit} MB.</p>
        {draft.photo && (
          <div className="flex items-center gap-3">
            <img
              src={draft.photo}
              alt="Current profile photo"
              className="size-12 rounded-full object-cover"
            />
            <button type="button" className="underline" onClick={() => patch({ photo: '' })}>
              Remove from portfolio
            </button>
          </div>
        )}
      </div>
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
          {isProjects(s) ? (
            <ProjectFields section={s} onChange={(fields) => change(i, fields)} />
          ) : (
            <textarea
              placeholder="Add details or links…"
              value={s.text}
              onChange={(e) => change(i, { text: e.target.value })}
            />
          )}
        </div>
      ))}
      <button
        className="btn"
        onClick={() => patch({ sections: [...sections, { title: 'New section', text: '' }] })}
      >
        <Plus size={17} /> Add section
      </button>
      {!sections.some(isProjects) && (
        <button
          className="btn"
          onClick={() =>
            patch({ sections: [...sections, { title: 'Projects', text: '', projects: [] }] })
          }
        >
          Add project section
        </button>
      )}
    </>
  );
}
