import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const modelPath = fileURLToPath(
  new URL('../../data/models/Xenova/all-MiniLM-L6-v2/', import.meta.url),
);
const labels = {
  Education: [
    'Education and training, academic qualifications',
    'University degrees, undergraduate studies, coursework and grades',
  ],
  Experience: [
    'Employment history, professional work experience',
    'Job responsibilities, positions held, career, employer',
  ],
  Skills: [
    'Technical skills, digital competencies and expertise',
    'Programming languages, frameworks, databases and developer tools',
  ],
  Projects: [
    'Portfolio projects, things I built and developed',
    'Personal projects, apps, project contributions and technology stack',
  ],
  Certifications: ['Courses, certificates, professional certifications and licenses'],
  Awards: ['Honours, awards and achievements, competition prizes'],
  Languages: ['Language proficiency, mother tongue, native and foreign languages'],
  About: [
    'Professional summary, personal profile and career objective',
    'About me, introduction, who I am',
  ],
  Volunteering: ['Volunteer service, community involvement, leadership activities'],
  Publications: ['Research papers, published articles and publications'],
  Internships: ['Internship experience and apprenticeships'],
  Interests: ['Hobbies and personal interests'],
  Headline: ['Job title, professional occupation, student, engineer, designer or developer'],
};
const examples = Object.entries(labels).flatMap(([title, samples]) =>
  samples.map((text) => ({ title, text })),
);
let loading;
async function createClassifier() {
  const { pipeline } = await import('@huggingface/transformers');
  const model = await pipeline('feature-extraction', modelPath, {
    dtype: 'q8',
    local_files_only: true,
    session_options: { intraOpNumThreads: 2, interOpNumThreads: 1 },
  });
  async function embed(lines) {
    const vectors = [];
    for (let i = 0; i < lines.length; i += 8) {
      const result = await model(
        lines.slice(i, i + 8).map((s) => s.slice(0, 220)),
        { pooling: 'mean', normalize: true },
      );
      vectors.push(...result.tolist());
    }
    return vectors;
  }
  const anchors = await embed(examples.map((x) => x.text));
  return async (lines) => {
    const vectors = await embed(lines);
    return new Map(
      lines.map((line, i) => {
        let best = { score: -1 };
        for (const [j, anchor] of anchors.entries()) {
          const score = anchor.reduce((sum, value, k) => sum + value * vectors[i][k], 0);
          if (score > best.score) best = { title: examples[j].title, score };
        }
        return [line, best];
      }),
    );
  };
}
export async function classifyResume(lines) {
  if (!existsSync(modelPath + 'onnx/model_quantized.onnx')) return null;
  try {
    loading ??= createClassifier();
    const classify = await loading;
    return await classify([...new Set(lines)].slice(0, 160));
  } catch (error) {
    loading = undefined;
    console.warn('Local CV model unavailable:', error.name);
    return null;
  }
}
