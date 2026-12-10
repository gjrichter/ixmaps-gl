# Enti del Terzo settore iscritti al RUNTS negli 11 comuni

Elenco nominativo e scheda di ciascun ente, a integrazione della tabella «Enti del Terzo settore per tipologia giuridica e comune» del deck CRISMAT e del documento «Borghi e Territori in Rete – Dove e come intervenire con ACLI, ARCI e Legacoop», che riportano solo i conteggi (205 enti).

## Fonte e metodo

- **Elenco:** RUNTS, Ministero del Lavoro e delle Politiche Sociali, «Enti iscritti (formato Excel)», file `20261116_iscritti_v1.1.xlsx` (154.602 enti in Italia), scaricato il 16/11/2026 da servizi.lavoro.gov.it/runts. Filtro: comune **e** provincia della sede legale.
- **Schede:** per ognuno dei 208 enti è stata letta la scheda pubblica «Dettaglio» (ricerca per codice fiscale): forma giuridica, atto costitutivo, sede, PEC, attività di interesse generale (art. 5 d.lgs. 117/2017) e codici ICNPO, lavoratori, volontari, soci, componenti dell'organo di amministrazione, affiliazioni a reti associative, bilanci depositati, 5 per mille. 208 schede su 208 lette.
- **Cancellati:** file «Enti cancellati (formato Excel)», stessa data.
- **Dati personali:** non sono riportati nomi di legali rappresentanti e consiglieri, pur presenti nel registro.
- **Dati completi:** [runts_enti_11comuni.csv](../data/runts_enti_11comuni.csv) (una riga per ente, 34 colonne) e [runts_cancellati_11comuni.csv](../data/runts_cancellati_11comuni.csv).

## 1. Confronto con il documento

Oggi gli iscritti sono **208**, tre in più dei 205 del documento. Soci, volontari e lavoratori coincidono quasi esattamente: il documento si basa sulle stesse schede RUNTS.

| Comune | APS | ODV | Imprese sociali | Altri ETS | SMS | Totale oggi | Totale documento | Differenza |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Amatrice | 15 | 2 | 4 | 1 | 0 | 22 | 22 | – |
| Accumoli | 6 | 2 | 0 | 1 | 0 | 9 | 9 | – |
| Arquata del Tronto | 6 | 1 | 1 | 1 | 0 | 9 | 9 | – |
| Acquasanta Terme | 15 | 9 | 0 | 1 | 0 | 25 | 25 | – |
| Roccafluvione | 4 | 1 | 0 | 1 | 0 | 6 | 6 | – |
| Amandola | **14** | 3 | 6 | 4 | 1 | 28 | 27 | +1 |
| Norcia | 27 | 2 | 3 | 2 | 0 | 34 | 34 | – |
| Camerino | 18 | 6 | 1 | 5 | 0 | 30 | 30 | – |
| Valle Castellana | 2 | 2 | 0 | 0 | 0 | 4 | 4 | – |
| Sarnano | **7** | 4 | 0 | 3 | 0 | 14 | 13 | +1 |
| Matelica | 13 | **9** | 2 | 3 | 0 | 27 | 26 | +1 |
| **Totale** | 127 | 41 | 17 | 22 | 1 | **208** | 205 | +3 |

In grassetto le celle che differiscono dal documento. I tre enti in più sono, con ogni probabilità, gli ultimi iscritti nelle tre celle cambiate:

- ARCI C.A.CU.AM. APS (Amandola), iscritto il 12/11/2026
- SPAZIO SANT'AGOSTINO ASSOCIAZIONE DI PROMOZIONE SOCIALE (Sarnano), iscritto il 09/10/2026
- ASSOCIAZIONE NAZIONALE CARABINIERI GRUPPO VOLONTARIATO DI FATTO SEZ. MATELICA ODV (Matelica), iscritto il 13/10/2026

| | Soci persone fisiche | Volontari | Lavoratori |
|---|---:|---:|---:|
| Oggi (208 enti) | 10.802 | 3.284 | 51 |
| Documento (205 enti) | 10.688 | 3.266 | 51 |

Per le **17 imprese sociali** il RUNTS non riporta soci, volontari né lavoratori (i loro dati stanno nel Registro delle imprese): lo «0» del documento per le imprese sociali significa «dato non presente nel RUNTS», non assenza di addetti.

## 2. Enti cancellati

Nei comuni risultano **10 enti cancellati**, tutti fra l'aprile 2024 e il gennaio 2026. Cinque sono cancellazioni d'ufficio del gennaio 2026, tutte ad Amatrice (4) e Accumoli (1); tre sono imprese sociali cancellate dal Registro delle imprese.

| Comune | Denominazione | Sezione | Iscritto | Cancellato | Tipo |
|---|---|---|---|---|---|
| Amatrice | AMATRICE L'ALBA DEI PICCOLI PASSI APS | APS | 07/11/2022 | 21/01/2026 | Cancellato d'ufficio |
| Amatrice | ASSOCIAZIONE INSIEME PER SANT'ANGELO | APS | 07/11/2022 | 13/01/2026 | Cancellato d'ufficio |
| Accumoli | EKOCLUB INTERNATIONAL ONLUS  SEZ. PROV. RIETI | ODV | 07/11/2022 | 12/01/2026 | Cancellato d'ufficio |
| Amatrice | GLI AMICI DI CASALE | APS | 07/11/2022 | 12/01/2026 | Cancellato d'ufficio |
| Norcia | INCONTRO B COOPERATIVA SOCIALE IN LIQUIDAZIONE | Impresa sociale | 21/03/2022 | 27/01/2026 | Cancellato dal Registro Imprese |
| Acquasanta Terme | LA ROCCA APS | APS | 25/10/2022 | 04/04/2024 | Cancellato |
| Amatrice | RANGERS MONTI DELLA LAGA | ODV | 07/11/2022 | 20/01/2026 | Cancellato d'ufficio |
| Amandola | RURAL LIFE COOPERATIVA SOCIALE A RESPONSABILITA' LIMITATA IN LIQUIDAZIONE | Impresa sociale | 21/03/2022 | 01/08/2025 | Cancellato dal Registro Imprese |
| Amatrice | SELVA GRANDE SOCIETA' COOPERATIVA | Impresa sociale | 21/03/2022 | 04/07/2024 | Cancellato dal Registro Imprese |
| Norcia | VALNERINAONLINE APS | APS | 25/08/2022 | 28/10/2025 | Cancellato |

## 3. Reti associative nazionali

L'affiliazione è dichiarata nella scheda RUNTS dell'ente (sezione «Affiliazione / adesione ente associativo»). **89 enti su 208** dichiarano almeno un'affiliazione; 119 nessuna. Nessun ente dei comuni è a sua volta iscritto come rete associativa.

| Rete | Enti | Comuni |
|---|---:|---|
| UNPLI (Pro Loco) | 14 | Accumoli, Acquasanta Terme, Amandola, Amatrice, Arquata del Tronto, Camerino, Matelica, Norcia, Roccafluvione, Sarnano |
| ACLI | 12 | Acquasanta Terme, Amandola, Arquata del Tronto, Camerino, Matelica |
| CSEN | 6 | Acquasanta Terme, Norcia |
| AVIS | 6 | Acquasanta Terme, Amandola, Amatrice, Camerino, Matelica, Sarnano |
| Auser | 5 | Amandola, Arquata del Tronto, Camerino, Norcia, Valle Castellana |
| ASI | 4 | Accumoli, Amatrice, Camerino |
| Croce Rossa Italiana | 4 | Amatrice, Camerino, Matelica, Sarnano |
| OPES | 3 | Accumoli, Amatrice, Camerino |
| ANBIMA | 3 | Acquasanta Terme, Matelica, Sarnano |
| ARCI | 3 | Amandola, Matelica, Roccafluvione |
| AGESCI | 3 | Camerino, Matelica |
| Slow Food | 2 | Accumoli, Matelica |
| ADA | 2 | Camerino |
| UILT | 2 | Camerino, Sarnano |
| AVULSS | 2 | Camerino, Sarnano |
| altre 19 reti con un solo ente | 19 | |

