/**
 * Tags dos cânticos (da planilha "Repertório - tags.xlsx").
 * Os nomes precisam bater com os gravados em `songs.tags`; o script
 * scripts/generate-tags-sql.py lê esta lista para validar a importação.
 */

export type TagGroupId = 'momento' | 'data' | 'tema'

export interface TagDef {
  name: string
  group: TagGroupId
  description: string
}

export const TAG_GROUPS: { id: TagGroupId; label: string }[] = [
  { id: 'momento', label: 'Momento do culto' },
  { id: 'data', label: 'Datas' },
  { id: 'tema', label: 'Temas' },
]

export const TAGS: TagDef[] = [
  { name: 'Abertura', group: 'momento', description: 'Chamado ao culto: o povo reunido é convidado a louvar' },
  { name: 'Encerramento e envio', group: 'momento', description: 'Bênção, doxologia, envio para viver e anunciar' },
  { name: 'Natal', group: 'data', description: 'Nascimento e encarnação de Cristo' },
  { name: 'Páscoa', group: 'data', description: 'Paixão, morte e ressurreição de Cristo' },
  { name: 'Ceia', group: 'data', description: 'Cruz, sangue, corpo, comunhão: para a Santa Ceia' },
  { name: 'Louvor e alegria', group: 'tema', description: 'Convite a louvar, celebração, júbilo' },
  { name: 'Majestade e soberania', group: 'tema', description: 'Deus Rei, Criador, santo, incomparável; supremacia de Cristo' },
  { name: 'Amor de Deus', group: 'tema', description: 'O amor, o cuidado e a fidelidade de Deus por nós' },
  { name: 'Gratidão', group: 'tema', description: 'Ação de graças pelo que Deus fez' },
  { name: 'Graça e salvação', group: 'tema', description: 'Salvação pela graça, perdão, nova vida, evangelho' },
  { name: 'Cruz e redenção', group: 'tema', description: 'Morte de Cristo em nosso lugar, sangue, preço pago' },
  { name: 'Espírito Santo', group: 'tema', description: 'Pedido ou celebração da obra do Espírito' },
  { name: 'Confissão e arrependimento', group: 'tema', description: 'Reconhecer o pecado, pedir perdão, coração novo, humildade' },
  { name: 'Fé e confiança', group: 'tema', description: 'Descanso em Deus nas lutas, refúgio, ansiedade entregue' },
  { name: 'Palavra de Deus', group: 'tema', description: 'A Escritura, ouvir a voz de Deus, suas promessas' },
  { name: 'Oração e busca de Deus', group: 'tema', description: 'Intimidade, sede de Deus, presença, súplica' },
  { name: 'Igreja e unidade', group: 'tema', description: 'Comunhão dos irmãos, um só corpo, povo de Deus' },
  { name: 'Missão e testemunho', group: 'tema', description: 'Anunciar às nações, ser luz, testemunho pessoal' },
  { name: 'Consagração e entrega', group: 'tema', description: 'Entregar a vida, obedecer, servir, viver para Deus' },
  { name: 'Esperança e volta de Cristo', group: 'tema', description: 'Volta de Cristo, reino eterno, glória futura' },
]

const TAG_BY_NAME = new Map(TAGS.map((t) => [t.name, t]))

export function getTagDef(name: string): TagDef | undefined {
  return TAG_BY_NAME.get(name)
}

/** Chip colors per group (Tailwind classes; inactive state). */
export const TAG_GROUP_STYLE: Record<TagGroupId, string> = {
  momento: 'bg-success/10 text-success border-success/25',
  data: 'bg-warning/10 text-warning border-warning/25',
  tema: 'bg-accent-light/10 text-accent-light border-accent-light/25',
}

export const TAG_GROUP_STYLE_ACTIVE: Record<TagGroupId, string> = {
  momento: 'bg-success text-white border-success',
  data: 'bg-warning text-black border-warning',
  tema: 'bg-accent-light text-white border-accent-light',
}

/** Song tags in the display order of TAGS (unknown tags last). */
export function sortTags(tags: readonly string[] | null | undefined): string[] {
  const order = new Map(TAGS.map((t, i) => [t.name, i]))
  return [...(tags ?? [])].sort(
    (a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999)
  )
}

/** True when the song has every selected tag (AND). */
export function hasAllTags(
  songTags: readonly string[] | null | undefined,
  selected: readonly string[]
): boolean {
  if (selected.length === 0) return true
  const set = new Set(songTags ?? [])
  return selected.every((t) => set.has(t))
}

/** Lowercase, accent-free text for search. */
export function songSearchText(s: {
  number: number
  name: string
  theme?: string | null
  bible_ref?: string | null
  tags?: string[] | null
}): string {
  return searchKey(
    [s.number, s.name, s.theme, s.bible_ref, ...(s.tags ?? [])].join(' ')
  )
}

/** Lowercase, accent-free text for search. */
export function searchKey(s: string | null | undefined): string {
  return (s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}
