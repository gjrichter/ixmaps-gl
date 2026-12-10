# NextAppennino – mappa interventi e stato di attuazione

`nextappennino_mappa_crismat.html` – mappa ixmaps-gl delle 6 province della *Mappatura dei bisogni* CRISMAT
(AP, FM, MC, PG, RI, TE; dati inline, si apre anche da disco), con gli 11 comuni CRISMAT bordati di rosso e un riepilogo dedicato (vedi la [mappa dei fabbisogni CRISMAT](../crismat_fabbisogni_map.html)).
`nextappennino_progetti_crismat.html` / `data/nextappennino_progetti_crismat.csv` – elenco dei progetti negli 11 comuni CRISMAT, per comune: opere pubbliche con stato ANAC,
incentivi con beneficiario; gli interventi su più comuni sono elencati ma non sommati (`python3 scripts/make_list.py <dir>`).

## File
Tutti i CSV sono nella cartella `data/`; gli script li leggono e li scrivono lì.

- `nextappennino_interventi.csv` – 2.177 CUP approvati (804 Misura A, 1.373 Misura B) (Misura A opere pubbliche, Misura B incentivi) con comune, importo PNC, stato.
- `nextappennino_comuni.csv` – aggregato per comune (codice ISTAT).
- `data_anac_status.csv` – CUP di Misura A con SAL/fine contratto/collaudo da ANAC.

## Metodo
1. Elenchi CUP Misura A (804 CUP): allegati ordinanze PNC 6-11/2021, integrati con la ricognizione dell'ord. 15/2021 (`data_master_ord15.csv`)
   e l'elenco FOI dell'ord. 40/2022 (`data_ord40.csv`); applicate le correzioni di ord. 18/2022, 40-41/2022, 43/2023, decreti 36-37/2023
   (`data_correzioni_misura_A.csv`: CUP errati, lotti, accorpamenti, CUP slave, definanziamenti). Script `scripts/consolidate_A.py`.
   Misura B: ultimo decreto "Dettaglio CUP" per linea (sisma2016.gov.it).
2. OpenCUP bulk (Centro + Sud): comune, titolo, titolare, costo.
3. ANAC BDNCP: CUP→CIG, poi stati di avanzamento, fine contratto, collaudo (file completi gen 2026 + mensili apr–nov 2026).
   Stato per CUP: collaudato > lavori ultimati (fine contratto su CIG con SAL) > lavori in corso (SAL) > solo affidamenti (CIG senza SAL) > nessuna gara.
   Per i CUP sostituiti vale il massimo fra stato del CUP nuovo e del vecchio.

## Limiti
- Indicatore di avanzamento, non il dato ufficiale ReGiS. Lavori piccoli senza schede SAL risultano "solo affidamenti".
- Misura A: le modifiche con solo cambio di importo/titolo e i decreti "utilizzo economie" 2025-26 non cambiano l'elenco CUP; importi restano quelli d'origine.
  Le linee A1 (servizi centrali), B4 (università/SNA) non sono incluse. Strade statali ANAS (A4.4), ferrovia (A4.2-A4.3) e progetti su >3 comuni
  sono nel CSV ma non in mappa (16 opere, 88,6 M€).
- CUP non trovati in OpenCUP restano non localizzati; gap ANAC feb–mar 2026.
- Misura B: solo concessione; avanzamento solo aggregato (rapporto Commissario: 786 imprese, 155 M€ erogati al 31.3.2026).

Rigenerare: `python3 scripts/consolidate_A.py <dir>`, `python3 scripts/build_dataset.py <dir>`, poi `python3 scripts/make_map.py` (senza opzioni rigenera la mappa CRISMAT; `--prov`, `--highlight`, `--out`, `--title`, `--view` per altre aree)
(`<dir>` = cartella con gli estratti OpenCUP e `data_cup_list*.csv`).
