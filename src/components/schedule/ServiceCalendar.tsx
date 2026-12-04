import { useState, useMemo, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSunday,
  addMonths,
  subMonths,
  getDay,
  isToday,
  isFuture,
  parseISO,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Ban, CalendarPlus, ChevronLeft, ChevronRight, ExternalLink, Plus, Star } from 'lucide-react'
import { useSundays } from '@/hooks/useSundays'
import { useMultiRealtime, REALTIME, LIVE_DATA_POLL_MS } from '@/hooks/useRealtime'
import { useAuth } from '@/lib/auth'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatSongTitle, DriveLink } from '@/components/songs/SongName'
import { cn, isSpecialService, serviceLabel } from '@/lib/utils'
import type { SundayWithSongs } from '@/lib/types'

interface ServiceCalendarProps {
  /** Route prefix for a date's page, e.g. "/admin/domingo" or "/domingo". */
  basePath: string
  /** Admin view: wider layout and "A planejar" for future empty Sundays. */
  admin?: boolean
}

/** A non-Sunday row counts as an event only if it has a name, songs or the "sem cânticos" mark. */
function isEvent(s: SundayWithSongs | undefined): s is SundayWithSongs {
  return !!s && (!!s.title?.trim() || !!s.no_songs || s.sunday_songs.length > 0)
}

