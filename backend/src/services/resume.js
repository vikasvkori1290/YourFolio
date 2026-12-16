import { PDFParse } from 'pdf-parse';

export async function parseResume(data) {
  const pdf = new PDFParse({ data });
  try {
    const { text } = await pdf.getText({ first: 8, pageJoiner: '' });
    if (!text.trim()) return null;
    const lines = text
      .split('\n')
      .map((x) => x.trim())
      .filter(Boolean);
    const fields = {
      name: lines.shift(),
      contact: text.match(/[\w.+-]+@[\w.-]+\.\w+/)?.[0] || '',
      sections: [],
    };
    let section;
    for (const line of lines) {
      if (
        /^(professional |technical |work |relevant |personal |career |selected )?(summary|objective|profile|about me|experience|employment|education|skills|projects|certifications|achievements|languages|interests|awards|publications|internships|volunteering):?$/i.test(
          line,
        )
      ) {
        section = { title: line, text: '' };
        fields.sections.push(section);
      } else if (section) section.text += (section.text ? '\n' : '') + line;
      else if (!fields.role && !line.includes('@')) fields.role = line;
      else fields.bio = (fields.bio || '') + line + '\n';
    }
    return fields;
  } finally {
    await pdf.destroy();
  }
}
