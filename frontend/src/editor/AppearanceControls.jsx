import { fonts, layoutOptions } from '../data/appearance.js';

const fontChoices = Object.fromEntries(
  Object.entries(fonts).map(([key, font]) => [key, font.label]),
);
const controls = [
  ['headingFont', 'Heading font', fontChoices],
  ['bodyFont', 'Body font', fontChoices],
  ['navigation', 'Navigation style', layoutOptions.navigation],
  ['cards', 'Card style', layoutOptions.cards],
];

export function AppearanceControls({ appearance = {}, onChange }) {
  return (
    <fieldset className="grid gap-3 rounded-xl border border-[#dce4db] p-3">
      <legend className="px-2 font-semibold">Typography and layout</legend>
      {controls.map(([key, label, choices]) => (
        <label className="grid gap-1" key={key}>
          {label}
          <select
            value={appearance[key] ?? ''}
            onChange={(event) => onChange({ ...appearance, [key]: event.target.value })}
          >
            <option value="">Template default</option>
            {Object.entries(choices).map(([value, name]) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </select>
        </label>
      ))}
      <label className="flex items-center gap-2">
        <input
          className="!w-auto"
          type="checkbox"
          checked={appearance.projectControls !== false}
          onChange={(event) => onChange({ ...appearance, projectControls: event.target.checked })}
        />
        Show project search and filters
      </label>
    </fieldset>
  );
}