### ACLI

| Comune | Ente | Tipo | Affiliazione dichiarata | Soci | Volontari | Sede |
|---|---|---|---|---:|---:|---|
| Acquasanta Terme | ARROSTICIOTTO - APS | APS | Acli Aps | 15 | 5 | Via Paolo Buonamici 10D |
| Acquasanta Terme | I LOVE ACQUASANTA APS | APS | Acli Aps | 26 | 16 | Via San Giovanni 6 |
| Acquasanta Terme | IL PONTE APS | APS | Associazioni Cristiane Lavoratori Italiani Aps | 101 | 3 | Frazione Ponte D'Arli 64 |
| Acquasanta Terme | LA TERRA DELLE MERAVIGLIE APS | APS | Us Acli Aps | 7 | 5 | Piazza Xx Settembre 12 |
| Acquasanta Terme | MONTE CALVO CIRCOLO SAN MARTINO | APS | Acli Aps | 18 | 5 | Frazione San Martino Snc |
| Acquasanta Terme | QUINTODECIMO APS | APS | Associazioni Cristiane Lavoratori Italiani Aps | 20 | 8 | Via Salaria Snc |
| Amandola | CIRCOLO BEATO ANTONIO MIGLIORATI | APS | Acli Aps | 26 | 1 | Via Giovanni Xiii 8 |
| Amandola | CIRCOLO CITTADINO AMANDOLA ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | Usacli Aps; A.C.L.I. - Associazioni Cristiane Lavoratori Italiani | 31 | 1 | Piazza Risorgimento 9 |
| Arquata del Tronto | CAPODACQUA APS | APS | Associazioni Cristiane Lavoratori Italiani Aps | 15 | 2 | Frazione Capodacqua Snc |
| Camerino | CIRCOLO RICREATIVO ACLI LE CONCE APS | APS | Associazioni Cristiane Lavoratori Italiani Aps | 185 | 25 | Viale Seneca Snc |
| Matelica | CIRCOLO ACLI CAVALIERI-APS | APS | Associazioni Cristiane Lavoratori Italiani Aps | 0 | 0 | Fraz.Cavalieri Snc |
| Matelica | CIRCOLO ACLI MATELICA APS | APS | Associazioni Cristiane Lavoratori Italiani Aps | 57 | 3 | Via Pergolesi 10 |

### ARCI

| Comune | Ente | Tipo | Affiliazione dichiarata | Soci | Volontari | Sede |
|---|---|---|---|---:|---:|---|
| Amandola | ARCI C.A.CU.AM. APS | APS | Arci Aps | 45 | 4 | Via Ciappardelli 1 |
| Matelica | ARCI PICCHIO | APS | Arci Aps | 13 | 13 | Via Beata Mattia 10 |
| Roccafluvione | ARCI AREA 54 APS | APS | Arci Aps | 42 | 2 | Piazza Aldo Moro 4 |

### Auser (vicina allo SPI-CGIL; rilevante come partner per anziani e domiciliarità)

| Comune | Ente | Tipo | Affiliazione dichiarata | Soci | Volontari | Sede |
|---|---|---|---|---:|---:|---|
| Amandola | AUSER - CIRCOLO LA GRAMIGNA APS ETS | APS | Auser Aps Associazione Nazionale Per L'Invecchiamento Attivo - Ets | 106 | 3 | Villa Casa Tasso 17 |
| Arquata del Tronto | AUSER-INSIEME CIRCOLO LI MUNGATURE APS | APS | Auser Aps Associazione Nazionale Per L'Invecchiamento Attivo | 15 | 1 | Salaria Km 145,500 Villaggio Sae Snc |
| Camerino | AUSER-INSIEME CIRCOLO IL BUCANEVE DI CAMERINO APS | APS | Auser Aps Rete Associativa Nazionale Per L'Invecchiamento Attivo | 60 | 1 | Piazzale Libero Polzonetti 4 |
| Norcia | AUSER VALNERINA - ODV | ODV | Auser Odv Associazione Nazionale; Auser Aps Associazione Nazionale Per L'Invecchiamento Attivo Ets | 82 | 21 | Via Giovanni Xxiii 14 |
| Valle Castellana | CIRCOLO AUSER SANTA RUFINA APS | APS | Auser Aps Associazione Nazionale | 20 | 1 | Frazione Santa Rufina Snc |

**Confronto con la ricognizione web del 15/11/2026** ([verifica_ACLI_ARCI_LegaCOOP.md](verifica_ACLI_ARCI_LegaCOOP.md)):

- **ACLI:** il RUNTS conferma Capodacqua (Arquata), i circoli di Acquasanta Terme (sei, non tre: anche I Love Acquasanta, Il Ponte e La Terra delle Meraviglie) e il Circolo ACLI Matelica di via Pergolesi 10, più il Circolo ACLI Cavalieri. Aggiunge **Amandola** (Circolo Beato Antonio Migliorati, Circolo Cittadino Amandola), indicata come «non trovata», e conferma **Camerino** con il Circolo ricreativo ACLI Le Conce (185 soci, 25 volontari), il più grande circolo ACLI dei comuni. A Sarnano nessun ente è affiliato alle ACLI: il CAF è un servizio, non un ente del registro.
- **ARCI:** oltre a ARCI Area 54 (Roccafluvione), risultano ARCI Picchio (**Matelica**) e ARCI C.A.CU.AM. (**Amandola**, iscritto il 12/11/2026).
- **Legacoop:** l'adesione alle centrali cooperative non è registrata nel RUNTS. L'unica affiliazione di un'impresa sociale è ASSET (Norcia) al consorzio Parsec. Per Legacoop va verificata sugli elenchi soci della centrale.
- **Auser:** non compare nella ricognizione, ma ha circoli ad Amandola, Arquata, Camerino, Norcia e **Valle Castellana** (Santa Rufina). Dei quattro comuni a massima fragilità, Valle Castellana e Arquata hanno un circolo Auser; ad Accumoli e Amatrice nessuna delle reti ACLI, ARCI, Auser ha un ente iscritto.

## 4. Attività di interesse generale (art. 5 d.lgs. 117/2017)

Ogni ente dichiara una o più attività. Numero di enti per attività, per comune:

