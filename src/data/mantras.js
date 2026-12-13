/*
  The five mantras in the app, with their deity artwork and theme colours
  (colours from the app's lib/models/mantra_data.dart, Material palette shades).
  tone   — dark colour that sits behind/under the artwork (cards, fades)
  accent — the app's secondaryColor.shade300: ring, mala count, streak, reset button
  deep   — primaryColor.shade700: dialog titles and icons
  soft   — primaryColor.shade100: dialog icon backgrounds
  grad   — primaryColor.shade500 → secondaryColor.shade500: dialog buttons
*/
export const MANTRAS = [
  {
    name: 'Radhe Radhe',
    deity: 'Shri Radha Krishna',
    img: '/mantras/radha.webp',
    tone: '#4a3410',
    accent: '#ffb74d',
    deep: '#e64a19',
    soft: '#ffccbc',
    grad: ['#ff5722', '#ff9800'],
  },
  {
    name: 'Om Namah Shivay',
    deity: 'Lord Shiva',
    img: '/mantras/shiva.webp',
    tone: '#0f1a3a',
    accent: '#7986cb',
    deep: '#1976d2',
    soft: '#bbdefb',
    grad: ['#2196f3', '#3f51b5'],
  },
  {
    name: 'Shree Ram Jay Ram',
    deity: 'Shri Ram',
    img: '/mantras/ram.webp',
    tone: '#6e2600',
    accent: '#ff8a65',
    deep: '#f57c00',
    soft: '#ffe0b2',
    grad: ['#ff9800', '#ff5722'],
  },
  {
    name: 'Om Namo Bhagwate Vasudevay',
    deity: 'Shri Krishna',
    img: '/mantras/krishna.webp',
    tone: '#2a1530',
    accent: '#ba68c8',
    deep: '#512da8',
    soft: '#d1c4e9',
    grad: ['#673ab7', '#9c27b0'],
  },
  {
    name: 'Om Gan Ganpate Namo Namah',
    deity: 'Shri Ganesha',
    img: '/mantras/ganesha.webp',
    tone: '#5a1902',
    accent: '#ff8a65',
    deep: '#d32f2f',
    soft: '#ffcdd2',
    grad: ['#f44336', '#ff5722'],
  },
];
