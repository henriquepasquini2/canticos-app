export interface Song {
  id: number
  number: number
  name: string
  is_playable: boolean
  is_ready: boolean
  notes: string | null
  drive_folder_id: string | null
  /** Tags from "Repertório - tags.xlsx" (migration 16); see src/lib/tags.ts. */
  tags?: string[] | null
  /** One-line summary of the lyrics. */
  theme?: string | null
  /** Bible reference, e.g. "Sl 103.1-5". */
  bible_ref?: string | null
  created_at: string
}

/** A service (culto) on a given date — usually a Sunday, or a special event on any weekday. */
export interface Sunday {
  id: number
  date: string
  /** Optional name for special services, e.g. "Culto de Natal". */
  title?: string | null
  /** No songs on this date (e.g. a Christmas cantata). */
  no_songs?: boolean | null
  notes: string | null
  created_at: string
}

export interface SundaySong {
  id: number
  sunday_id: number
  song_id: number
  position: number
  created_at: string
  song?: Song
}

export interface Suggestion {
  id: number
  song_name: string
  artist: string | null
  suggested_by: string
  reason: string | null
  link: string | null
  status: 'pendente' | 'aprovada' | 'rejeitada'
  created_at: string
  user_id: string | null
}

export interface Comment {
  id: number
  sunday_id: number
  author: string
  content: string
  created_at: string
  user_id: string | null
}

export interface SundayWithSongs extends Sunday {
  sunday_songs: (SundaySong & { song: Song })[]
}

export interface SongWithStats extends Song {
  executions: number
  days_since_last: number
  last_played: string | null
  dates_played: string[]
}

export interface ApprovedUser {
  id: number
  email: string
  name: string | null
  created_at: string
}

export interface AccessRequest {
  id: number
  email: string
  message: string | null
  status: 'pending' | 'approved' | 'denied'
  created_at: string
  updated_at: string
}

export type UserRole = 'admin' | 'approved' | null

export type SongFilter =
  | 'all'
  | 'playable'
  | 'not_playable'
  | 'not_ready'
  | 'never_played'
  | 'forgotten'
