import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { emptyProject, projectsFor } from '../data/projects.js';

export function ProjectFields({ section, onChange }) {
  const projects = projectsFor(section);
  const [expanded, setExpanded] = useState(null);
  function save(next) {
    onChange({ projects: next, text: '' });
  }
  return (
    <div className="project-fields">
      {!section.projects && section.text && (
        <details>
          <summary>Edit imported text</summary>
          <textarea value={section.text} onChange={(e) => onChange({ text: e.target.value })} />
          <small>
            Use a blank line between projects. Editing a card converts this text to individual
            fields.
          </small>
        </details>
      )}
      {projects.map((project, index) => (
        <details key={index} open={expanded === index}>
          <summary
            onClick={(event) => {
              event.preventDefault();
              setExpanded(expanded === index ? null : index);
            }}
          >
            {project.name || 'Untitled project'}
          </summary>
          {Object.entries({
            name: 'Project name',
            date: 'Dates',
            description: 'Description',
            stack: 'Technologies (comma separated)',
            demo: 'Live demo URL',
            source: 'Source code URL',
            image: 'Cover image URL',
          }).map(([field, label]) => {
            const Tag = field === 'description' ? 'textarea' : 'input';
            const link = ['demo', 'source', 'image'].includes(field);
            return (
              <label key={field}>
                {label}
                <Tag
                  type={link ? 'url' : undefined}
                  placeholder={link ? 'https://…' : undefined}
                  value={project[field] || ''}
                  onChange={(e) =>
                    save(
                      projects.map((item, i) =>
                        i === index ? { ...item, [field]: e.target.value } : item,
                      ),
                    )
                  }
                />
              </label>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setExpanded(null);
              save(projects.filter((_, i) => i !== index));
            }}
          >
            <Trash2 size={14} /> Remove project
          </button>
        </details>
      ))}
      <button
        type="button"
        onClick={() => {
          setExpanded(projects.length);
          save([...projects, { ...emptyProject }]);
        }}
      >
        <Plus size={16} />
        Add project
      </button>
    </div>
  );
}
