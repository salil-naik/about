import { Brain, Leaf, Moon, Zap } from "lucide-react";

export const METRICS = [
  { key: "sleep", label: "Sleep", icon: Moon, color: "var(--dt-sleep)" },
  { key: "calm", label: "Calm", icon: Leaf, color: "var(--dt-calm)" },
  { key: "energy", label: "Energy", icon: Zap, color: "var(--dt-energy)" },
  { key: "focus", label: "Focus", icon: Brain, color: "var(--dt-focus)" },
] as const;

export type MetricKey = (typeof METRICS)[number]["key"];
export type Answers = Record<MetricKey, number>;

// DrinkThis's real menu, as seen in the current app: four flavour bases and
// six boosters. Recipes below only combine these, so every drink is pourable.
export const BOOSTERS = {
  immunity: { name: "Immunity", detail: "antioxidants", color: "var(--dt-green)" },
  electrolytes: { name: "Electrolytes", detail: "Mg · Ca · K", color: "var(--dt-sleep)" },
  stress: { name: "Stress & Energy", detail: "Extramel", color: "var(--dt-calm)" },
  energy: { name: "Energy", detail: "ginseng", color: "var(--dt-energy)" },
  mood: { name: "Mood + Focus", detail: "saffron", color: "var(--dt-focus)" },
  brain: { name: "Brain Power", detail: "sage leaf", color: "#b48cff" },
} as const;
export type Booster = (typeof BOOSTERS)[keyof typeof BOOSTERS];

export type Recipe = {
  name: string;
  base: "Apple" | "Mango" | "Pineapple" | "Raspberry";
  liquid: [string, string];
  boosters: Booster[];
  reason: (a: Answers) => string;
};

export const LIQUID = {
  Apple: ["#c8f56a", "#5fcf2e"],
  Mango: ["#ffc24a", "#ff8a1f"],
  Pineapple: ["#ffe36b", "#ffb21f"],
  Raspberry: ["#ff7aa2", "#d8285c"],
} as const satisfies Record<Recipe["base"], readonly [string, string]>;

// Accent colours per base. They tint the whole Today screen and the main
// button, and all are light enough for dark button text.
export const ACCENT: Record<Recipe["base"], { acc: string; acc2: string }> = {
  Mango: { acc: "#ffb02e", acc2: "#ff7a1f" },
  Raspberry: { acc: "#ff5f90", acc2: "#d8285c" },
  Apple: { acc: "#a8ea52", acc2: "#4fc22a" },
  Pineapple: { acc: "#ffd843", acc2: "#ffa41f" },
};

const B = BOOSTERS;

// The lowest score decides what today's drink leans into. Reasons describe
// what went into the drink, not health claims about what it does.
const BY_NEED: Record<MetricKey, Recipe> = {
  sleep: {
    name: "Rest & Reset",
    base: "Raspberry",
    liquid: [...LIQUID.Raspberry],
    boosters: [B.electrolytes, B.immunity],
    reason: (a) => `Sleep was ${a.sleep}/5, so we left out the Energy booster and kept it light with Electrolytes and Immunity.`,
  },
  calm: {
    name: "Calm Focus",
    base: "Mango",
    liquid: [...LIQUID.Mango],
    boosters: [B.stress, B.mood],
    reason: (a) => `Calm was ${a.calm}/5, so today's drink has the Stress & Energy and Mood + Focus boosters.`,
  },
  energy: {
    name: "Clean Energy",
    base: "Apple",
    liquid: [...LIQUID.Apple],
    boosters: [B.energy, B.electrolytes],
    reason: (a) => `Energy was ${a.energy}/5, so we added the Energy booster with ginseng, plus Electrolytes.`,
  },
  focus: {
    name: "Sharp Mind",
    base: "Pineapple",
    liquid: [...LIQUID.Pineapple],
    boosters: [B.brain, B.mood],
    reason: (a) => `Focus was ${a.focus}/5, so we added Brain Power with sage leaf and Mood + Focus with saffron.`,
  },
};

const STEADY: Recipe = {
  name: "Steady State",
  base: "Mango",
  liquid: [...LIQUID.Mango],
  boosters: [B.immunity, B.electrolytes],
  reason: () => "Everything is 4 or above today, so we kept it simple: Immunity and Electrolytes.",
};

// Yesterday's drink, shown before (or instead of) today's check-in.
export const DEFAULT_RECIPE: Recipe = BY_NEED.calm;

export function recipeFor(a: Answers): Recipe {
  const lowest = METRICS.reduce((low, m) => (a[m.key] < a[low.key] ? m : low), METRICS[0]);
  return a[lowest.key] >= 4 ? STEADY : BY_NEED[lowest.key];
}
