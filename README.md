# UN Human Rights Globe

Interactive 3D globe showing, for every UN Member State, the status of the 18 international human rights instruments (9 core treaties and 9 optional protocols) and its latest Universal Periodic Review (UPR) results.

**Open it:** `index.html` is self-contained and works offline. With GitHub Pages: `https://cedricsx-web.github.io/hrglobe/`

## What it shows
- Number of instruments ratified per State, or the status of one instrument (State party, signatory, no action)
- Per country: each instrument with the year of ratification/accession or signature
- UPR (Human Rights Council): latest cycle, Working Group session and report, recommendations received, supported and noted
- Follow-up of recommendations (proxy, not an official UN measure): for every pair of UPR cycles (1→2, 2→3, 3→4), the share of recommendations supported at one review that are made again at the next (matched by wording), and instruments ratified between reviews

## Sources (UN only)
- OHCHR Status of Ratification Interactive Dashboard, indicators.ohchr.org (data retrieved 10 December 2026)
- OHCHR Universal Human Rights Index, uhri.ohchr.org (retrieved 10 December 2026)
- Borders: same UN-aligned base map as the DPPA missions globe (Natural Earth / world-atlas, adjusted), NASA Blue Marble imagery

The boundaries and names shown and the designations used on this map do not imply official endorsement or acceptance by the United Nations.

## Data files (`data/`)
- `rat.txt`: one line per State (ISO3), 18 codes in the order ICERD, ICCPR, ICCPR-OP1, ICCPR-OP2, ICESCR, OP-ICESCR, CEDAW, OP-CEDAW, CAT, OP-CAT, CRC, OP-CRC-AC, OP-CRC-SC, OP-CRC-IC, ICMW, CPED, CRPD, OP-CRPD. `P1987` = party since 1987, `S1985` = signatory since 1985, `-` = no action.
- `cycles.json`: per State (ISO3) and UPR cycle: report date, recommendations received, supported, and how many supported ones were made again at the next cycle. Built by `src/cycles.py` (download from the UHRI API) and `src/trans.py`.
- `upr.txt` / `upr.json`: name, cycle, recommendations total, supported, supported/noted, noted, Working Group report date, report symbol, session, all UPR recommendations, treaty body recommendations.

## Rebuilding (`src/`)
Needs `globe.gl@2 world-atlas topojson-client i18n-iso-countries d3-geo` from npm, plus `dppa_world.json` (the world shapes from the missions globe) and the two texture files. `node geo2.mjs && node lines.mjs && node build.mjs`.
