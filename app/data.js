// HearthLedger seed data — the Alvarez household (two adults, two children, one dog),
// November 2026 with October 2026 for comparison. Figures are a realistic demo
// household; nothing here is copied from another site. Transactions are tuples:
// [id, date, payee, category, amount, note]. Amounts are positive for money in,
// negative for money out; the Savings category is money moved to a goal, not spending.

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  members: 'Maya & Jordan, Leo (9), Nora (6), and Biscuit the dog',
  home: 'A rented three-bedroom in Maple Court, with a car, a mortgage-free life, and a weekly shop.',
};

export const CATEGORIES = [
  { id: 'income', name: 'Income', kind: 'income', color: '#1d4d3b' },
  { id: 'housing', name: 'Housing', kind: 'expense', color: '#4a6741' },
  { id: 'groceries', name: 'Groceries', kind: 'expense', color: '#c99a2e' },
  { id: 'utilities', name: 'Utilities', kind: 'expense', color: '#7a8ba0' },
  { id: 'transport', name: 'Transport', kind: 'expense', color: '#5b7a99' },
  { id: 'dining', name: 'Dining out', kind: 'expense', color: '#c65d3b' },
  { id: 'entertainment', name: 'Entertainment', kind: 'expense', color: '#8e6bbf' },
  { id: 'health', name: 'Health', kind: 'expense', color: '#3e8e7e' },
  { id: 'clothing', name: 'Clothing', kind: 'expense', color: '#a06b9e' },
  { id: 'kids', name: 'Kids & school', kind: 'expense', color: '#d97b29' },
  { id: 'home', name: 'Home & garden', kind: 'expense', color: '#6b8f3e' },
  { id: 'subscriptions', name: 'Subscriptions', kind: 'expense', color: '#6b7280' },
  { id: 'pets', name: 'Pets', kind: 'expense', color: '#b08968' },
  { id: 'savings', name: 'Savings', kind: 'savings', color: '#c99a2e' },
  { id: 'other', name: 'Other', kind: 'expense', color: '#9aa08f' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

// Monthly budget per expense category (November 2026). Housing is the fixed rent.
export const BUDGETS = {
  '2026-11': {
    housing: 1650, groceries: 700, utilities: 280, transport: 240, dining: 250,
    entertainment: 120, health: 150, clothing: 100, kids: 180, home: 120,
    subscriptions: 70, pets: 80, savings: 500, other: 60,
  },
  '2026-10': {
    housing: 1650, groceries: 700, utilities: 280, transport: 240, dining: 250,
    entertainment: 120, health: 150, clothing: 100, kids: 180, home: 120,
    subscriptions: 70, pets: 80, savings: 500, other: 60,
  },
};

// Savings goals. `saved` is the balance on the goal today; `monthly` is the standing transfer.
export const GOALS = [
  { id: 'g-emergency', name: 'Emergency fund', target: 6000, saved: 4250, monthly: 400, note: 'Six months of rent, for the month nobody plans for.' },
  { id: 'g-roadtrip', name: 'Summer road trip', target: 1800, saved: 620, monthly: 150, note: 'Two weeks down the coast next July — petrol, motels, and ice cream.' },
  { id: 'g-washer', name: 'New washing machine', target: 900, saved: 540, monthly: 100, note: 'The old one leaks on spin cycle. A quiet one, this time.' },
  { id: 'g-college', name: 'Kids’ college jar', target: 2400, saved: 310, monthly: 50, note: 'A little each month, for Leo and Nora, long before they need it.' },
];

// Recurring bills, with the next due date. Amounts with `~` in `amountNote` vary month to month.
export const BILLS = [
  { id: 'b-rent', name: 'Rent — Maple Court Apartments', amount: 1650, due: '2026-12-01', category: 'housing', autopay: true },
  { id: 'b-electric', name: 'Electric — City Power & Light', amount: 135, due: '2026-12-08', category: 'utilities', autopay: false, amountNote: 'about $135, varies with the weather' },
  { id: 'b-internet', name: 'Internet — Comcast 300 Mbps', amount: 65, due: '2026-12-12', category: 'utilities', autopay: true },
  { id: 'b-insurance', name: 'Car insurance — State Farm', amount: 118, due: '2026-12-15', category: 'transport', autopay: false },
  { id: 'b-water', name: 'Water — City Water Department', amount: 48, due: '2026-12-18', category: 'utilities', autopay: false, amountNote: 'about $48' },
  { id: 'b-phone', name: 'Mobile — T-Mobile family plan', amount: 84, due: '2026-12-20', category: 'utilities', autopay: true },
];

export const TRANSACTIONS = [
  // ---- November 2026 ----
  ['t1101', '2026-11-01', 'Jordan Alvarez — payroll', 'income', 1925.00, 'Semi-monthly pay, after tax'],
  ['t1102', '2026-11-01', 'Maple Court Apartments — rent', 'housing', -1650.00, 'November rent'],
  ['t1103', '2026-11-02', 'Green Valley Market', 'groceries', -86.40, 'Weekly shop'],
  ['t1104', '2026-11-02', 'City Power & Light', 'utilities', -132.18, 'October usage'],
  ['t1105', '2026-11-03', 'Shell — Maple Ave', 'transport', -42.10, 'Petrol, the family car'],
  ['t1106', '2026-11-03', 'Netflix', 'subscriptions', -15.49, 'Standard plan'],
  ['t1107', '2026-11-04', 'Maya Alvarez — freelance invoice #118', 'income', 1150.00, 'Brand illustrations, October work'],
  ['t1108', '2026-11-05', 'Green Valley Market', 'groceries', -112.75, 'Weekly shop'],
  ['t1109', '2026-11-05', 'Paws & Claws Veterinary', 'pets', -68.00, 'Biscuit’s annual check-up'],
  ['t1110', '2026-11-06', 'Bella’s Pizza', 'dining', -28.50, 'Friday pizza night'],
  ['t1111', '2026-11-07', 'Target', 'home', -54.20, 'Bathroom towels and a lamp'],
  ['t1112', '2026-11-08', 'Green Valley Market', 'groceries', -94.60, 'Weekly shop'],
  ['t1113', '2026-11-09', 'AMC Theatres', 'entertainment', -34.00, 'Family film, four tickets'],
  ['t1114', '2026-11-10', 'CVS Pharmacy', 'health', -22.40, 'Cold medicine and vitamins'],
  ['t1115', '2026-11-11', 'Shell — Maple Ave', 'transport', -38.75, 'Petrol'],
  ['t1116', '2026-11-12', 'Scholastic book fair', 'kids', -31.50, 'Leo picked two books'],
  ['t1117', '2026-11-13', 'Green Valley Market', 'groceries', -78.90, 'Weekly shop'],
  ['t1118', '2026-11-14', 'Blue Bottle Coffee', 'dining', -12.60, 'Saturday coffees'],
  ['t1119', '2026-11-15', 'Jordan Alvarez — payroll', 'income', 1925.00, 'Semi-monthly pay, after tax'],
  ['t1120', '2026-11-15', 'Emergency fund transfer', 'savings', -400.00, 'Standing transfer to the emergency fund'],
  ['t1121', '2026-11-16', 'Comcast Internet', 'utilities', -65.00, '300 Mbps plan'],
  ['t1122', '2026-11-16', 'Spotify', 'subscriptions', -11.99, 'Family plan'],
  ['t1123', '2026-11-17', 'Green Valley Market', 'groceries', -103.25, 'Weekly shop'],
  ['t1124', '2026-11-17', 'Old Navy', 'clothing', -47.80, 'Winter jumpers for Nora'],
  ['t1125', '2026-11-18', 'Chipotle', 'dining', -24.75, 'Lunch after Leo’s dentist'],
  ['t1126', '2026-11-19', 'City Water Department', 'utilities', -48.30, 'October usage'],
  ['t1127', '2026-11-20', 'Maya Alvarez — freelance invoice #121', 'income', 420.00, 'Two spot illustrations'],
  ['t1128', '2026-11-20', 'Green Valley Market', 'groceries', -88.40, 'Weekly shop'],
  ['t1129', '2026-11-21', 'Regal Cinemas', 'entertainment', -41.00, 'Saturday matinee, four tickets'],
  ['t1130', '2026-11-21', 'Petco', 'pets', -36.90, 'Dog food and treats'],
  ['t1131', '2026-11-22', 'Home Depot', 'home', -42.15, 'Draught excluder and bulbs'],
  ['t1132', '2026-11-23', 'Green Valley Market', 'groceries', -71.30, 'Weekly shop'],
  ['t1133', '2026-11-23', 'Uber', 'transport', -18.40, 'Ride home from the station'],
  ['t1134', '2026-11-24', 'Panda Express', 'dining', -26.80, 'Takeaway, busy Tuesday'],
  ['t1135', '2026-11-24', 'Riverside Fitness', 'health', -45.00, 'Monthly gym membership'],
  ['t1136', '2026-11-25', 'Shell — Maple Ave', 'transport', -44.60, 'Petrol'],
  ['t1137', '2026-11-25', 'Amazon — school supplies', 'kids', -27.95, 'Nora’s craft kit'],
  ['t1138', '2026-11-26', 'Green Valley Market', 'groceries', -58.55, 'Top-up shop'],
  ['t1139', '2026-11-26', 'Hulu', 'subscriptions', -7.99, 'With ads plan'],
  ['t1140', '2026-11-26', 'Road trip fund transfer', 'savings', -150.00, 'Standing transfer to the road trip jar'],
  // ---- October 2026 ----
  ['t1001', '2026-10-01', 'Jordan Alvarez — payroll', 'income', 1925.00, 'Semi-monthly pay, after tax'],
  ['t1002', '2026-10-01', 'Maple Court Apartments — rent', 'housing', -1650.00, 'October rent'],
  ['t1003', '2026-10-02', 'Green Valley Market', 'groceries', -121.30, 'Weekly shop'],
  ['t1004', '2026-10-03', 'City Power & Light', 'utilities', -148.90, 'September usage'],
  ['t1005', '2026-10-04', 'Shell — Maple Ave', 'transport', -46.20, 'Petrol'],
  ['t1006', '2026-10-06', 'Maya Alvarez — freelance invoice #112', 'income', 980.00, 'Magazine cover illustration'],
  ['t1007', '2026-10-07', 'Green Valley Market', 'groceries', -98.45, 'Weekly shop'],
  ['t1008', '2026-10-08', 'Olive Garden', 'dining', -64.30, 'Dinner with Maya’s parents'],
  ['t1009', '2026-10-09', 'Target', 'clothing', -62.10, 'Leo’s new school shoes'],
  ['t1010', '2026-10-10', 'Green Valley Market', 'groceries', -105.80, 'Weekly shop'],
  ['t1011', '2026-10-11', 'Zoo tickets — family day', 'entertainment', -58.00, 'Four tickets, autumn visit'],
  ['t1012', '2026-10-12', 'CVS Pharmacy', 'health', -18.75, 'Allergy tablets'],
  ['t1013', '2026-10-13', 'Shell — Maple Ave', 'transport', -41.55, 'Petrol'],
  ['t1014', '2026-10-14', 'Green Valley Market', 'groceries', -89.20, 'Weekly shop'],
  ['t1015', '2026-10-15', 'Jordan Alvarez — payroll', 'income', 1925.00, 'Semi-monthly pay, after tax'],
  ['t1016', '2026-10-15', 'Emergency fund transfer', 'savings', -400.00, 'Standing transfer to the emergency fund'],
  ['t1017', '2026-10-16', 'Comcast Internet', 'utilities', -65.00, '300 Mbps plan'],
  ['t1018', '2026-10-17', 'Green Valley Market', 'groceries', -117.60, 'Weekly shop'],
  ['t1019', '2026-10-18', 'Pumpkin patch — entry & snacks', 'entertainment', -42.50, 'Autumn outing'],
  ['t1020', '2026-10-19', 'Home Depot', 'home', -68.40, 'Garden tools and paint'],
  ['t1021', '2026-10-20', 'Maya Alvarez — freelance invoice #115', 'income', 320.00, 'Logo refresh, small client'],
  ['t1022', '2026-10-21', 'Green Valley Market', 'groceries', -94.15, 'Weekly shop'],
  ['t1023', '2026-10-22', 'Chipotle', 'dining', -31.20, 'Quick lunch'],
  ['t1024', '2026-10-23', 'City Water Department', 'utilities', -51.40, 'September usage'],
  ['t1025', '2026-10-24', 'Petco', 'pets', -41.25, 'Dog food and a new lead'],
  ['t1026', '2026-10-25', 'Green Valley Market', 'groceries', -102.90, 'Weekly shop'],
  ['t1027', '2026-10-26', 'Shell — Maple Ave', 'transport', -39.80, 'Petrol'],
  ['t1028', '2026-10-27', 'Amazon — Halloween costumes', 'kids', -46.90, 'Leo the astronaut, Nora the fox'],
  ['t1029', '2026-10-28', 'Riverside Fitness', 'health', -45.00, 'Monthly gym membership'],
  ['t1030', '2026-10-29', 'Green Valley Market', 'groceries', -76.55, 'Top-up shop'],
  ['t1031', '2026-10-30', 'Road trip fund transfer', 'savings', -150.00, 'Standing transfer to the road trip jar'],
  ['t1032', '2026-10-31', 'Bella’s Pizza', 'dining', -32.40, 'Halloween pizza night'],
];

export const LATEST_MONTH = '2026-11';
