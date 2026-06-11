interface TitleRule {
  minUptime: number
  title: string
}

const TITLE_RULES: TitleRule[] = [
  { minUptime: 99.9, title: 'SREの鑑' },
  { minUptime: 99, title: '頼れるオンコール' },
  { minUptime: 95, title: '見習いSRE' },
  { minUptime: 0, title: '要オンコール研修' },
]

export function titleForResult(uptimePercent: number): string {
  const rule = TITLE_RULES.find((candidate) => uptimePercent >= candidate.minUptime)
  return rule ? rule.title : TITLE_RULES[TITLE_RULES.length - 1].title
}
