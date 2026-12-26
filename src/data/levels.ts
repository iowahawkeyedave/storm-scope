// Storm Scope's own five-level scale. The names and colors are deliberately different
// from the Storm Prediction Center's, so an estimate is not mistaken for an outlook.
export const LEVELS = [
  { level: 1, name: 'Minimal', minScore: 0, meaning: 'The setup offers little support for severe weather.' },
  { level: 2, name: 'Low', minScore: 26, meaning: 'Some ingredients are present, but the support is weak.' },
  { level: 3, name: 'Elevated', minScore: 46, meaning: 'The setup could support severe storms if they form.' },
  { level: 4, name: 'Strong', minScore: 61, meaning: 'Several ingredients favor severe storms if they form.' },
  { level: 5, name: 'Extreme', minScore: 80, meaning: 'Ingredients strongly favor intense severe storms if they form.' },
] as const

export type Level = (typeof LEVELS)[number]

export function levelFor(score: number): Level {
  return [...LEVELS].reverse().find((level) => score >= level.minScore) ?? LEVELS[0]
}
