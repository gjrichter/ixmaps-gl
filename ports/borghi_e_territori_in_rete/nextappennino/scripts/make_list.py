"""Lista dei progetti NextAppennino per gli 11 comuni della Mappatura dei bisogni CRISMAT.
Scrive nextappennino_progetti_crismat.csv (una riga per comune x progetto) e nextappennino_progetti_crismat.html.
Uso: python3 scripts/make_list.py <cartella con gli estratti OpenCUP data_opencup_*.csv>"""
import csv, html, os, sys
from collections import defaultdict, Counter
D = os.path.dirname(os.path.abspath(__file__)) + '/..'
S = sys.argv[1]
COMUNI = {44001: 'Acquasanta Terme', 44006: 'Arquata del Tronto', 44064: 'Roccafluvione', 109002: 'Amandola',
          43007: 'Camerino', 43024: 'Matelica', 43049: 'Sarnano', 54035: 'Norcia', 57001: 'Accumoli',
          57002: 'Amatrice', 67046: 'Valle Castellana'}
PROV = {44001: 'AP', 44006: 'AP', 44064: 'AP', 109002: 'FM', 43007: 'MC', 43024: 'MC', 43049: 'MC', 54035: 'PG', 57001: 'RI', 57002: 'RI', 67046: 'TE'}
LINEA = {'A2.1': 'Rifunzionalizzazione edifici pubblici', 'A3.1': 'Rigenerazione urbana', 'A3.2': 'Beni culturali',
         'A3.3': 'Percorsi, cammini, impianti sportivi', 'A4.4': 'Strade statali (ANAS)', 'A4.5': 'Strade comunali',
         'B1.1': 'Contratti di sviluppo (grandi investimenti)', 'B1.2': 'Investimenti di media dimensione',
         'B1.3a': 'Microimprese: avvio, crescita, rientro', 'B1.3b': 'Investimenti innovativi PMI',
         'B1.3c': 'PMI: avvio, crescita, rientro', 'B2.1': 'Cultura, turismo, sport', 'B2.2': 'Partenariato per il patrimonio pubblico',
         'B2.3': 'Inclusione sociale, terzo settore', 'B3.2': 'Economia circolare e filiere', 'B3.3': 'Ciclo delle macerie'}
COL = {'collaudato': '#1a9850', 'lavori ultimati': '#91cf60', 'lavori in corso (SAL)': '#fdae61', 'affidamenti avviati': '#9ecae1', 'nessuna gara ANAC': '#bdbdbd'}
LBL = {'affidamenti avviati': 'solo affidamenti'}
ORD = {'collaudato': 0, 'lavori ultimati': 1, 'lavori in corso (SAL)': 2, 'affidamenti avviati': 3, 'nessuna gara ANAC': 4}

loc = defaultdict(set)
for f in ('data_opencup_match.csv', 'data_opencup_match_sud.csv', 'data_opencup_new_c.csv', 'data_opencup_new_s.csv'):
    for r in csv.DictReader(open(f'{S}/{f}')):
        if r['CODICE_COMUNE'].isdigit(): loc[r['CUP']].add(int(r['CODICE_COMUNE']))
itv = list(csv.DictReader(open(f'{D}/data/nextappennino_interventi.csv')))
by = defaultdict(list)
for r in itv:
    for c in loc[r['cup']] & set(COMUNI):
        by[c].append((r, len(loc[r['cup']])))

def split_b(t):  # titolo OpenCUP incentivi: "IMPRESA*OGGETTO*INDIRIZZO"
    p = [x.strip() for x in t.split('*')]
    return p[0], (p[1] if len(p) > 1 else '')
eur = lambda x: f"{float(x or 0):,.0f}".replace(',', '.')

# CSV
rows = []
for c in sorted(COMUNI, key=lambda k: COMUNI[k]):
    for r, n in by[c]:
        ben, ogg = split_b(r['titolo']) if r['macro'] == 'B' else ('', '')
        rows.append(dict(comune_crismat=COMUNI[c], istat=c, prov=PROV[c], macro=r['macro'], linea=r['linea'], linea_descr=LINEA.get(r['linea'], ''),
                         cup=r['cup'], titolo=r['titolo'], beneficiario=ben, importo_pnc=round(float(r['importo_pnc'] or 0), 2),
                         stato=r['stato'], ultimo_sal=r.get('ultimo_sal', ''), importo_sal_k=r.get('importo_sal_k', ''),
                         n_comuni=n, fonte_elenco=r['fonte'], cup_sostituito=r.get('sostituisce', '')))
