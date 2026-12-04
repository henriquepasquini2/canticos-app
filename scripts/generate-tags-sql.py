"""
Gera supabase/migrations/16_song_tags.sql a partir da planilha "Repertório - tags.xlsx".

Uso (precisa de openpyxl):
    python scripts/generate-tags-sql.py "D:/Canticos IP Filadélfia/Repertório - tags.xlsx"

Depois rode o SQL gerado no SQL Editor do Supabase. Pode rodar de novo quando a planilha
mudar: ele sobrescreve tags, tema e base bíblica das músicas (casadas pelo número).

Só entram as linhas "Pasta na raiz" (as músicas do site). Linhas de "Outros",
matrizes e cifras soltas repetem números ou não estão no site e são ignoradas.
"""

import sys
import unicodedata
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "supabase" / "migrations" / "16_song_tags.sql"
TAGS_TS = ROOT / "src" / "lib" / "tags.ts"


def norm(s: object) -> str:
    return unicodedata.normalize("NFC", str(s or "")).strip()


def key(s: object) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", norm(s).lower()) if not unicodedata.combining(c)
    )


def sql_str(s: str | None) -> str:
    if s is None or s == "":
        return "NULL::text"
    return "'" + s.replace("'", "''") + "'::text"


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    wb = openpyxl.load_workbook(sys.argv[1], data_only=True, read_only=True)
    ws = wb.worksheets[0]
    rows = list(ws.iter_rows(values_only=True))
    header = [key(h) for h in rows[0]]

    def col(name: str) -> int:
        return header.index(key(name))

    c_num, c_loc, c_tags = col("Nº"), col("Onde fica"), col("Tags")
    c_theme, c_ref = col("Tema"), col("Base bíblica")

    # Tags conhecidas pelo site (src/lib/tags.ts) — evita importar tag com grafia diferente.
    tags_ts = TAGS_TS.read_text(encoding="utf-8")
    known = {norm(line.split("'")[1]) for line in tags_ts.splitlines() if line.strip().startswith("{ name: '")}
    if not known:
        sys.exit(f"Nenhuma tag encontrada em {TAGS_TS}")

    values: list[str] = []
    seen: set[int] = set()
    for r in rows[1:]:
        if not isinstance(r[c_num], int) or norm(r[c_loc]) != "Pasta na raiz":
            continue
        number = r[c_num]
        if number in seen:
            sys.exit(f"Número repetido entre as pastas da raiz: {number}")
        seen.add(number)
        tags = [norm(t) for t in norm(r[c_tags]).split(";") if norm(t)]
        unknown = [t for t in tags if t not in known]
        if unknown:
            sys.exit(f"Música {number}: tag(s) desconhecida(s) {unknown}. Adicione em src/lib/tags.ts.")
        arr = "ARRAY[" + ", ".join(sql_str(t)[:-6] for t in tags) + "]::text[]" if tags else "'{}'::text[]"
        values.append(f"  ({number}, {arr}, {sql_str(norm(r[c_theme]))}, {sql_str(norm(r[c_ref]))})")

    sql = f"""-- =============================================================
-- Canticos App - Tags, tema e base bíblica dos cânticos
-- Execute this SQL in the Supabase SQL Editor.
-- GERADO por scripts/generate-tags-sql.py a partir de "Repertório - tags.xlsx"
-- ({len(values)} músicas). Rodar de novo sobrescreve tags/tema/base bíblica.
-- =============================================================

ALTER TABLE songs ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{{}}';
ALTER TABLE songs ADD COLUMN IF NOT EXISTS theme TEXT;
ALTER TABLE songs ADD COLUMN IF NOT EXISTS bible_ref TEXT;

UPDATE songs AS s
SET tags = v.tags, theme = v.theme, bible_ref = v.bible_ref
FROM (VALUES
{",\n".join(values)}
) AS v(number, tags, theme, bible_ref)
WHERE s.number = v.number;
"""
    OUT.write_text(sql, encoding="utf-8", newline="\n")
    print(f"{OUT.relative_to(ROOT)}: {len(values)} músicas")


if __name__ == "__main__":
    main()