| Attività | Amatrice | Accumoli | Arquata del Tronto | Acquasanta Terme | Roccafluvione | Amandola | Norcia | Camerino | Valle Castellana | Sarnano | Matelica | Totale |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| I – cultura e ricreazione | 13 | 7 | 7 | 15 | 5 | 12 | 24 | 23 | 3 | 10 | 19 | 138 |
| D – educazione e formazione | 7 | 2 | 5 | 8 | 4 | 11 | 19 | 13 | 2 | 8 | 16 | 95 |
| K – turismo sociale e culturale | 10 | 6 | 5 | 8 | 5 | 8 | 17 | 11 | 2 | 6 | 9 | 87 |
| F – patrimonio culturale e paesaggio | 11 | 5 | 5 | 9 | 5 | 8 | 13 | 10 | 2 | 6 | 5 | 79 |
| E – ambiente | 8 | 2 | 2 | 8 | 4 | 6 | 7 | 11 | 1 | 2 | 8 | 59 |
| T – sport dilettantistico | 4 | 3 | 3 | 4 | 2 | 5 | 12 | 5 | 0 | 5 | 3 | 46 |
| U – beneficenza | 5 | 2 | 3 | 1 | 1 | 3 | 4 | 8 | 1 | 6 | 9 | 43 |
| A – servizi sociali | 7 | 1 | 1 | 3 | 0 | 3 | 6 | 8 | 1 | 6 | 7 | 43 |
| L – povertà educativa | 2 | 0 | 1 | 2 | 2 | 4 | 11 | 8 | 0 | 6 | 7 | 43 |
| Z – riqualificazione beni pubblici | 5 | 3 | 2 | 3 | 3 | 3 | 10 | 5 | 0 | 2 | 6 | 42 |
| V – legalità e pace | 3 | 1 | 3 | 4 | 3 | 3 | 3 | 6 | 1 | 4 | 10 | 41 |
| W – diritti civili e sociali | 2 | 2 | 2 | 5 | 3 | 3 | 4 | 4 | 1 | 4 | 7 | 37 |
| C – socio-sanitario | 2 | 0 | 1 | 1 | 0 | 3 | 2 | 4 | 1 | 3 | 4 | 21 |
| Q – alloggio sociale | 2 | 0 | 1 | 1 | 2 | 1 | 5 | 2 | 2 | 1 | 2 | 19 |
| H – ricerca | 1 | 0 | 0 | 2 | 1 | 2 | 2 | 3 | 0 | 2 | 4 | 17 |
| R – accoglienza migranti | 1 | 0 | 1 | 0 | 0 | 3 | 1 | 6 | 1 | 1 | 3 | 17 |
| G – formazione universitaria | 0 | 0 | 0 | 1 | 2 | 2 | 0 | 6 | 0 | 1 | 4 | 16 |
| S – agricoltura sociale | 2 | 0 | 1 | 1 | 2 | 2 | 2 | 1 | 1 | 0 | 2 | 14 |
| B – sanità | 2 | 0 | 0 | 1 | 0 | 2 | 2 | 3 | 1 | 1 | 2 | 14 |
| J – radio comunitaria | 2 | 0 | 1 | 2 | 1 | 2 | 1 | 1 | 0 | 0 | 1 | 11 |
| Y – protezione civile | 1 | 1 | 0 | 0 | 0 | 1 | 0 | 1 | 1 | 2 | 1 | 8 |

Attività dichiarate da meno di 8 enti: O commercio equo (4); P inserimento lavorativo (4); M servizi ad altri ETS (4); N cooperazione allo sviluppo (4).

**Servizi alla persona** (A servizi sociali, B sanità, C socio-sanitario) per comune:

| Comune | Enti con A, B o C | di cui ODV | Volontari di questi enti |
|---|---:|---:|---:|
| Amatrice | 7 | 2 | 474 |
| Accumoli | 1 | 1 | 35 |
| Arquata del Tronto | 1 | 0 | 1 |
| Acquasanta Terme | 3 | 2 | 19 |
| Roccafluvione | 0 | 0 | 0 |
| Amandola | 5 | 2 | 397 |
| Norcia | 6 | 2 | 111 |
| Camerino | 8 | 5 | 179 |
| Valle Castellana | 2 | 1 | 53 |
| Sarnano | 6 | 4 | 235 |
| Matelica | 8 | 6 | 313 |

## 5. Struttura degli enti per comune

| Comune | Enti | Soci | Volontari | Lavoratori | Costituiti dal 2016 | Trasmigrati dai vecchi registri | Senza bilanci depositati | 5 per mille | Con affiliazione |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Amatrice | 22 | 1.387 | 621 | 1 | 12 | 4 | 6 | 15 | 4 |
| Accumoli | 9 | 398 | 96 | 0 | 5 | 2 | 4 | 5 | 5 |
| Arquata del Tronto | 9 | 577 | 100 | 1 | 4 | 5 | 1 | 4 | 4 |
| Acquasanta Terme | 25 | 691 | 284 | 0 | 12 | 12 | 11 | 11 | 11 |
| Roccafluvione | 6 | 185 | 14 | 1 | 3 | 3 | 2 | 3 | 2 |
| Amandola | 28 | 1.213 | 492 | 4 | 16 | 3 | 7 | 7 | 8 |
| Norcia | 34 | 1.566 | 276 | 1 | 14 | 14 | 9 | 17 | 17 |
| Camerino | 30 | 1.718 | 378 | 18 | 15 | 11 | 3 | 12 | 17 |
| Valle Castellana | 4 | 81 | 75 | 0 | 2 | 3 | 0 | 3 | 2 |
| Sarnano | 14 | 819 | 474 | 5 | 3 | 5 | 4 | 10 | 8 |
| Matelica | 27 | 2.167 | 474 | 20 | 15 | 12 | 6 | 11 | 11 |