with open(f'{D}/data/nextappennino_progetti_crismat.csv', 'w', newline='') as fh:
    w = csv.DictWriter(fh, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)

# HTML
def cup_link(c): return f"<a href='https://www.opencup.gov.it/portale/web/opencup/home/progetto/-/cup/{c}' target='_blank' rel='noopener'>{c}</a>"
def badge(s): return f"<span class='st' style='--c:{COL.get(s, '#ccc')}'>{html.escape(LBL.get(s, s))}</span>"
sec, toc, tot = [], [], Counter()
MULTI = {}
for c in COMUNI:
    for r, n in by[c]:
        if n > 1: MULTI[r["cup"]] = r
for c in sorted(COMUNI, key=lambda k: COMUNI[k]):
    L = by[c]; A = [x for x in L if x[0]['macro'] == 'A']; B = [x for x in L if x[0]['macro'] == 'B']
    own = lambda X: [r for r, n in X if n == 1]
    sA = sum(float(r['importo_pnc'] or 0) for r in own(A)); sB = sum(float(r['importo_pnc'] or 0) for r in own(B))
    tot['A'] += len(own(A)); tot['B'] += len(own(B)); tot['sA'] += sA; tot['sB'] += sB
    cnt = Counter(r['stato'] for r, n in A if n == 1)
    anchor = f"c{c}"
    toc.append(f"<a href='#{anchor}'>{COMUNI[c]}</a>")
    out = [f"<section id='{anchor}'><h2>{COMUNI[c]} <small>({PROV[c]})</small></h2>",
           f"<p class='sum'><b>{len(own(A))}</b> opere pubbliche · {sA/1e6:,.2f} M€ &nbsp;|&nbsp; <b>{len(own(B))}</b> progetti di imprese · {sB/1e6:,.2f} M€"
           + (" &nbsp;|&nbsp; " + ' '.join(f"{badge(s)} {cnt[s]}" for s in COL if cnt[s]) if cnt else '') + "</p>"]
    if A:
        out.append("<h3>Macro-misura A – opere pubbliche</h3><table><thead><tr><th>Linea</th><th>Intervento</th><th class='n'>Importo PNC €</th><th>Stato (ANAC)</th><th>Ultimo SAL</th><th>CUP</th></tr></thead><tbody>")
        for r, n in sorted(A, key=lambda x: (ORD.get(x[0]['stato'], 9), -float(x[0]['importo_pnc'] or 0))):
            multi = f" <span class='multi'>intervento su {n} comuni, non conteggiato nel totale</span>" if n > 1 else ''
            out.append(f"<tr><td title='{html.escape(LINEA.get(r['linea'], ''))}'>{r['linea']}</td><td>{html.escape(r['titolo']).replace('*', ' · ')}{multi}</td>"
                       f"<td class='n'>{eur(r['importo_pnc'])}</td><td>{badge(r['stato'])}</td><td>{r.get('ultimo_sal', '') or '–'}</td><td>{cup_link(r['cup'])}</td></tr>")
        out.append("</tbody></table>")
    if B:
        out.append("<h3>Macro-misura B – incentivi a imprese ed enti</h3><table><thead><tr><th>Linea</th><th>Beneficiario</th><th>Oggetto</th><th class='n'>Agevolazione PNC €</th><th>CUP</th></tr></thead><tbody>")
        for r, n in sorted(B, key=lambda x: (x[0]['linea'], -float(x[0]['importo_pnc'] or 0))):
            ben, ogg = split_b(r['titolo'])
            multi = f" <span class='multi'>progetto su {n} comuni, non conteggiato nel totale</span>" if n > 1 else ''
            out.append(f"<tr><td title='{html.escape(LINEA.get(r['linea'], ''))}'>{r['linea']}</td><td>{html.escape(ben)}</td><td>{html.escape(ogg)}{multi}</td>"
                       f"<td class='n'>{eur(r['importo_pnc'])}</td><td>{cup_link(r['cup'])}</td></tr>")
        out.append("</tbody></table>")
    out.append("<p class='top'><a href='#top'>↑ indice</a></p></section>")
    sec.append('\n'.join(out))

