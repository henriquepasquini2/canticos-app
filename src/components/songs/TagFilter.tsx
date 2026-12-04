import { useMemo, useState } from 'react'
import { ChevronDown, Tags, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  TAGS,
  TAG_GROUPS,
  TAG_GROUP_STYLE,
  TAG_GROUP_STYLE_ACTIVE,
  getTagDef,
  hasAllTags,
} from '@/lib/tags'

interface TagFilterProps {
  /** Songs the filter applies to (used for the counts on each chip). */
  songs: { tags?: string[] | null }[]
  selected: string[]
  onChange: (selected: string[]) => void
  /** Start expanded (default: collapsed, showing only the active tags). */
  defaultOpen?: boolean
  className?: string
}

/**
 * Multi-select tag filter (a song must have every selected tag).
 * Each chip shows how many songs would remain if it were added.
 */
export function TagFilter({
  songs,
  selected,
  onChange,
  defaultOpen = false,
  className,
}: TagFilterProps) {
  const [open, setOpen] = useState(defaultOpen)

  const counts = useMemo(() => {
    const base = songs.filter((s) => hasAllTags(s.tags, selected))
    const map = new Map<string, number>()
    for (const s of base) for (const t of s.tags ?? []) map.set(t, (map.get(t) ?? 0) + 1)
    return map
  }, [songs, selected])

  const anyTagged = songs.some((s) => (s.tags?.length ?? 0) > 0)
  if (!anyTagged) return null

  const toggle = (name: string) =>
    onChange(
      selected.includes(name)
        ? selected.filter((t) => t !== name)
        : [...selected, name]
    )

  const chip = (name: string) => {
    const def = getTagDef(name)
    const active = selected.includes(name)
    const count = counts.get(name) ?? 0
    const disabled = !active && count === 0
    return (
      <button
        key={name}
        type="button"
        onClick={() => toggle(name)}
        disabled={disabled}
        title={def?.description}
        className={cn(
          'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors',
          def
            ? active
              ? TAG_GROUP_STYLE_ACTIVE[def.group]
              : TAG_GROUP_STYLE[def.group]
            : 'bg-bg-card text-text-secondary border-border',
          disabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer hover:brightness-125'
        )}
      >
        {name}
        {active ? (
          <X size={12} className="shrink-0" />
        ) : (
          <span className="opacity-70">{count}</span>
        )}
      </button>
    )
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-text-secondary hover:bg-bg-card-hover hover:text-text-primary transition-colors cursor-pointer"
          aria-expanded={open}
        >
          <Tags size={15} />
          Filtrar por tag
          <ChevronDown
            size={14}
            className={cn('transition-transform', open && 'rotate-180')}
          />
        </button>
        {!open && selected.map(chip)}
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-xs text-text-muted underline underline-offset-2 hover:text-text-primary cursor-pointer"
          >
            Limpar
          </button>
        )}
      </div>

      {open && (
        <div className="space-y-2 rounded-lg bg-bg-secondary/60 p-3">
          {TAG_GROUPS.map((g) => (
            <div key={g.id} className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
              <span className="w-32 shrink-0 pt-1 text-[11px] font-medium uppercase tracking-wide text-text-muted">
                {g.label}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {TAGS.filter((t) => t.group === g.id).map((t) => chip(t.name))}
              </div>
            </div>
          ))}
          {selected.length > 1 && (
            <p className="text-[11px] text-text-muted">
              Mostrando cânticos com todas as tags selecionadas.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
