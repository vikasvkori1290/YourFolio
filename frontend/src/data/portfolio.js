export const themes = [
  ['Alpine', '#f9faf6', '#182d27', '#236348'],
  ['Orbit', '#0b091b', '#fafaff', '#b7a2ff'],
  ['Studio', '#fff8e9', '#301e18', '#eb5935'],
  ['Bloom', '#fff1e8', '#522139', '#b53165'],
  ['Terminal', '#081411', '#b8ffcb', '#76f395'],
  ['Coastal', '#effaff', '#143457', '#1179a5'],
  ['Mono', '#fff', '#161616', '#343434'],
  ['Dusk', '#21182e', '#fff0ef', '#ff947f'],
  ['Grid', '#efedf6', '#25145a', '#6548dd'],
  ['Press', '#f9f4eb', '#241d16', '#a33621'],
  ['Citrus', '#efffc8', '#163423', '#b6f436'],
  ['Ember', '#130e0c', '#fff7ef', '#ff845b'],
];
export const sample = {
  name: 'Alex Morgan',
  role: 'Product Designer & Developer',
  bio: 'I turn complex ideas into simple, useful digital products.',
  contact: 'hello@example.com',
  sections: [
    {
      title: 'Selected projects',
      text: '',
      projects: [
        {
          name: 'YourFolio',
          stack: 'React, Node.js, MongoDB',
          description:
            'A portfolio builder that turns a CV into an editable website. Import your work, switch designs and publish a single link.',
          source: 'https://github.com/vikasvkori1290/YourFolio',
        },
        {
          name: 'Atlas',
          stack: 'React, Maps',
          description:
            'A travel journal for explorers. Organize a trip around a map and keep photos, notes and favourite places together.',
        },
        {
          name: 'Forma',
          stack: 'Figma, Design systems',
          description:
            'A collaborative design system for small product teams. Shared patterns bring accessible forms and consistent navigation to every screen.',
        },
      ],
    },
    { title: 'Skills', text: 'React, JavaScript, Node.js, Figma, UI design, Prototyping' },
    {
      title: 'Experience',
      text: 'Design Engineer · Studio North\nBuilding tools for designers and developers.\n\nProduct Designer · Forma\nDesigned shared components for web products.',
    },
  ],
};
export const blank = {
  name: '',
  role: '',
  bio: '',
  contact: '',
  sections: ['Experience', 'Education', 'Skills', 'Projects'].map((title) => ({ title, text: '' })),
};
export const platforms = [
  'GitHub',
  'Dev.to',
  'Medium',
  'Hashnode',
  'LeetCode',
  'Codeforces',
  'Stack Overflow',
  'LinkedIn',
];
