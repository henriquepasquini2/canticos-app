import { cn } from '@/lib/utils'
import { getTagDef, sortTags, TAG_GROUP_STYLE } from '@/lib/tags'

interface SongTagsProps {
  tags: readonly string[] | null | undefined
  className?: string
}

/** Small read-only tag chips for a song. */
export function SongTags({ tags, className }: SongTagsProps) {
  const list = sortTags(tags)
  if (list.length === 0) return null
  return (
    <span className={cn('inline-flex flex-wrap gap-1', className)}>
      {list.map((name) => {
        const def = getTagDef(name)
        return (
          <span
            key={name}
            title={def?.description}
            className={cn(
              'rounded-full border px-1.5 py-px text-[10px] font-medium leading-tight whitespace-nowrap',
              def ? TAG_GROUP_STYLE[def.group] : 'bg-bg-card text-text-secondary border-border'
            )}
          >
            {name}
          </span>
        )
      })}
    </span>
  )
}