export function ServiceCalendar({ basePath, admin = false }: ServiceCalendarProps) {
  const navigate = useNavigate()
  const { user, isApproved } = useAuth()
  const canEdit = !!user && isApproved

  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [newEventDate, setNewEventDate] = useState('')
  const { sundays, refetch: refetchSundays } = useSundays()

  const refreshCalendar = useCallback(() => {
    void refetchSundays()
  }, [refetchSundays])

  useMultiRealtime(REALTIME.sundaysAndLinks, refreshCalendar, true, {
    pollIntervalMs: LIVE_DATA_POLL_MS,
  })

  const serviceMap = useMemo(() => {
    const map = new Map<string, SundayWithSongs>()
    sundays.forEach((s) => map.set(s.date, s))
    return map
  }, [sundays])

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startPadding = getDay(monthStart)
  const monthLabel = format(currentMonth, "MMMM 'de' yyyy", { locale: ptBR })

  /** Every Sunday of the month plus weekday events, in date order. */
  const servicesInMonth = daysInMonth.filter(
    (d) => isSunday(d) || isEvent(serviceMap.get(format(d, 'yyyy-MM-dd')))
  )

  const openNewEvent = () => {
    if (!newEventDate) return
    navigate(`${basePath}/${newEventDate}`)
  }

  return (
    <div className={cn('space-y-6', admin && 'max-w-6xl')}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Calendário</h1>
          <p className="text-text-secondary mt-1">
            Cronograma de domingos e cultos especiais
          </p>
        </div>
        {canEdit && (
          <div className="flex items-end gap-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="new_event_date" className="text-sm text-text-secondary">
                Novo culto especial
              </label>
              <input
                id="new_event_date"
                type="date"
                value={newEventDate}
                onChange={(e) => setNewEventDate(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && openNewEvent()}
                className="rounded-lg border border-border bg-bg-input px-3 py-2 text-sm text-text-primary outline-none transition-colors focus:border-accent-light [color-scheme:dark]"
              />
            </div>
            <Button onClick={openNewEvent} disabled={!newEventDate}>
              <CalendarPlus size={16} />
              Montar
            </Button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="rounded-lg p-2 hover:bg-bg-card transition-colors cursor-pointer"
        >
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-lg font-semibold capitalize">{monthLabel}</h2>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="rounded-lg p-2 hover:bg-bg-card transition-colors cursor-pointer"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Month grid - hidden on mobile */}
      <div className="hidden sm:block">
        <div className="grid grid-cols-7 gap-px rounded-t-xl overflow-hidden">
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
            <div
              key={day}
              className="bg-bg-card py-2 text-center text-xs font-medium text-text-muted"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-px rounded-b-xl overflow-hidden border border-border">
          {Array.from({ length: startPadding }).map((_, i) => (
            <div key={`pad-${i}`} className="bg-bg-secondary/30 min-h-24" />
          ))}
          {daysInMonth.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd')
            const sunday = isSunday(day)
            const raw = serviceMap.get(dateStr)
            const service = sunday || isEvent(raw) ? raw : undefined
            const special = !!service && isSpecialService(dateStr, service.title)
            const noSongs = !!service?.no_songs
            const hasSongs = (service?.sunday_songs.length ?? 0) > 0
            const today = isToday(day)
            const highlighted = sunday || !!service
            /** Sundays and events open for everyone; other days only for editors. */
            const clickable = highlighted || canEdit

            const className = cn(
              'group relative min-h-24 p-2 transition-colors block',
              hasSongs && 'min-h-36 sm:min-h-44',
              special || noSongs
                ? 'bg-warning/10 hover:bg-warning/15'
                : highlighted
                  ? 'bg-bg-card hover:bg-bg-card-hover'
                  : 'bg-bg-secondary/30',
              clickable && 'cursor-pointer',
              !highlighted && clickable && 'hover:bg-bg-card/60',
              today && 'ring-1 ring-accent-light'
            )

            const content = (
              <>
                <span
                  className={cn(
                    'text-xs font-medium',
                    highlighted ? 'text-text-primary' : 'text-text-muted',
                    today && 'text-accent-light'
                  )}
                >
                  {format(day, 'd')}
                </span>
                {!highlighted && clickable && (
                  <Plus
                    size={14}
                    className="absolute right-2 top-2 text-text-muted opacity-0 transition-opacity group-hover:opacity-100"
                    aria-label="Montar culto especial"
                  />
                )}
                {special && (
                  <div className="mt-1 flex items-start gap-1 text-[11px] font-semibold leading-snug text-warning sm:text-xs">
                    <Star size={11} className="mt-0.5 shrink-0" />
                    <span className="line-clamp-2 break-words">
                      {serviceLabel(dateStr, service.title)}
                    </span>
                  </div>
                )}
                {noSongs && (
                  <div className="mt-1 flex items-center gap-1 text-[11px] text-text-muted sm:text-xs">
                    <Ban size={11} className="shrink-0" />
                    Sem cânticos
                  </div>
                )}
                {service && (
                  <div className="mt-1.5 space-y-1">
                    {service.sunday_songs.slice(0, 4).map((ss) => (
                      <div
                        key={ss.id}
                        className="break-words text-[11px] leading-snug text-text-secondary sm:text-xs line-clamp-2"
                      >
                        {formatSongTitle(ss.song.number, ss.song.name)}
                      </div>
                    ))}
                    {service.sunday_songs.length > 4 && (
                      <span className="text-[11px] text-text-muted sm:text-xs">
                        +{service.sunday_songs.length - 4} mais
                      </span>
                    )}
                  </div>
                )}
              </>
            )

            return clickable ? (
              <Link
                key={dateStr}
                to={`${basePath}/${dateStr}`}
                className={className}
                title={!highlighted ? 'Montar culto especial neste dia' : undefined}
              >
                {content}
              </Link>
            ) : (
              <div key={dateStr} className={className}>
                {content}
              </div>
            )
          })}
        </div>
      </div>

      {/* Services list for the month */}
      <div>
        <h2 className="text-lg font-semibold mb-4">
          Cultos de{' '}
          <span className="capitalize">
            {format(currentMonth, 'MMMM', { locale: ptBR })}
          </span>
        </h2>
        <div className="space-y-3">
          {servicesInMonth.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd')
            const service = serviceMap.get(dateStr)
            const special = isSpecialService(dateStr, service?.title)
            const noSongs = !!service?.no_songs
            const hasSongs = !!service && service.sunday_songs.length > 0

            return (
              <Link
                key={dateStr}
                to={`${basePath}/${dateStr}`}
                className={cn(
                  'flex flex-col gap-3 rounded-xl border p-4 transition-colors sm:flex-row sm:items-start sm:gap-4',
                  special || noSongs
                    ? 'border-warning/30 bg-warning/5 hover:bg-warning/10'
                    : 'border-border bg-bg-card hover:bg-bg-card-hover'
                )}
              >
                <div className="flex shrink-0 items-baseline gap-2 sm:block sm:w-14 sm:text-center">
                  <p className="text-2xl font-bold leading-none">
                    {format(day, 'dd')}
                  </p>
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted sm:text-[10px]">
                    {format(day, 'MMM', { locale: ptBR })}
                  </p>
                  {!isSunday(day) && (
                    <p className="text-xs text-text-muted sm:text-[10px]">
                      {format(parseISO(dateStr), 'EEE', { locale: ptBR })}
                    </p>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  {special && (
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-warning">
                      <Star size={14} className="shrink-0" />
                      {serviceLabel(dateStr, service?.title)}
                    </p>
                  )}
                  {hasSongs ? (
                    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-1.5">
                      {service.sunday_songs.map((ss) => (
                        <DriveLink
                          key={ss.id}
                          driveFolderId={ss.song.drive_folder_id}
                          className="block w-full sm:w-auto"
                        >
                          <Badge
                            variant="info"
                            className="hover:bg-accent-light/25 flex w-full cursor-pointer items-start gap-1.5 whitespace-normal rounded-lg px-3 py-2 text-left text-sm leading-snug sm:inline-flex sm:w-auto sm:items-center sm:rounded-full sm:px-2.5 sm:py-0.5 sm:text-xs"
                          >
                            <span className="min-w-0 flex-1 break-words">
                              {formatSongTitle(ss.song.number, ss.song.name)}
                            </span>
                            <ExternalLink
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-50 sm:mt-0 sm:h-2.5 sm:w-2.5"
                              aria-hidden
                            />
                          </Badge>
                        </DriveLink>
                      ))}
                    </div>
                  ) : noSongs ? (
                    <span className="flex items-center gap-1.5 text-sm text-text-muted">
                      <Ban size={14} className="shrink-0" />
                      Sem cânticos neste culto
                    </span>
                  ) : (
                    <span className="text-sm text-text-muted">
                      {admin && isFuture(day) ? 'A planejar' : 'Sem registro'}
                    </span>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
