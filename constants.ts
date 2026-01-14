export const SCALES = {
  MIN: 1,
  MAX: 4,
};

export const TEAMS = [
  "Data, Analytics",
  "Data Science",
  "PPC",
  "ProductOps",
  "Growth",
  "Business",
  "Platform",
  "Content",
  "Cross function"
];

export const COLORS = {
  primary: '#4F46E5', // Indigo 600
  secondary: '#10B981', // Emerald 500
  accent: '#F59E0B', // Amber 500
  danger: '#EF4444', // Red 500
  dark: '#1F2937', // Gray 800
  chart: [
    '#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088FE', '#00C49F', '#FFBB28', '#FF8042'
  ]
};

export const calculateVelocity = (impact: number, quality: number, time: number): number => {
  if (time === 0) return 0;
  return (impact * quality) / time;
};