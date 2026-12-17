import { stanceConfig } from '../data/mockRepository'
import type { Stance } from '../types/decision'

interface StanceBadgeProps {
  stance: Stance
  size?: 'sm' | 'md'
}

export function StanceBadge({ stance, size = 'sm' }: StanceBadgeProps) {
  const cfg = stanceConfig[stance]
  const sizeClass =
    size === 'md'
      ? 'px-3 py-1 text-xs font-semibold gap-1.5'
      : 'px-2.5 py-0.5 text-xs font-semibold gap-1.5'

  return (
    <span
      className={`inline-flex items-center rounded-full border whitespace-nowrap ${cfg.badgeClass} ${sizeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
      {cfg.label}
    </span>
  )
}