- **101 enti su 208** sono stati costituiti nel 2016 o dopo (il sisma è dell'agosto 2016).
- **53 enti** non hanno ancora depositato alcun bilancio nel registro (molti sono iscritti di recente).
- I **51 lavoratori** stanno in 13 enti, e 37 di loro nei tre comitati della Croce Rossa di Matelica (17), Camerino (15) e Sarnano (5).
- Gli enti con più volontari sono AVIS Amandola (380), AVIS Amatrice (321), CRI Matelica (237), Associazione musicale Monti Azzurri a Sarnano (168) e CRI Sarnano (100).

## 6. Elenco degli enti per comune

Colonne: tipo, anno di costituzione, soci persone fisiche, volontari, lavoratori, reti nazionali, attività art. 5 (lettere, legenda in fondo), 5 per mille. Per le imprese sociali soci, volontari e lavoratori non sono nel RUNTS (indicati con «–»).

### Amatrice (RI) – 22 enti

1.387 soci, 621 volontari, 1 lavoratore. Reti presenti: ASI, AVIS, Croce Rossa Italiana, OPES, UNPLI (Pro Loco).

| Ente | Tipo | Costit. | Soci | Volont. | Lav. | Reti | Attività | 5‰ |
|---|---|---:|---:|---:|---:|---|---|---|
| ASSOCIAZIONE 'ENRICO GABRIELI COLLEMORESCO* APS | APS | 2009 | 25 | 6 | 0 |  | D E F I K Q T Z | sì |
| ASSOCIAZIONE CONFIGNO A.P.S. | APS | 1979 | 85 | 13 | 0 |  | E F I T K | sì |
| ASSOCIAZIONE LA CONCORDIA APS | APS | 1949 | 98 | 2 | 0 |  | F E D I | sì |
| ASSOCIAZIONE MUSICALE CITTA' DELL'AMATRICE APS | APS | 2021 | 38 | 38 | 0 |  | I D L U | sì |
| CENTRO SOCIALE ANZIANI AMATRICE ROCCO GAGLIARDI - APS | APS | 2021 | 91 | 5 | 0 | ASI; OPES | A I | sì |
| CLUB ALPINO ITALIANO SEZ. AMATRICE | APS | 1995 | 254 | 33 | 0 |  | F | sì |
| CORO CITTA' DELL'AMATRICE MARIA TERESA CARLONI , ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2017 | 16 | 12 | 0 |  | L J K D I | sì |
| LAGA INSIEME APS | APS | 2005 | 64 | 60 | 0 |  | A F I K | sì |
| LO SPIRITO NEL TEMPO - APS | APS | 2012 | 8 | 8 | 0 |  | D I K F |  |
| PET HOUSE RESCUE APS | APS | 2025 | 7 | 7 | 0 |  | E | sì |
| PRO LOCO DI AMATRICE APS | APS | 2017 | 60 | 7 | 0 | UNPLI (Pro Loco) | D E F I K T U V Z | sì |
| PRO RETROSI APS | APS | 1972 | 10 | 10 | 0 |  | U V W Z A E F K Q S T | sì |
| PRO SOMMATI APS | APS | 1990 | 40 | 10 | 0 |  | I A F K Z | sì |
| PRO VILLA CAPRICCHIA APS | APS | 2016 | 201 | 21 | 0 |  | K U I E | sì |
| TUTTI MATTI PER BAGNOLO - APS | APS | 2023 | 7 | 7 | 0 |  | A E F I J K Z |  |
| BIODISTRETTO ALTO LAZIO - VIA DEL SALE (ETS) | Altro ETS | 2024 | 1 | 0 | 0 |  | S F |  |
| AMATRICE TERRA VIVA - SOCIETA' A RESPONSABILITA' LIMITATA IMPRESA SOCIALE | Impresa sociale | 2019 | – | – | – |  |  |  |
| ARS LABOR - SOCIETA' COOPERATIVA SOCIALE | Impresa sociale | 1995 | – | – | – |  |  |  |
| CASALE NIBBI AZIENDA AGRICOLA SS | Impresa sociale | 2024 | – | – | – |  |  |  |
| RIDISEGNIAMO INSIEME IL FUTURO - SOCIETA' A RESPONSABILITA' LIMITATA - IMPRESA SOCIALE | Impresa sociale | 2019 | – | – | – |  |  |  |
| AVIS COMUNALE DI AMATRICE ORGANIZZAZIONE DI VOLONTARIATO ODV | ODV | 1977 | 321 | 321 | 1 | AVIS | A B C D U W H | sì |
| CROCE ROSSA ITALIANA - COMITATO DI AMATRICE - ORGANIZZAZIONE DI VOLONTARIATO | ODV | 2022 | 61 | 61 | 0 | Croce Rossa Italiana | Y V I R B C A | sì |

### Accumoli (RI) – 9 enti

398 soci, 96 volontari, 0 lavoratori. Reti presenti: ASI, OPES, Slow Food, UISP, UNPLI (Pro Loco).

| Ente | Tipo | Costit. | Soci | Volont. | Lav. | Reti | Attività | 5‰ |
|---|---|---:|---:|---:|---:|---|---|---|
| ASSOCIAZIONE ILLICA A.P.S. | APS | 1988 | 47 | 7 | 0 |  | F I K T Z | sì |
| CENTRO SOCIALE ANZIANI ACCUMOLI APS | APS | 2022 | 7 | 5 | 0 | ASI | I |  |
| PIU' FORTE RAGAZZI APS | APS | 2025 | 10 | 4 | 0 | ASI | I K T |  |
| PRO LOCO ACCUMOLI APS | APS | 1998 | 45 | 9 | 0 | UNPLI (Pro Loco) | V T I E Z K U F D | sì |
| RADICI ACCUMOLESI IN MARCIA ASD APS | APS | 2020 | 100 | 17 | 0 | OPES; UISP | I W K F | sì |
| SLOW FOOD RIETI E LE VALLI REATINE APS | APS | 2024 | 32 | 12 | 0 | Slow Food | D E I K W | sì |
| GRUPPO COMUNALE VOLONTARI DI PROTEZIONE CIVILE NEL COMUNE DI ACCUMOLI | Altro ETS | 2024 | 22 | 0 | 0 |  | Y |  |
| Associazione Nazionale Giacche Verdi Raggruppamento Lazio ODV | ODV | 2001 | 35 | 35 | 0 |  | F A K |  |
| VICO BADIO ODV | ODV | 1994 | 100 | 7 | 0 |  | F I U Z | sì |

### Arquata del Tronto (AP) – 9 enti

577 soci, 100 volontari, 1 lavoratore. Reti presenti: ACLI, Auser, FENALC, UNPLI (Pro Loco).

| Ente | Tipo | Costit. | Soci | Volont. | Lav. | Reti | Attività | 5‰ |
|---|---|---:|---:|---:|---:|---|---|---|
| ASSOCIAZIONE ASTROFILI FORCA CANAPINE APS | APS | 2023 | 170 | 4 | 0 |  | D F I | sì |
| ASSOCIAZIONE MONTE VECTOR APS | APS | 2019 | 300 | 0 | 0 | FENALC | V T U D K I |  |
| AUSER-INSIEME CIRCOLO LI MUNGATURE APS | APS | 1971 | 15 | 1 | 0 | Auser | U W S Q K I E C V Z R T L J F D A |  |
| CAPODACQUA APS | APS | 1990 | 15 | 2 | 0 | ACLI | I W |  |
| LE MARCHE ZOZZE-ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2024 | 7 | 3 | 0 |  | D F I K | sì |
| PRO LOCO DI ARQUATA DEL TRONTO APS | APS | 1995 | 65 | 65 | 0 | UNPLI (Pro Loco) | D E F I K T U V Z | sì |
| GRUPPO COMUNALE DI VOLONTARIATO DI PROTEZIONE CIVILE DI ARQUATA DEL TRONTO | Altro ETS |  | 0 | 0 | 0 |  |  |  |
| DONNE IN ARQUATA COOPERATIVA SOCIALE A.R.L. | Impresa sociale | 2018 | – | – | – |  |  |  |
| ARQUATA POTEST ORGANIZZAZIONE DI VOLONTARIATO | ODV | 2014 | 5 | 25 | 1 |  | F I K | sì |

### Acquasanta Terme (AP) – 25 enti

691 soci, 284 volontari, 0 lavoratori. Reti presenti: ACLI, ANBIMA, AVIS, CSEN, UNPLI (Pro Loco).

| Ente | Tipo | Costit. | Soci | Volont. | Lav. | Reti | Attività | 5‰ |
|---|---|---:|---:|---:|---:|---|---|---|
| APICOLTORI MARCHIGIANI APS | APS | 2023 | 92 | 7 | 0 |  | D E | sì |
| ARROSTICIOTTO - APS | APS | 2023 | 15 | 5 | 0 | ACLI | E I |  |
| ASSOCIAZIONE SPORTIVA DILETTANTISTICA I ZANN APS | APS | 2023 | 10 | 1 | 0 | CSEN | A I K T | sì |
| ASSOCIAZIONE TURISTICA PRO ACQUASANTA TERME APS | APS | 1995 | 37 | 34 | 0 | UNPLI (Pro Loco) | D E F I K T U V Z | sì |
| COMPLESSO BANDISTICO CITTA' DI ACQUASANTA TERME 'LUIGI SABATINI' APS | APS | 2001 | 60 | 60 | 0 | ANBIMA | I D J L V W | sì |
| FLENO- ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2022 | 32 | 9 | 0 |  | I | sì |
| I LOVE ACQUASANTA APS | APS | 2020 | 26 | 16 | 0 | ACLI | I W |  |
| IL PONTE APS | APS | 1997 | 101 | 3 | 0 | ACLI | I W |  |
| LA TERRA DELLE MERAVIGLIE APS | APS | 2003 | 7 | 5 | 0 | ACLI | I F K T D E |  |
| LABORATORIO DELLA SPERANZA ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS |  | 0 | 0 | 0 |  |  |  |
| LE ANTICHE VIE MULATTIERE DELL' ACQUASANTANO - ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2022 | 15 | 20 | 0 |  | F I D E K Z | sì |
| MONTE CALVO CIRCOLO SAN MARTINO | APS | 2023 | 18 | 5 | 0 | ACLI | I W E K S V |  |
| QUINTODECIMO APS | APS | 1992 | 20 | 8 | 0 | ACLI | I W | sì |
| SAN GREGORIO DEI BRIGANTI APS | APS | 2025 | 8 | 8 | 0 |  | F |  |
| SAN MARTINO IN MONTECALVO A.S.D./A.P.S. | APS | 2012 | 11 | 1 | 0 | CSEN | F K T |  |
| GRUPPO COMUNALE DI VOLONTARIATO DI PROTEZIONE CIVILE DI ACQUASANTA TERME | Altro ETS |  | 0 | 0 | 0 |  |  |  |
| AMICI DEL MULINO DI PIEDICAVA Organizzazione di Volontariato in breve AMICI DEL MULINO DI PIEDICAVA ODV | ODV |  | 0 | 0 | 0 |  |  |  |
| ASSOCIAZIONE VILLA CAGNANO ORGANIZZAZIONE DI VOLONTARIATO | ODV | 2013 | 36 | 36 | 0 |  | F I D | sì |
| AVIS COMUNALE DI ACQUASANTA TERME ODV | ODV | 2012 | 111 | 8 | 0 | AVIS | A |  |
| AVULSS ACQUASANTA TERME ODV | ODV |  | 0 | 0 | 0 |  |  | sì |
| CAMMINO NELLE TERRE MUTATE ODV | ODV | 2024 | 9 | 9 | 0 |  | D E F H I K O P Q V Z | sì |
| E.R.A. EUROPEAN RADIOAMATEUR ASSOCIATION ODV SEZIONE DI ACQUASANTA TERME | ODV | 2017 | 10 | 10 | 0 |  | J L K H I F G D E B C A |  |
| HEART USES BRAIN - LA ROCCA Organizzazione di volontariato | ODV |  | 0 | 0 | 0 |  |  |  |
| LE VILLE SUL TUFO  ORGANIZZAZIONE DI VOLONTARIATO in breve LE VILLE SUL TUFO ODV | ODV | 2019 | 56 | 20 | 0 |  | F | sì |
| SANTA MARIA DEL TRONTO- ORGANIZZAZIONE DI VOLNTARIATO IN BREVE SANTA MARIA DEL TRONTO- ODV | ODV | 2019 | 17 | 19 | 0 |  | I |  |

### Roccafluvione (AP) – 6 enti

185 soci, 14 volontari, 1 lavoratore. Reti presenti: ARCI, UNPLI (Pro Loco).

| Ente | Tipo | Costit. | Soci | Volont. | Lav. | Reti | Attività | 5‰ |
|---|---|---:|---:|---:|---:|---|---|---|
| ARCI AREA 54 APS | APS | 2017 | 42 | 2 | 0 | ARCI | V W K T F I D E |  |
| ECOLOGIE DEL POST-TERREMOTO - ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2022 | 8 | 0 | 0 |  | D E F H I W G K L O Q S Z | sì |
| PRO LOCO DI ROCCAFLUVIONE APS | APS | 1971 | 73 | 10 | 0 | UNPLI (Pro Loco) | D E F I K T U V Z | sì |
| VIVO APS | APS | 2014 | 15 | 2 | 0 |  | V W K Q J L I G D F |  |
| GRUPPO COMUNALE DI VOLONTARIATO DI PROTEZIONE CIVILE DI ROCCAFLUVIONE | Altro ETS |  | 0 | 0 | 0 |  |  |  |
| ECOMUSEO DEL MONTE CERESA ODV | ODV | 2017 | 47 | 0 | 1 |  | F I Z K S E | sì |

### Amandola (FM) – 28 enti

1.213 soci, 492 volontari, 4 lavoratori. Reti presenti: ACLI, ARCI, AVIS, Auser, Confederazione Italiana Campeggiatori, Federazione Italiana Sport Equestri, UNPLI (Pro Loco).

| Ente | Tipo | Costit. | Soci | Volont. | Lav. | Reti | Attività | 5‰ |
|---|---|---:|---:|---:|---:|---|---|---|
| AMANDOLA RIPARTE APS | APS | 2017 | 28 | 0 | 1 |  | F I |  |
| ANAGRAMMA - APS | APS | 2024 | 7 | 7 | 0 |  | J D I |  |
| ARCI C.A.CU.AM. APS | APS | 2026 | 45 | 4 | 0 | ARCI | I K |  |
| ASD CENTRO IPPICO SAN LORENZO APS | APS | 2001 | 11 | 8 | 2 | Federazione Italiana Sport Equestri | T | sì |
| ASSOCIAZIONE TEATRALE GLI INDIMENTICABILI | APS | 2000 | 8 | 5 | 0 |  | D F G I K L R V W |  |
| AUSER - CIRCOLO LA GRAMIGNA APS ETS | APS | 2000 | 106 | 3 | 0 | Auser | A C D E F I J K L Q R S T U V W Z | sì |
| CAMPER CLUB SIBILLINI AMANDOLA APS | APS | 2012 | 44 | 10 | 0 | Confederazione Italiana Campeggiatori | K |  |
| CENTRO CULTURALE CRESCENDO A.P.S. | APS | 2013 | 360 | 4 | 0 |  | D I T | sì |
| CIRCOLO BEATO ANTONIO MIGLIORATI | APS | 2023 | 26 | 1 | 0 | ACLI | I W |  |
| CIRCOLO CITTADINO AMANDOLA ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 1948 | 31 | 1 | 0 | ACLI | D E F K T U Z |  |
| FENICE APS | APS | 2026 | 11 | 11 | 0 |  | D I |  |
| IN.AM. INNOVAZIONE AMANDOLA INGEGNERE GIUSEPPE GALLOPPA ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2022 | 11 | 11 | 1 |  | D E F H I K L M N P | sì |
| PH3 ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2021 | 9 | 5 | 0 |  | D E F I K | sì |
| PRO LOCO DI AMANDOLA APS | APS | 2019 | 20 | 20 | 0 | UNPLI (Pro Loco) | D E F I K T U V Z |  |
| ASSOCIAZIONE SIBILLINI EUROPA ENTE DEL TERZO SETTORE | Altro ETS | 2023 | 9 | 0 | 0 |  | D G H L |  |
| COMUNITA' ENERGETICA RINNOVABILE SOCIALE-CER SIBILLINI ETS | Altro ETS | 2025 | 7 | 0 | 0 |  | E |  |
| FONDAZIONE VILLA CARLO BELLI LA QUIETE ETS | Altro ETS | 2023 | 0 | 0 | 0 |  | A B C D F I R S |  |
| GRUPPO COMUNALE DI VOLONTARIATO DI PROTEZIONE CIVILE DI AMANDOLA | Altro ETS | 1999 | 1 | 0 | 0 |  | Y |  |
| ANTIGONE SOCIETA' COOPERATIVA SOCIALE | Impresa sociale | 2020 | – | – | – |  |  |  |
| AZZURRA SERVIZI SRL IMPRESA SOCIALE | Impresa sociale | 2019 | – | – | – |  |  |  |
| CARNI DELLA MONTAGNA SOCIETA' COOPERATIVA AGRICOLA SOCIALE | Impresa sociale | 2019 | – | – | – |  |  |  |
| COOPERATIVA SOCIALE STELLA DEGLI APPENNINI | Impresa sociale | 2004 | – | – | – |  |  |  |
| DIMENSIONE NATURA SOCIETA' COOPERATIVA SOCIALE A R.L. | Impresa sociale | 1988 | – | – | – |  |  | sì |
| WEGA - IMPRESA SOCIALE | Impresa sociale | 2009 | – | – | – |  |  |  |
| ASSOCIAZIONE ITALIANA PER LA DONAZIONE DI ORGANI, TESSUTI E CELLULE ODV AIDO GRUPPO COMUNALE AMANDOLA FM | ODV | 2016 | 8 | 8 | 0 |  | M |  |
| AVIS COMUNALE DI AMANDOLA , ORGANIZZAZIONE DI VOLONTARIATO ODV | ODV | 2019 | 380 | 380 | 0 | AVIS | B |  |
| S. CRISTOFORO VIVERE E' VIVERE INSIEME - ORGANIZZAZIONE DI VOLONTARIATO IN BREVE S. CRISTOFORO VIVERE E' VIVERE INSIEME - ODV | ODV | 2006 | 13 | 14 | 0 |  | C | sì |
| SOCIETA' DEGLI ARTIERI DI MUTUO SOCCORSO DI AMANDOLA | SMS | 1863 | 78 | 0 | 0 |  | A |  |

### Norcia (PG) – 34 enti

1.566 soci, 276 volontari, 1 lavoratore. Reti presenti: A.R.C.Um., ACSI, AICS, Ancescao, Auser, CSEN, Federazione Centri Di Solidarieta' Ets, Federazione Italiana Sport Invernali, Fita, Parsec (consorzio coop.), UNPLI (Pro Loco).

| Ente | Tipo | Costit. | Soci | Volont. | Lav. | Reti | Attività | 5‰ |
|---|---|---:|---:|---:|---:|---|---|---|
| A.S.D. SCI CLUB NURSIA | APS | 2023 | 13 | 1 | 0 | Federazione Italiana Sport Invernali | T |  |
| ASSOCIAZIONE LI NIPUTI DE VESPASIA APS | APS | 2024 | 8 | 10 | 0 |  | I D K L |  |
| ASSOCIAZIONE PRO-MARCITE ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS |  | 0 | 0 | 0 |  |  |  |
| ASSOCIAZIONE SPORTIVA DILLETTANTISTICA E DI PROMOZIONE SOCIALE PRO SAN PELLEGRINO ASD - APS | APS | 2009 | 101 | 9 | 0 | CSEN | A D I K L T | sì |
| CENTRO SOCIALE RICREATIVO DI NORCIA APS | APS | 1998 | 61 | 5 | 0 | Ancescao | V W U K I |  |
| COMPAGNIA BALESTRIERI DI NORCIA SAN BENEDETTO APS | APS | 1995 | 21 | 1 | 0 | CSEN | D I |  |
| CORO SAN BENEDETTO CITTA' DI NORCIA APS | APS | 1985 | 18 | 5 | 0 | A.R.C.Um. | K I D | sì |
| GAD GRUPPO ARTISTI DILETTANTI COMPAGNIA TEATRALE ALBERTO E ANNA FERRARI APS | APS |  | 0 | 0 | 0 |  |  |  |
| HEMPINESS APS | APS | 2018 | 17 | 17 | 0 |  | F I |  |
| ILLYRIAN 2023 ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2023 | 35 | 7 | 0 |  | I D K |  |
| LA QUERCIA DI NOTTORIA APS | APS | 2014 | 14 | 10 | 0 |  | K I F | sì |
| LE API ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2014 | 13 | 3 | 0 |  | A B C D I | sì |
| MADONNA DEL QUALTRINO ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2017 | 7 | 7 | 0 |  | I F K D L Z | sì |
| NEOS ASD APS | APS | 2024 | 7 | 1 | 0 | CSEN | T F I L D |  |
| OPERA NURSIA A.P.S. | APS | 2019 | 25 | 6 | 0 | Federazione Centri Di Solidarieta' Ets | O D L | sì |
| PER IL SENTIERO DEL SILENZIO DA FRASCARO A NORCIA APS | APS | 2016 | 36 | 15 | 0 |  | K I E F | sì |
| PER LA VITA DI CASTELLUCCIO DI NORCIA APS | APS | 2016 | 145 | 10 | 0 |  | A D E F H I K Q U Z | sì |
| PRO LOCO ANCARANO APS | APS | 1980 | 92 | 15 | 0 | UNPLI (Pro Loco) | T D K I | sì |
| PRO LOCO CAMPI APS ETS | APS | 1982 | 100 | 20 | 1 | UNPLI (Pro Loco) | Z K F D I T E | sì |
| PRO LOCO CASTELLUCCIO APS | APS | 1982 | 30 | 5 | 0 | UNPLI (Pro Loco) | D E F I K T U V Z | sì |
| PRO LOCO DI CORTIGNO APS | APS |  | 0 | 0 | 0 |  |  | sì |
| PRO LOCO FORSIVO APS ETS | APS | 1981 | 42 | 20 | 0 | UNPLI (Pro Loco) | W Q I E T K F | sì |
| PRO NURSIA EVENTI ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2024 | 24 | 7 | 0 |  | I K F L D Q Z T | sì |
| QUINTESSENZA APS | APS | 2022 | 431 | 2 | 0 | AICS | I K Z |  |
| SISTEMA TATTICHE DIFENSIVE - ASSOCIAZIONE SPORTIVA DILETTANTISTICA - APS | APS | 2016 | 130 | 7 | 0 | ACSI | T I D L | sì |
| TEATRO TREDICI DI NORCIA APS | APS |  | 0 | 0 | 0 | Fita |  |  |
| TUTTI I COLORI DEL MONDO ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 1995 | 22 | 12 | 0 |  | A D H I K L Q S T W Z | sì |
| LEGA ITALIANA TIRO ALLA BALESTRA ETS | Altro ETS | 1986 | 33 | 1 | 0 | CSEN | D F I L T Z |  |
| NURSIALAND ENTE DEL TERZO SETTORE | Altro ETS | 2026 | 3 | 3 | 0 |  | I F K D L P E Z |  |
| ASSET SOCIETA' COOPERATIVA SOCIALE | Impresa sociale | 2011 | – | – | – | Parsec (consorzio coop.) |  | sì |
| COOPERATIVA L'INCONTRO  SOCIETA'  COOPERATIVA SOCIALE | Impresa sociale | 1985 | – | – | – |  |  |  |
| SANTA SCOLASTICA SOCIETA' COOPERATIVA SOCIALE | Impresa sociale | 2012 | – | – | – |  |  |  |
| AUSER VALNERINA - ODV | ODV | 2021 | 82 | 21 | 0 | Auser | W S U Q J F D B Z T V L R I E C A |  |
| AVIS COMUNALE DI NORCIA ORGANIZZAZIONE DI VOLONTARIATO | ODV | 1992 | 56 | 56 | 0 |  | A |  |

### Camerino (MC) – 30 enti

1.718 soci, 378 volontari, 18 lavoratori. Reti presenti: A.N.C.I.U. Associazione Nazionale Circoli Italiani Universitari, ACLI, ADA, AGESCI, ASI, AVIS, AVULSS, Archeoclub D'Italia Aps, Auser, Croce Rossa Italiana, Federazione Italiana Mathesis, Lega Nazionale Per La Difesa Del Cane, OPES, UILT, UNPLI (Pro Loco).

| Ente | Tipo | Costit. | Soci | Volont. | Lav. | Reti | Attività | 5‰ |
|---|---|---:|---:|---:|---:|---|---|---|
| ADA CON VALLICELLE-APS CAMERINO | APS | 2022 | 178 | 19 | 0 | ADA | A B F I L |  |
| AGESCI APS GRUPPO CAMERINO 1 | APS | 1974 | 85 | 20 | 0 | AGESCI | L R W Z E I Q V |  |
| AMICI DELLA MATEMATICA DELLE MARCHE, MATHESIS DI CAMERINO APS | APS | 2018 | 78 | 7 | 0 | Federazione Italiana Mathesis | D G H I |  |
| ARCHEOCLUB D'ITALIA APS MARCA DI CAMERINO | APS | 2020 | 25 | 3 | 0 | Archeoclub D'Italia Aps | D F G |  |
| ASSOCIAZIONE CULTURALE MUSICAMDO APS | APS | 2002 | 50 | 2 | 0 |  | I D E F G K L | sì |
| ASSOCIAZIONE DI PROMOZIONE SOCIALE  FESTA DELLE MOSSE | APS | 2025 | 9 | 9 | 0 |  | I T K | sì |
| ASSOCIAZIONE MICOLOGICA E BOTANICA MYCOFLORA (AMBMF) APS | APS | 2024 | 7 | 7 | 0 | ASI | E I |  |
| ASSOCIAZIONE PRO POLVERINA APS | APS | 2025 | 20 | 9 | 0 | UNPLI (Pro Loco) | D E F I K T U V Z |  |
| AUSER-INSIEME CIRCOLO IL BUCANEVE DI CAMERINO APS | APS | 2010 | 60 | 1 | 0 | Auser | M R Z F J T V D A Q I W L C S E U |  |
| CIRCOLO RICREATIVO ACLI LE CONCE APS | APS | 2004 | 185 | 25 | 0 | ACLI | I |  |
| CIRCOLO UNIVERSITARIO RICREATIVO CAMERTE PIERO ANGELI E MARGA MAIOLATESI, ASSOCIAZIONE DI PROMOZIONE SOCIALE, IN BREVE C.U.R.C. ANGELI E MAIOLATESI A.P.S. | APS | 1987 | 244 | 13 | 0 | A.N.C.I.U. Associazione Nazionale Circoli Italiani Universitari | I |  |
| GRUPPO TEATRO IN BILICO A.P.S. | APS | 2015 | 12 | 3 | 0 | UILT | D E G I K L R V W |  |
| INTER PARES - ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2022 | 12 | 10 | 0 |  | A D G I K L P R | sì |
| LEGA NAZIONALE PER LA DIFESA DEL CANE -SEZIONE DI CAMERINO E MATELICA ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2006 | 76 | 42 | 3 | Lega Nazionale Per La Difesa Del Cane | E | sì |
| MATURARE ATTRAVERSO LE RELAZIONI LA CULTURA E L'AMBIENTE ASSOCIAZIONE DI PROMOZIONE SOCIALE - MARCA APS | APS | 2021 | 19 | 27 | 0 | OPES | I E K F U | sì |
| MUSICI CAMERTI - SOAVI ALLEGREZZE DEI DA VARANO  APS | APS | 2024 | 14 | 14 | 0 |  | D F |  |
| PRO LOCO DI CAMERINO APS | APS | 1991 | 38 | 11 | 0 | UNPLI (Pro Loco) | D E F I K T U V Z |  |
| PRO LOCO SENTINO APS | APS | 2023 | 7 | 0 | 0 |  | F I K |  |
| ASSOCIAZIONE TERZIERO DI SOSSANTA | Altro ETS | 1992 | 145 | 0 | 0 |  | I K | sì |
| GRUPPO COMUNALE DI VOLONTARIATO DI PROTEZIONE CIVILE DI CAMERINO | Altro ETS | 2023 | 0 | 0 | 0 |  | Y |  |
| SCUOLA DI ALTA FORMAZIONE GIURIDICA - ETS | Altro ETS | 2011 | 0 | 0 | 0 |  | D G H I | sì |
| TERZIERO DI MEZZO - ENTE DEL TERZO SETTORE | Altro ETS | 1985 | 71 | 0 | 0 |  | I |  |
| TERZIERO DI MURALTO ENTE DEL TERZO SETTORE | Altro ETS | 1995 | 94 | 0 | 0 |  | I K | sì |
| SAN GIORGIO SOCIETA' COOPERATIVA SOCIALE ENTE DEL TERZO SETTORE | Impresa sociale | 2022 | – | – | – |  |  | sì |
| ADA Associazione per i Diritti degli Anziani Vallicelle Camerino ODV in forma abbreviata ADA Camerino ODV | ODV | 2022 | 9 | 9 | 0 | ADA | A D I U |  |
| AVIS COMUNALE DI CAMERINO ODV | ODV | 1957 | 144 | 11 | 0 | AVIS | U W D H B C A |  |
| AVULSS DI CAMERINO ODV | ODV | 2005 | 16 | 16 | 0 | AVULSS | U R T I L A C |  |
| CROCE ROSSA ITALIANA - COMITATO DI CAMERINO - ORGANIZZAZIONE DI VOLONTARIATO | ODV | 2014 | 93 | 93 | 15 | Croce Rossa Italiana | V I R B C A | sì |
| IONONCROLLO O.D.V. | ODV | 2016 | 20 | 20 | 0 |  | K U F I A D E L Z | sì |
| MICI AMICI ODV | ODV | 2024 | 7 | 7 | 0 |  | E | sì |

### Valle Castellana (TE) – 4 enti

81 soci, 75 volontari, 0 lavoratori. Reti presenti: ANPAS, Auser.

| Ente | Tipo | Costit. | Soci | Volont. | Lav. | Reti | Attività | 5‰ |
|---|---|---:|---:|---:|---:|---|---|---|
| APS ARUNA CHRISTI | APS | 2025 | 13 | 4 | 0 |  | I | sì |
| CIRCOLO AUSER SANTA RUFINA APS | APS | 2014 | 20 | 1 | 0 | Auser | U W V R S N Q I K E F A D |  |
| IL SOLE DI MACCHIA ETS-ODV | ODV | 2019 | 7 | 18 | 0 |  | K Q F I | sì |
| PUBBLICA ASSISTENZA CROCE VERDE ODV | ODV | 2004 | 41 | 52 | 0 | ANPAS | D Y B C | sì |

### Sarnano (MC) – 14 enti

819 soci, 474 volontari, 5 lavoratori. Reti presenti: ANBIMA, AVIS, AVULSS, Cers Consorzio Europeo Rievocazioni Storiche, Croce Rossa Italiana, FITEL, UILT, UNPLI (Pro Loco).

| Ente | Tipo | Costit. | Soci | Volont. | Lav. | Reti | Attività | 5‰ |
|---|---|---:|---:|---:|---:|---|---|---|
| ABBADIA 6.5 APS | APS | 2024 | 7 | 11 | 0 |  | I | sì |
| ASSOCIAZIONE MUSICALE MONTI AZZURRI | APS | 2004 | 168 | 168 | 0 | ANBIMA | I L V W | sì |
| CIRCOLO DI PIAZZA ALTA APS | APS | 1992 | 176 | 4 | 0 | UILT | I K L V W D F |  |
| MOVIMENTO GIOVANILE 62028 APS | APS | 2014 | 49 | 49 | 0 | FITEL | I K T |  |
| PRO LOCO PROSARNANO APS | APS | 1992 | 20 | 7 | 0 | UNPLI (Pro Loco) | D E F I K T U V Z | sì |
| SPAZIO SANT'AGOSTINO ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2026 | 7 | 7 | 0 |  | A D F I K L Q T U Z | sì |
| TAMBURINI DEL SERAFINO ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2009 | 67 | 67 | 0 | Cers Consorzio Europeo Rievocazioni Storiche | A D E F I K L N U V W T |  |
| CENTRO STUDI SARNANESI ETS | Altro ETS | 1988 | 50 | 0 | 0 |  | F | sì |
| GRUPPO COMUNALE DI VOLONTARIATO DI PROTEZIONE CIVILE DI SARNANO | Altro ETS | 2005 | 0 | 0 | 0 |  | Y |  |
| LA COMPAGNIA DI SOTTO MONTE ETS | Altro ETS | 2023 | 50 | 0 | 0 |  | D F G H I K L | sì |
| ASSOCIAZIONE ITALIANA FAMILIARI ALZHEIMER SARNANO MONTI AZZURRI ODV | ODV | 2011 | 9 | 9 | 0 |  | U D I C A | sì |
| AVIS COMUNALE DI SARNANO ODV | ODV | 1980 | 70 | 13 | 0 | AVIS | U D B W H C A | sì |
| AVULSS SARNANO ORGANIZZAZIONE DI VOLONTARIATO IN BREVE AVULSS SARNANO ODV | ODV | 2005 | 39 | 39 | 0 | AVULSS | A C I L R T U | sì |
| CROCE ROSSA ITALIANA COMITATO DI SARNANO ODV | ODV | 2014 | 107 | 100 | 5 | Croce Rossa Italiana | D A Y | sì |

### Matelica (MC) – 27 enti

2.167 soci, 474 volontari, 20 lavoratori. Reti presenti: ACLI, AGESCI, ANBIMA, ARCI, AVIS, Croce Rossa Italiana, Movimento Per La Vita Italiano, Slow Food, UNPLI (Pro Loco).

| Ente | Tipo | Costit. | Soci | Volont. | Lav. | Reti | Attività | 5‰ |
|---|---|---:|---:|---:|---:|---|---|---|
| AGESCI APS GRUPPO MATELICA 1 APS | APS | 2007 | 154 | 19 | 0 | AGESCI | W Q L E Z V R I |  |
| AGESCI ZONA ALTA MARCA APS | APS | 2019 | 754 | 14 | 0 | AGESCI | W R L E Z V Q I |  |
| AMICI DI DON  FRANCO  APS | APS | 2019 | 12 | 0 | 0 |  | D I K | sì |
| ARCI PICCHIO | APS | 2025 | 13 | 13 | 0 | ARCI | D I K L V W | sì |
| CASA SULL'ALBERO ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2019 | 54 | 11 | 2 |  | D L I | sì |
| CIRCOLO ACLI CAVALIERI-APS | APS |  | 0 | 0 | 0 | ACLI |  |  |
| CIRCOLO ACLI MATELICA APS | APS | 1998 | 57 | 3 | 0 | ACLI | I |  |
| COMITATO FESTE SAN ROCCO APS | APS | 2009 | 50 | 20 | 0 |  | D E F I K T U V Z |  |
| COMPLESSO BANDISTICO P. VESCHI ASSOCIAZIONE DI PROMOZIONE SOCIALE | APS | 2007 | 25 | 0 | 0 | ANBIMA | D I J L V W | sì |
| LULU' E IL PAESE DEL SORRISO APS | APS | 2019 | 81 | 20 | 0 |  | I | sì |
| PRO MATELICA APS | APS | 1975 | 29 | 22 | 1 | UNPLI (Pro Loco) | D E F I K T U V Z | sì |
| QUARTIERE REGINA PACIS APS | APS | 2026 | 18 | 11 | 0 |  | D E F I K T U V Z |  |
| SLOW FOOD MATELICA APS | APS | 2018 | 67 | 6 | 0 | Slow Food | D E I K M W |  |
| FONDAZIONE MARINI ETS | Altro ETS | 2026 | 2 | 0 | 0 |  | D U A |  |
| FONDAZIONE SOCIAL ECONOMIC DEVELOPMENT ENRICO MATTEI ETS | Altro ETS | 2022 | 1 | 0 | 0 |  | D C E G H I L N O S U V | sì |
| GRUPPO COMUNALE DI VOLONTARIATO DI PROTEZIONE CIVILE DI MATELICA | Altro ETS |  | 0 | 0 | 0 |  |  |  |
| FABBRICA D'INCLUSIONE 360 - SOCIETA' COOPERATIVA SOCIALE | Impresa sociale | 2022 | – | – | – |  |  |  |
| LA COMBRICCOLA DEI BIRICHINI - SOCIETA' COOPERATIVA SOCIALE | Impresa sociale | 2007 | – | – | – |  |  |  |
| ASSOCIAZIONE GEMELLAGGI GERMINA ORGANIZZAZIONE DI VOLONTARIATO | ODV | 2023 | 63 | 21 | 0 |  | A D I K U V |  |
| ASSOCIAZIONE NAZIONALE CARABINIERI GRUPPO VOLONTARIATO DI FATTO SEZ. MATELICA ODV | ODV | 2026 | 12 | 12 | 0 |  | A |  |
| AVIS COMUNALE DI MATELICA ODV | ODV | 1960 | 368 | 12 | 0 | AVIS | W H C A U D B |  |
| CENTRO DI AIUTO ALLA VITA DI MATELICA ODV | ODV | 2004 | 120 | 11 | 0 | Movimento Per La Vita Italiano | W R L D C Z V I G U A |  |
| CENTRO STUDI LUGLIO '67 ORGANIZZAZIONE DI VOLONTARIATO | ODV | 2021 | 20 | 12 | 0 |  | D F G H I K E |  |
| CROCE ROSSA ITALIANA COMITATO DI MATELICA ODV | ODV | 2014 | 237 | 237 | 17 | Croce Rossa Italiana | I C B Y D A | sì |
| OPERA CARITATIVA DON ANGELO CASERTANO ODV | ODV | 2017 | 20 | 20 | 0 |  | U A I | sì |
| ORGANIZZAZIONE DI VOLONTARIATO ROTI ODV | ODV | 2020 | 10 | 10 | 0 |  | S I K G H F D | sì |
| SCACCO MATTO -ORGANIZZAZIONE DI VOLONTARIATO IN BREVE SCACCO MATTO -ODV | ODV |  | 0 | 0 | 0 |  |  | sì |

## Legenda attività art. 5

**A** servizi sociali · **B** sanità · **C** socio-sanitario · **D** educazione e formazione · **E** ambiente · **F** patrimonio culturale e paesaggio · **G** formazione universitaria · **H** ricerca · **I** cultura e ricreazione · **J** radio comunitaria · **K** turismo sociale e culturale · **L** povertà educativa · **M** servizi ad altri ETS · **N** cooperazione allo sviluppo · **O** commercio equo · **P** inserimento lavorativo · **Q** alloggio sociale · **R** accoglienza migranti · **S** agricoltura sociale · **T** sport dilettantistico · **U** beneficenza · **V** legalità e pace · **W** diritti civili e sociali · **X** adozioni · **Y** protezione civile · **Z** riqualificazione beni pubblici

## Limiti

- Il RUNTS registra la **sede legale**. Enti attivi nei comuni ma con sede altrove (comitati provinciali, associazioni nazionali, circoli registrati presso la sede provinciale) non compaiono.
- Soci, volontari e lavoratori sono dichiarati dagli enti e aggiornati con tempi diversi.
- Le affiliazioni sono quelle dichiarate nel RUNTS; un ente può aderire a una rete senza averlo comunicato al registro.
- Il conteggio dei bilanci si riferisce ai documenti depositati nel RUNTS, non all'attività economica.
