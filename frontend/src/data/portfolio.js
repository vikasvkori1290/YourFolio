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
      text: 'Forma — A collaborative design system\n\nAtlas — A travel journal for explorers',
    },
    { title: 'Experience', text: 'Design Engineer · Studio North' },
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
