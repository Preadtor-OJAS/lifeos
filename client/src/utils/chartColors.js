/**
 * Centralized multicolour data visualization palette for LifeOS Recharts components.
 * Designed for clear segment separation and accessibility on smoky obsidian surfaces.
 */

export const CHART_PALETTE = [
  '#66FCF1', // Electric Cyan
  '#A78BFA', // Lavender Purple
  '#60A5FA', // Sky Blue
  '#FBBF24', // Amber Gold
  '#FB7185', // Rose Pink
  '#34D399', // Emerald Green
  '#FB923C', // Soft Orange
  '#818CF8', // Indigo
];

export const CHART_THEME = {
  /** Spacing stroke matching translucent #1F2833/50 card over #0B0C10 */
  segmentStroke: '#12171E',
  gridStroke: 'rgba(197, 198, 199, 0.1)',
  axisText: '#C5C6C7',
  tooltipBg: 'rgba(11, 12, 16, 0.94)',
  tooltipBorder: 'rgba(197, 198, 199, 0.18)',
};

/**
 * Consistent category-to-color mapping (case-insensitive lookup via getCategoryColor).
 * Aliases cover both manual form options and Gemini-extracted category names.
 */
export const EXPENSE_CATEGORY_COLORS = {
  'food & dining': '#66FCF1', // Electric Cyan
  food: '#66FCF1',
  groceries: '#66FCF1',

  shopping: '#A78BFA', // Lavender Purple

  transportation: '#60A5FA', // Sky Blue
  transport: '#60A5FA',
  travel: '#60A5FA',

  other: '#FBBF24', // Amber Gold
  misc: '#FBBF24',
  miscellaneous: '#FBBF24',

  health: '#FB7185', // Rose Pink
  healthcare: '#FB7185',
  medical: '#FB7185',

  'housing & utilities': '#34D399', // Emerald Green
  housing: '#34D399',
  utilities: '#34D399',
  bills: '#34D399',
  rent: '#34D399',

  entertainment: '#FB923C', // Soft Orange

  education: '#818CF8', // Indigo
  subscriptions: '#818CF8',
  finance: '#818CF8',
};

/**
 * Returns a consistent hex color for a given category name.
 */
export function getCategoryColor(category = '', fallbackIndex = 0) {
  const key = String(category).trim().toLowerCase();
  if (key && EXPENSE_CATEGORY_COLORS[key]) {
    return EXPENSE_CATEGORY_COLORS[key];
  }
  return CHART_PALETTE[Math.abs(fallbackIndex) % CHART_PALETTE.length];
}

/**
 * Assigns each series item a unique color for a given chart while preserving
 * canonical category colors wherever possible (prevents collisions for custom categories).
 */
export function assignSeriesColors(items = [], keyField = 'category') {
  const used = new Set();

  return items.map((item, idx) => {
    const label = item?.[keyField] ?? '';
    const normalized = String(label).trim().toLowerCase();
    const preferred = EXPENSE_CATEGORY_COLORS[normalized];

    if (preferred && !used.has(preferred)) {
      used.add(preferred);
      return preferred;
    }

    const available = CHART_PALETTE.find((color) => !used.has(color));
    const chosen = available || CHART_PALETTE[idx % CHART_PALETTE.length];
    used.add(chosen);
    return chosen;
  });
}