legend = ''.join(f"<li><b>{k}</b> {v}</li>" for k, v in LINEA.items())
page = f"""<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Progetti NextAppennino CRISMAT</title>
<style>
:root {{ --fg:#1d2733; --muted:#66707c; --line:#e3e6ea; --bg:#ffffff; --head:#f4f6f8; --accent:#d7301f; }}
@media (prefers-color-scheme: dark) {{ :root {{ --fg:#e6e9ed; --muted:#9aa4af; --line:#2c3440; --bg:#14181d; --head:#1c2229; }} }}
body {{ margin:0; background:var(--bg); color:var(--fg); font:14px/1.45 system-ui, sans-serif; }}
main {{ max-width:1100px; margin:0 auto; padding:24px 16px 60px; }}
h1 {{ font-size:1.6em; margin:0 0 4px; }} h2 {{ margin:2em 0 0.2em; padding-top:0.6em; border-top:3px solid var(--accent); }}
h2 small {{ color:var(--muted); font-weight:normal; }} h3 {{ font-size:1em; margin:1.2em 0 0.4em; color:var(--muted); }}
.lead {{ color:var(--muted); max-width:780px; }}
nav {{ display:flex; flex-wrap:wrap; gap:6px 14px; margin:16px 0; }} a {{ color:#2c6fb0; }}
.tot {{ background:var(--head); padding:10px 14px; border-radius:6px; }}
.sum {{ margin:0.2em 0; }}
table {{ width:100%; border-collapse:collapse; font-size:0.92em; }}
th, td {{ text-align:left; padding:5px 8px; border-bottom:1px solid var(--line); vertical-align:top; }}
th {{ background:var(--head); position:sticky; top:0; }} .n {{ text-align:right; white-space:nowrap; }}
td:last-child {{ white-space:nowrap; font-family:ui-monospace, monospace; font-size:0.9em; }}
.st {{ display:inline-block; padding:1px 7px; border-radius:9px; background:color-mix(in srgb, var(--c) 30%, transparent); border:1px solid var(--c); white-space:nowrap; font-size:0.85em; }}
.multi {{ display:block; color:var(--muted); font-size:0.85em; font-style:italic; }}
.top {{ font-size:0.85em; }} details {{ margin:12px 0; color:var(--muted); }}
@media (max-width:700px) {{ table, thead, tbody, tr, td, th {{ display:block; }} thead {{ display:none; }} tr {{ border-bottom:1px solid var(--line); padding:6px 0; }} td {{ border:0; padding:2px 0; }} .n {{ text-align:left; }} }}
</style></head><body><main id="top">
<h1>Progetti NextAppennino negli 11 comuni CRISMAT</h1>
<p class="lead">Interventi approvati del Fondo complementare PNC aree sisma 2009-2016 localizzati negli 11 comuni della
<i>Mappatura dei bisogni</i> CRISMAT. Per le opere pubbliche lo stato è ricostruito dalle gare collegate al CUP nella banca dati ANAC
(SAL, fine contratto, collaudo, aggiornamento novembre 2026): è un indicatore, non il dato ufficiale ReGiS.
Mappa: <a href="nextappennino_mappa_crismat.html">province della Mappatura dei bisogni</a>.</p>
<p class="tot">Totale 11 comuni: <b>{tot['A']}</b> opere pubbliche per <b>{tot['sA']/1e6:,.1f} M€</b> e <b>{tot['B']}</b> progetti di imprese
per <b>{tot['sB']/1e6:,.1f} M€</b> (esclusi gli interventi su più comuni, elencati sotto ciascun comune ma non sommati).
Gli interventi su più comuni che toccano questi comuni sono altri <b>{sum(1 for r in MULTI.values() if r['macro']=='A')}</b> opere pubbliche
per {sum(float(r['importo_pnc'] or 0) for r in MULTI.values() if r['macro']=='A')/1e6:,.1f} M€ (strade statali ANAS)
e <b>{sum(1 for r in MULTI.values() if r['macro']=='B')}</b> progetti di partenariato per {sum(float(r['importo_pnc'] or 0) for r in MULTI.values() if r['macro']=='B')/1e6:,.1f} M€.</p>
<nav>{''.join(toc)}</nav>
<details><summary>Linee di intervento</summary><ul>{legend}</ul></details>
{''.join(sec)}
<p class="lead" style="margin-top:3em;font-size:0.85em">Fonti: ordinanze e decreti PNC del Commissario straordinario sisma 2016 (elenchi CUP);
OpenCUP (localizzazione, titolo, beneficiario); ANAC BDNCP open data (CUP-CIG, stati di avanzamento, fine contratto, collaudo).
Dati in <a href="data/nextappennino_progetti_crismat.csv">nextappennino_progetti_crismat.csv</a>.</p>
</main></body></html>"""
open(f'{D}/nextappennino_progetti_crismat.html', 'w').write(page)
print('righe CSV', len(rows), dict(tot))
