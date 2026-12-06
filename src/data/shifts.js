export const SHIFTS = [
  {
    id: 1,
    name: "Morning Shift",
    emoji: "🌅",
    subtitle: "Classic espresso & simple breves",
    orderCount: 10,
    timerSeconds: 50,
    modFrequency: 0, // No mods, master the core recipes
    allowedFamilies: [
      "ORIGINAL_BREVES",
      "ORIGINAL_MOCHAS"
    ],
    tipBase: 2.00,
    tipSlow: 1.00,
    speedBonusTip: 1.00,
  },
  {
    id: 2,
    name: "Lunch Rush",
    emoji: "☀️",
    subtitle: "Expanded menu + milk alternatives",
    orderCount: 14,
    timerSeconds: 42,
    modFrequency: 0.18,
    allowedFamilies: [
      "ORIGINAL_BREVES",
      "ORIGINAL_MOCHAS",
      "CLASSICS"
    ],
    tipBase: 2.50,
    tipSlow: 1.25,
    speedBonusTip: 1.25,
  },
  {
    id: 3,
    name: "After School Rush",
    emoji: "🎒",
    subtitle: "Chillers, Teas, Lemonades & Energy",
    orderCount: 16,
    timerSeconds: 36,
    modFrequency: 0.28,
    allowedFamilies: null, // Full menu unlocked
    tipBase: 3.00,
    tipSlow: 1.50,
    speedBonusTip: 1.50,
  },
  {
    id: 4,
    name: "Night Owls / Saturday Slam",
    emoji: "🌙",
    subtitle: "Maximum speed & custom modifiers",
    orderCount: 20,
    timerSeconds: 30,
    modFrequency: 0.40,
    allowedFamilies: null,
    tipBase: 3.50,
    tipSlow: 1.75,
    speedBonusTip: 2.00,
  }
];
