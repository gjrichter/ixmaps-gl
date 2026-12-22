	// ----------------------------------------------------------------
	// temi per denominazione
	// ----------------------------------------------------------------

	var theme_percentuale_RD = 
		{
			"layer": "Comuni_2011",
			"field": "% di RD [RD/RT]",
			"style": {
				"type": "CHOROPLETHE|QUANTILE|ZEROISVALUE|NEGATIVEISVALUE|VALUES","valueupper":"1:250000","valuescale":"1.5",
				"colorscheme": [ "5","#FF4800","#7CB832","auto","#F7FA7A" ],
				"fillopacity":"0.6",
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE","maxshadow":"2000",
				"lookuptoupper": "true",
				"title":"Raccolta differenziata",
				"snippet":"% della racolta differenziata per comune",
				"units": "%"
			}
		};
	var theme_percentuale_RD_min_max = 
		{
			"layer": "Comuni_2011",
			"field": "% di RD [RD/RT]",
			"style": {
				"type": "CHOROPLETHE|QUANTILE|DOPACITY|BIPOLAR|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
				"colorscheme": [ "5","#FF4800","#7CB832","auto","#F7FA7A" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE","maxshadow":"2000",
				"lookuptoupper": "true",
				"units": "%",
				"title":"Raccolta differenziata",
				"snippet":"% della racolta differenziata per comune, l'intensità evidenzia i minimi e massimi"
			}
		};
	var theme_percentuale_RD_densita = 
		{
			"layer": "Comuni_2011",
			"field": "% di RD [RD/RT]",
			"style": {
				"type": "CHOROPLETHE|QUANTILE|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
				"colorscheme": [ "5","#FF4800","#7CB832","auto","#F7FA7A" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE","maxshadow":"2000",
				"alphafield": "PR Residenti",
				"alphafield100": "$density$",
				"dopacitypow": "1.5",
				"dopacityscale": "5",
				"lookuptoupper": "true",
				"units": "%",
				"title":"Raccolta differenziata",
				"snippet":"% della racolta differenziata per comune, l'intensità evidenzia la densità della popolazione"
			}
		};
	var theme_percentuale_RD_pro_capite = 
		{
			"layer": "Comuni_2011",
			"field": "% di RD [RD/RT]",
			"style": {
				"type": "CHOROPLETHE|QUANTILE|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
				"colorscheme": [ "5","#FF4800","#7CB832","auto","#F7FA7A" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE","maxshadow":"2000",
				"alphafield": "PT pro capite (kg/ab)",
				"dopacitypow": "0.2",
				"dopacityscale": "1000",
				"lookuptoupper": "true",
				"units": "%",
				"title":"Raccolta differenziata",
				"snippet":"% della racolta differenziata per comune, l'intensità evidenzia il totale rifiuti pro capite"
			}
		};
	var theme_percentuale_RD_totale = 
		{
			"layer": "Comuni_2011",
			"field": "% di RD [RD/RT]",
			"style": {
				"type": "CHOROPLETHE|QUANTILE|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
				"colorscheme": [ "5","#FF4800","#7CB832","auto","#F7FA7A" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE","maxshadow":"2000",
				"alphafield": "RT Rifiuti totali (t/a)[RU+RD]",
				"dopacitypow": "2",
				"dopacityscale": "10",
				"lookuptoupper": "true",
				"units": "%",
				"title":"Raccolta differenziata",
				"snippet":"% della racolta differenziata per comune, l'intensità evidenzia il totale dei rifiuti"
			}
		};
	var theme_percentuale_RD_colonnine = 
		{
			"layer": "Comuni_2011",
			"field": "% di RD [RD/RT]",
			"style": {
				"type": "CHART|PIE|3D|QUANTILE|HEIGHT|SIZE|VALUES|ZEROISVALUE|NEGATIVEISVALUE",
				"colorscheme": [ "5","#FF4800","#7CB832","auto","#F7FA7A" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT"
			}
		};
	var theme_percentuale_RD_deviazione = 
		{
			"layer": "Comuni_2011",
			"field": "% di RD [RD/RT]",
			"style": {
				"type": "CHART|BAR|POINTER|DEVIATION|EQUIDISTANT|SIZE|ZEROISVALUE|NEGATIVEISVALUE","maxshadow":"2000",
				"colorscheme": [ "5","#FF4800","#7CB832","auto","#F7FA7A" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT"
			}
		};

	var theme_frazione_dominante = 
		{
			"layer": "Comuni_2011",
			"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
			"field100": "PR Residenti",
			"style": {
				"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES","valueupper":"1:250000",
				"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE",
				"lookuptoupper": "true",
				"title":"Frazioni dominanti",
				"snippet":"frazione che supera di più la media regionale",
				"units":"kg",
				"weights":"1000",
				"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero"
			}
		};
	var theme_frazione_dominante_densita = 
		{
			"layer": "Comuni_2011",
			"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
			"field100": "PR Residenti",
			"style": {
				"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
				"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE",
				"lookuptoupper": "true",
				"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
				"alphafield": "PR Residenti",
				"alphafield100": "$density$",
				"dopacitypow": "1.5",
				"dopacityscale": "5",
				"title":"Frazioni dominanti",
				"snippet":"intensità evidenzia la densità della popolazione",
				"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero"
			}
		};
	var theme_frazione_dominante_pro_capite = 
		{
			"layer": "Comuni_2011",
			"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
			"field100": "PR Residenti",
			"style": {
				"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
				"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE",
				"lookuptoupper": "true",
				"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
				"alphafield": "PT pro capite (kg/ab)",
				"dopacitypow": "0.2",
				"dopacityscale": "1000",
				"title":"Frazioni dominanti",
				"snippet":"intensità segue il totale pro capite",
				"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero)"
			}
		};
	var theme_frazione_dominante_totale = 
		{
			"layer": "Comuni_2011",
			"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
			"field100": "PR Residenti",
			"style": {
				"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
				"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE",
				"lookuptoupper": "true",
				"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
				"alphafield": "RT Rifiuti totali (t/a)[RU+RD]",
				"dopacitypow": "2",
				"dopacityscale": "10",
				"title":"Frazioni dominanti",
				"snippet":"intensità evidenzia i rifiuti totale",
				"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero)"
			}
		}
	var theme_frazione_dominante_percentuale_RD = 
		{
			"layer": "Comuni_2011",
			"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
			"field100": "PR Residenti",
			"style": {
				"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
				"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE",
				"lookuptoupper": "true",
				"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
				"alphafield": "% di RD [RD/RT]",
				"dopacitypow": "0.5",
				"dopacityscale": "1",
				"title":"Frazioni dominanti",
				"snippet":"intensità segue la percentuale della differenziata",
				"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero"
			}
		};


	var xxxtheme_frazione_dominante_densita = 
					{
						"layer": "Comuni_2011",
						"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
						"field100": "PR Residenti",
						"style": {
							"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
							"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
							"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
							"lookupfield": "ISTAT","titlefield":"COMUNE",
							"lookuptoupper": "true",
							"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
							"alphafield": "PR Residenti",
							"alphafield100": "$density$",
							"dopacitypow": "1.5",
							"dopacityscale": "5",
							"snippet":"intensità evidenzia la densità della popolazione",
							"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero"
						}
					};
	var xxxtheme_frazione_dominante_pro_capite = 
					{
						"layer": "Comuni_2011",
						"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
						"field100": "PR Residenti",
						"style": {
							"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
							"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
							"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
							"lookupfield": "ISTAT","titlefield":"COMUNE",
							"lookuptoupper": "true",
							"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
							"alphafield": "PT pro capite (kg/ab)",
							"dopacitypow": "0.2",
							"dopacityscale": "500",
							"snippet":"intensità segue il totale pro capite",
							"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero)"
						}
					};
	var xxxtheme_frazione_dominante_totale = 
					{
						"layer": "Comuni_2011",
						"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
						"field100": "PR Residenti",
						"style": {
							"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
							"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
							"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
							"lookupfield": "ISTAT","titlefield":"COMUNE",
							"lookuptoupper": "true",
							"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
							"alphafield": "RT Rifiuti totali (t/a)[RU+RD]",
							"dopacitypow": "2",
							"dopacityscale": "10",
							"snippet":"intensità evidenzia i rifiuti totale",
							"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero)"
						}
					};
	var xxxtheme_frazione_dominante_RD = 
					{
						"layer": "Comuni_2011",
						"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
						"field100": "PR Residenti",
						"style": {
							"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES|FORCE","valueupper":"1:250000",
							"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
							"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
							"lookupfield": "ISTAT","titlefield":"COMUNE",
							"lookuptoupper": "true",
							"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
							"alphafield": "% di RD [RD/RT]",
							"dopacitypow": "0.2",
							"dopacityscale": "2",
							"snippet":"intensità segue la percentuale della differenziata",
							"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero"
						}
					};




	var theme_aree_consorzi_percentuale_RD = 
		{
			"layer": "Comuni_2011",
			"field": "CONSORZIO",
			"style": {
				"type": "CHOROPLETHE|EXACT|SIZE",
				"colorscheme": [ "23","mineral","","","" ],
				"fillopacity":"0.6",
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE","showdata":"1",
				"sizefield": "% di RD [RD/RT]",
				"title":"aree dei consorzi",
				"snippet":"medie delle % della raccolta differenziata",
				"units":"%"
			}
		};
	var theme_aree_consorzi_totale_RD = 
		{
			"layer": "Comuni_2011",
			"field": "CONSORZIO",
			"style": {
				"type": "CHOROPLETHE|EXACT|SUM",
				"colorscheme": [ "23","mineral","","","" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE","showdata":"1",
				"sizefield": "RD Raccolte differenziate (t/a)",
				"title":"tonnellate per anno di raccolta differenziata",
				"units":"t/a"
			}
		};
	var theme_frazioni_pallini = 
		{
		"layer": "Comuni_2011",
		"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
		"field100": "PR Residenti",
		"style": {
			"type": "CHART|SYMBOL|SEQUENCE|CENTER|SORT|DOWN|SUM|QUANTILE|FRACTION|SIZE|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE",
			"colorscheme": [
				"#CF8E14",
				"#389932",
				"#FFF317",
				"#A9F5E3",
				"#288FF7",
				"#C0C0C2",
				"#FFCE52",
				"#F5E2A4",
				"#DC686E",
				"#FF0D0D"],
			"evidence": "isolate",
			"shadow": "false",
			"dominantfilter": "mean",
			"dominantdfilter": "0",
			"dbtable": "rifiuti",
			"dbtableType": "csv",
			"dbtableUrl": "https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv",
			"itemfield": "ISTAT",
			"lookupfield": "ISTAT",
			"lookuptoupper": "true",
			"symbols": [
				"circle",
				"circle",
				"circle",
				"circle",
				"circle",
				"circle",
				"circle",
				"circle",
				"circle",
				"circle"],
			"values": [],
			"units": "",
			"title": "Frazione prevalente",
			"sizevalueunits": "",
			"alphavalueunits": "",
			"label": [
				"Frazione organica",
				"Sfalci e potature",
				"Carta e cartone",
				"Vetro",
				"Multi materiale",
				"Metalli e contenitori metallici",
				"Plastica",
				"Legno",
				"Tessili",
				"Ingombranti e Raee avviati a recupero"],
			"weights": "1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
			"scale": "1",
			"datacache": "true",
			"titlefield": "COMUNE",
			"aggregation": "sum",
			"fadenegative": "1"
			}
		};

	var theme_frazioni_pallini_up = 
		{
		"layer": "Comuni_2011",
		"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
		"field100": "PR Residenti",
		"style": {
			"type": "CHART|SYMBOL|SEQUENCE|CENTER|SORT|UP|SUM|QUANTILE|FRACTION|SIZE|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE",
			"colorscheme": [
				"#CF8E14",
				"#389932",
				"#FFF317",
				"#A9F5E3",
				"#288FF7",
				"#C0C0C2",
				"#FFCE52",
				"#F5E2A4",
				"#DC686E",
				"#FF0D0D"],
			"evidence": "isolate",
			"shadow": "false",
			"dominantfilter": "mean",
			"dominantdfilter": "0",
			"dbtable": "rifiuti",
			"dbtableType": "csv",
			"dbtableUrl": "https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv",
			"itemfield": "ISTAT",
			"lookupfield": "ISTAT",
			"lookuptoupper": "true",
			"symbols": [
				"circle",
				"circle",
				"circle",
				"circle",
				"circle",
				"circle",
				"circle",
				"circle",
				"circle",
				"circle"],
			"values": [],
			"units": "",
			"title": "Frazione prevalente",
			"sizevalueunits": "",
			"alphavalueunits": "",
			"label": [
				"Frazione organica",
				"Sfalci e potature",
				"Carta e cartone",
				"Vetro",
				"Multi materiale",
				"Metalli e contenitori metallici",
				"Plastica",
				"Legno",
				"Tessili",
				"Ingombranti e Raee avviati a recupero"],
			"weights": "1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
			"scale": "1",
			"datacache": "true",
			"titlefield": "COMUNE",
			"aggregation": "sum",
			"fadenegative": "1"
			}
		};

	var theme_frazioni_pallini_a_caso = 
	{
	"layer": "Comuni_2011",
	"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
	"field100": "PR Residenti",
	"style": {
		"type": "CHART|SYMBOL|SEQUENCE|STAR|SORT|RANDOM|SUM|QUANTILE|FRACTION|SIZE|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|VALUES",
		"colorscheme": [
			"#CF8E14",
			"#389932",
			"#FFF317",
			"#A9F5E3",
			"#288FF7",
			"#C0C0C2",
			"#FFCE52",
			"#F5E2A4",
			"#DC686E",
			"#FF0D0D"],
		"evidence": "isolate",
		"shadow": "false",
		"dominantfilter": "mean",
		"dominantdfilter": "0",
		"dbtable": "rifiuti",
		"dbtableType": "csv",
		"dbtableUrl": "https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv",
		"itemfield": "ISTAT",
		"lookupfield": "ISTAT",
		"lookuptoupper": "true",
		"symbols": [
			"circle",
			"circle",
			"circle",
			"circle",
			"circle",
			"circle",
			"circle",
			"circle",
			"circle",
			"circle"],
		"values": [],
		"units": "",
		"title": "Frazione prevalente",
		"sizevalueunits": "",
		"alphavalueunits": "",
		"label": [
			"Frazione organica",
			"Sfalci e potature",
			"Carta e cartone",
			"Vetro",
			"Multi materiale",
			"Metalli e contenitori metallici",
			"Plastica",
			"Legno",
			"Tessili",
			"Ingombranti e Raee avviati a recupero"],
		"weights": "1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
		"scale": "1",
		"datacache": "true",
		"titlefield": "COMUNE",
		"aggregation": "sum",
		"fadenegative": "1"
		}
	}

	var xxxtheme_frazione_dominante = 
		{
			"layer": "Comuni_2011",
			"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
			"field100": "PR Residenti",
			"style": {
				"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|FORCE",
				"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE",
				"lookuptoupper": "true",
				"units":"kg",
				"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
				"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero"
			}
		};

	var theme_frazione_dominante_densita = 
		{
			"layer": "Comuni_2011",
			"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
			"field100": "PR Residenti",
			"style": {
				"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|FORCE",
				"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
				"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
				"lookupfield": "ISTAT","titlefield":"COMUNE",
				"lookuptoupper": "true",
				"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
				"alphafield": "PR Residenti",
				"alphafield100": "$density$",
				"dopacitypow": "1.5",
				"dopacityscale": "5",
				"snippet":"intensità evidenzia la densità della popolazione",
				"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero"
			}
		};

	var theme_frazioni_2011_2014_area_chart = 
		{
			"layer": "Comuni_2011",
			"field": "Organica 2011|Carta 2011|Vetro 2011|Multi materiale 2011|Raee 2011|Organica 2012|Carta 2012|Vetro 2012|Multi materiale 2012|Raee 2012|Organica 2013|Carta 2013|Vetro 2013|Multi materiale 2013|Raee 2013|Organica 2014|Carta 2014|Vetro 2014|Multi materiale 2014|Raee 2014",
			"field100": "PR Residenti",
			"style": {
				"type": "CHART|SYMBOL|PLOT|LINES|AREA|STACKED|TITLE|GRID|BOX|SEQUENCE|NOSORT|FIXSIZE|FRACTION|AGGREGATE|RECT|ZEROISVALUE|CLEAR",
				"colorscheme": [
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D",
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D",
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D",
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D"],
				"evidence": "isolate",
				"fillopacity": "0.9",
				"shadow": "true",
				"dominantfilter": "mean",
				"dominantdfilter": "0",
				"dbtable": "rifiuti_storico_carta_vetro_multi_materiale",
				"dbtableType": "ext",
				"dbtableExt": "../../app/Piemonte/Piemonte_Rifiuti_2014_OnePage/dbbroker.js",
				"itemfield": "ISTAT",
				"lookupfield": "ISTAT",
				"lookuptoupper": "true",
				"symbols": ["circle"],
				"values": [],
				"units": "kg",
				"title": "Variazioni dal 2012 al 2014",
				"snippet": "kg pro captite nella raccolta differenziata",
				"sizevalueunits": "",
				"alphavalueunits": "",
				"xaxis": [
					"2011",
					"2012",
					"2013",
					"2014"],
				"label": [
					"Organica",
					"Carta",
					"Vetro",
					"Multi Materiale",
					"RAEE"],
				"weights": "1000",
				"scale": "0.693",
				"field100min": "1000",
				"maxvalue": "250",
				"showdata": "false",
				"datacache": "true",
				"titlefield": "COMUNE",
				"aggregation": "mean",
				"rangescale": "0.5",
				"normalsizevalue": "30",
				"valuedecimals": "0",
				"fadenegative": "0.5",
				"gridx": "5",
				"gridwidth": "63516.3324936419",
				"gridwidthpx": "150"
				}
			};

	var theme_frazioni_5_2011_2014 = 
		{
			"layer": "Comuni_2011",
			"field": "Organica 2011|Carta 2011|Vetro 2011|Multi materiale 2011|Raee 2011|Organica 2012|Carta 2012|Vetro 2012|Multi materiale 2012|Raee 2012|Organica 2013|Carta 2013|Vetro 2013|Multi materiale 2013|Raee 2013|Organica 2014|Carta 2014|Vetro 2014|Multi materiale 2014|Raee 2014",
			"field100": "PR Residenti",
			"style": {
				"type": "CHART|SYMBOL|PLOT|LINES|TITLE|GRID|BOX|SEQUENCE|NOSORT|FIXSIZE|FRACTION|ZEROISVALUE|AGGREGATE|RECT|CLEAR",
				"weights":"1000",
				"colorscheme": [
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D",
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D",
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D",
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D"],
				"evidence": "isolate",
				"fillopacity": "0.9",
				"shadow": "true",
				"dominantfilter": "mean",
				"dominantdfilter": "0",
				"dbtable": "rifiuti_storico_carta_vetro_multi_materiale",
				"dbtableType": "ext",
				"dbtableExt": "../../app/Piemonte/Piemonte_Rifiuti_2014_OnePage/dbbroker.js",
				"itemfield": "ISTAT",
				"lookupfield": "ISTAT",
				"lookuptoupper": "true",
				"symbols": [
					"circle"],
				"xaxis": [
					"2011",
					"2012",
					"2013",
					"2014"],
				"gridx":"5",
				"label": [
					"Organica",
					"Carta",
					"Vetro",
					"Multi Materiale",
					"RAEE"],
				"values": [],
				"units": "kg",
				"valuedecimals":"0",
				"title": "Variazioni dal 2012 al 2014",
				"snippet": "kg pro captite nella raccolta differenziata",
				"sizevalueunits": "",
				"alphavalueunits": "",
				"scale": "0.7",
				"showdata": "true",
				"datacache": "true",
				"titlefield": "COMUNE",
				"aggregation": "mean",
				"rangescale": "0.5",
				"normalsizevalue": "3",
				"fadenegative": "0.5",
				"maxvalue":"100",
				"gridwidth": "21051.838231097467",
				"gridwidthpx": "150"
				}
			};
	var theme_frazioni_6_2011_2014 = 
		{
			"layer": "Comuni_2011",
			"field": "Potature 2011|Organica 2011|Carta 2011|Vetro 2011|Multi materiale 2011|Raee 2011|Potature 2012|Organica 2012|Carta 2012|Vetro 2012|Multi materiale 2012|Raee 2012|Potature 2013|Organica 2013|Carta 2013|Vetro 2013|Multi materiale 2013|Raee 2013|Potature 2014|Organica 2014|Carta 2014|Vetro 2014|Multi materiale 2014|Raee 2014",
			"field100": "PR Residenti",
			"style": {
				"type": "CHART|SYMBOL|PLOT|LINES|TITLE|GRID|BOX|SEQUENCE|NOSORT|FIXSIZE|FRACTION|ZEROISVALUE|AGGREGATE|RECT|GRIDSIZE|CLEAR",
				"colorscheme": [
					"RGB(56,153,50)",
					"RGB(207,142,20)",
					"RGB(255,211,23)",
					"RGB(153,229,211)",
					"RGB(40,143,247)",
					"RGB(255,13,13)",
					"RGB(56,153,50)",
					"RGB(207,142,20)",
					"RGB(255,211,23)",
					"RGB(153,229,211)",
					"RGB(40,143,247)",
					"RGB(255,13,13)",
					"RGB(56,153,50)",
					"RGB(207,142,20)",
					"RGB(255,211,23)",
					"RGB(153,229,211)",
					"RGB(40,143,247)",
					"RGB(255,13,13)",
					"RGB(56,153,50)",
					"RGB(207,142,20)",
					"RGB(255,211,23)",
					"RGB(153,229,211)",
					"RGB(40,143,247)",
					"RGB(255,13,13)"],
				"fillopacity": "0.9",
				"shadow": "false",
				"dbtable": "rifiuti_storico_carta_vetro_multi_materiale",
				"dbtableType": "ext",
				"dbtableExt": "../../app/Piemonte/Piemonte_Rifiuti_2014_OnePage/dbbroker.js",
				"datacache": "true",
				"itemfield": "ISTAT",
				"lookupfield": "ISTAT",
				"lookuptoupper": "true",
				"showdata": "true",
				"symbols": [
					"circle"],
				"label": [
					"Potature",
					"Organica",
					"Carta",
					"Vetro",
					"Multi Materiale",
					"RAEE"],
				"xaxis": [
					"2011",
					"2012",
					"2013",
					"2014"],
				"units": "kg",
				"weights": "1000",
				"normalsizevalue": "3",
				"scale": "0.85",
				"rangescale": "0.45",
				"maxvalue": "100",
				"bordercolor": "black",
				"boxopacity": "0.7",
				"titlefield": "COMUNE",
				"valuedecimals": "0",
				"fadenegative": "0.5",
				"gridx": "6",
				"gridwidthpx": "120",
				"aggregationscale": [
					"1:100",
					"200px",
					"1:100000",
					"120px",
					"1:500000",
					"80px"],
				"dominantfilter": "mean",
				"dominantdfilter": "0",
				"title": "Variazioni dal 2012 al 2014",
				"snippet": "kg pro captite nella raccolta differenziata"
				}
			};
	var theme_frazioni_6_2011_2014_area_chart = 
		{
			"layer": "Comuni_2011",
			"field": "Potature 2011|Organica 2011|Carta 2011|Vetro 2011|Multi materiale 2011|Raee 2011|Potature 2012|Organica 2012|Carta 2012|Vetro 2012|Multi materiale 2012|Raee 2012|Potature 2013|Organica 2013|Carta 2013|Vetro 2013|Multi materiale 2013|Raee 2013|Potature 2014|Organica 2014|Carta 2014|Vetro 2014|Multi materiale 2014|Raee 2014",
			"field100": "PR Residenti",
			"style": {
				"type": "CHART|SYMBOL|PLOT|LINES|AREA|STACKED|TITLE|GRID|BOX|SEQUENCE|NOSORT|FIXSIZE|FRACTION|AGGREGATE|RECT|ZEROISVALUE|GRIDSIZE|CLEAR",
				"colorscheme": [
					"#389932",
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D",
					"#389932",
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D",
					"#389932",
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D",
					"#389932",
					"#CF8E14",
					"#FFD317",
					"#99E5D3",
					"#288FF7",
					"#FF0D0D"],
				"fillopacity": "0.9",
				"shadow": "false",
				"dbtable": "rifiuti_storico_carta_vetro_multi_materiale",
				"dbtableType": "ext",
				"dbtableExt": "../../app/Piemonte/Piemonte_Rifiuti_2014_OnePage/dbbroker.js",
				"datacache": "true",
				"itemfield": "ISTAT",
				"lookupfield": "ISTAT",
				"lookuptoupper": "true",
				"symbols": [
					"circle"],
				"label": [
					"Potature",
					"Organica",
					"Carta",
					"Vetro",
					"Multi Materiale",
					"RAEE"],
				"xaxis": [
					"2011",
					"2012",
					"2013",
					"2014"],
				"units": "kg",
				"weights": "1000",
				"normalsizevalue": "30",
				"scale": "0.85",
				"rangescale": "0.35",
				"field100min": "1000",
				"maxvalue": "250",
				"bordercolor": "black",
				"boxopacity": "0.9",
				"titlefield": "COMUNE",
				"valuedecimals": "0",
				"fadenegative": "0.5",
				"gridx": "6",
				"gridwidthpx": "80",
				"aggregationscale": [
					"1:100",
					"200px",
					"1:100000",
					"120px",
					"1:500000",
					"80px"],
				"dominantfilter": "mean",
				"dominantdfilter": "0",
				"title": "La raccolta differenziata dal 2011 al 2014",
				"snippet": "kg pro captite per frazione"
				}
			};
	var theme_percentuale_RD_2011_2014 = 
		{
			"layer": "Comuni_2011",
			"field": "% RD 2011|% RD 2012|% RD 2013|% RD 2014",
			"field100": "",
			"style": {
				"type": "CHART|SYMBOL|SEQUENCE|PLOTVAR|BOX|GRID|TITLE|LINES|FIXSIZE|AGGREGATE|MEAN|RECT|GRIDSIZE|CLEAR",
				"colorscheme": [
					"#FF8800"],
				"fillopacity": "0.9",
				"shadow": "false",
				"dbtable": "rifiuti_storico",
				"dbtableType": "ext",
				"dbtableExt": "../../app/Piemonte/Piemonte_Rifiuti_2014_OnePage/dbbroker.js",
				"datacache": "true",
				"itemfield": "ISTAT",
				"lookupfield": "ISTAT",
				"lookuptoupper": "true",
				"showdata": "false",
				"symbols": [
					"circle"],
				"xaxis": [
					"2011",
					"2012",
					"2013",
					"2014"],
				"units": "%",
				"normalsizevalue": "3",
				"scale": "0.85",
				"rangescale": "0.7",
				"bordercolor": "black",
				"boxopacity": "0.8",
				"titlefield": "COMUNE",
				"fadenegative": "0.5",
				"gridwidthpx": "150",
				"aggregationscale": [
					"1:100",
					"200px",
					"1:100000",
					"120px",
					"1:500000",
					"80px"],
				"dominantfilter": "mean",
				"dominantdfilter": "0",
				"title": "raccolta differenziata 2011-2014",
				"snippet": "variazioni della percentuale dal 2011 al 2014"
				}
			};
	var theme_frazione_dominante_densita = 
					{
						"layer": "Comuni_2011",
						"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
						"field100": "PR Residenti",
						"style": {
							"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|FORCE",
							"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
							"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
							"lookupfield": "ISTAT","titlefield":"COMUNE",
							"lookuptoupper": "true",
							"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
							"alphafield": "PR Residenti",
							"alphafield100": "$density$",
							"dopacitypow": "1.5",
							"dopacityscale": "5",
							"snippet":"intensità evidenzia la densità della popolazione",
							"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero"
						}
					};
	var theme_frazione_dominante_pro_capite = 
					{
						"layer": "Comuni_2011",
						"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
						"field100": "PR Residenti",
						"style": {
							"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|FORCE",
							"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
							"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
							"lookupfield": "ISTAT","titlefield":"COMUNE",
							"lookuptoupper": "true",
							"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
							"alphafield": "PT pro capite (kg/ab)",
							"dopacitypow": "0.2",
							"dopacityscale": "500",
							"snippet":"intensità segue il totale pro capite",
							"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero)"
						}
					};
	var theme_frazione_dominante_totale = 
					{
						"layer": "Comuni_2011",
						"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
						"field100": "PR Residenti",
						"style": {
							"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|FORCE",
							"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
							"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
							"lookupfield": "ISTAT","titlefield":"COMUNE",
							"lookuptoupper": "true",
							"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
							"alphafield": "RT Rifiuti totali (t/a)[RU+RD]",
							"dopacitypow": "2",
							"dopacityscale": "10",
							"snippet":"intensità evidenzia i rifiuti totale",
							"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero)"
						}
					};
	var theme_frazione_dominante_RD = 
					{
						"layer": "Comuni_2011",
						"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
						"field100": "PR Residenti",
						"style": {
							"type": "CHOROPLETHE|DOMINANT|FRACTION|DOPACITY|ZEROISVALUE|NEGATIVEISVALUE|FORCE",
							"colorscheme": [ "#CF8E14","#389932","#FFF317","#A9F5E3","#288FF7","#C0C0C2","#FFCE52","#F5E2A4","#DC686E","#FF0D0D" ],
							"dbtable": "rifiuti csv url(https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv)",
							"lookupfield": "ISTAT","titlefield":"COMUNE",
							"lookuptoupper": "true",
							"weights":"1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
							"alphafield": "% di RD [RD/RT]",
							"dopacitypow": "0.2",
							"dopacityscale": "2",
							"snippet":"intensità segue la percentuale della differenziata",
							"label": "Frazione organica|Sfalci e potature|Carta e cartone|Vetro|Multi materiale|Metalli e contenitori metallici|Plastica|Legno|Tessili|Ingombranti e Raee avviati a recupero"
						}
					};

var theme_frazione_6_area_chart_nobox = 
{
	"layer": "Comuni_2011",
	"field": "Potature 2011|Organica 2011|Carta 2011|Vetro 2011|Multi materiale 2011|Raee 2011|Potature 2012|Organica 2012|Carta 2012|Vetro 2012|Multi materiale 2012|Raee 2012|Potature 2013|Organica 2013|Carta 2013|Vetro 2013|Multi materiale 2013|Raee 2013|Potature 2014|Organica 2014|Carta 2014|Vetro 2014|Multi materiale 2014|Raee 2014",
	"field100": "PR Residenti",
	"style": {
		"type": "CHART|SYMBOL|PLOT|LINES|AREA|STACKED||SEQUENCE|NOSORT|FIXSIZE|FRACTION|AGGREGATE|RECT|ZEROISVALUE|CLEAR",
		"colorscheme": [
			"#389932",
			"#CF8E14",
			"#FFD317",
			"#99E5D3",
			"#288FF7",
			"#FF0D0D",
			"#389932",
			"#CF8E14",
			"#FFD317",
			"#99E5D3",
			"#288FF7",
			"#FF0D0D",
			"#389932",
			"#CF8E14",
			"#FFD317",
			"#99E5D3",
			"#288FF7",
			"#FF0D0D",
			"#389932",
			"#CF8E14",
			"#FFD317",
			"#99E5D3",
			"#288FF7",
			"#FF0D0D"],
		"evidence": "isolate",
		"fillopacity": "0.9",
		"shadow": "true",
		"dominantfilter": "mean",
		"dominantdfilter": "0",
		"dbtable": "rifiuti_storico_carta_vetro_multi_materiale",
		"dbtableType": "ext",
		"dbtableExt": "../../app/Piemonte/Piemonte_Rifiuti_2014_OnePage/dbbroker.js",
		"itemfield": "ISTAT",
		"lookupfield": "ISTAT",
		"lookuptoupper": "true",
		"symbols": [
			"circle"],
		"values": [],
		"units": "kg",
		"title": "La raccolta differenziata dal 2011 al 2014",
		"snippet": "kg pro captite per frazione",
		"sizevalueunits": "",
		"alphavalueunits": "",
		"xaxis": [
			"2011",
			"2012",
			"2013",
			"2014"],
		"label": [
			"Potature",
			"Organica",
			"Carta",
			"Vetro",
			"Multi Materiale",
			"RAEE"],
		"weights": "1000",
		"scale": "0.4",
		"field100min": "1000",
		"maxvalue": "250",
		"datacache": "true",
		"titlefield": "COMUNE",
		"aggregation": "mean",
		"rangescale": "0.5",
		"normalsizevalue": "30",
		"valuedecimals": "0",
		"fadenegative": "0.5",
		"gridx": "6",
		"gridwidth": "9006.893332089814",
		"gridwidthpx": "42.26622444"
		}
	};

var theme_frazione_stella_aggregato = 
{
	"layer": "Comuni_2011",
	"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
	"field100": "PR Residenti",
	"style": {
		"type": "CHART|SYMBOL|SEQUENCE|STAR|SORT|DOWN|DOPACITY|AGGREGATE|FRACTION|VALUES|ZEROISVALUE|NEGATIVEISVALUE",
		"colorscheme": [
			"#CF8E14",
			"#389932",
			"#FFF317",
			"#A9F5E3",
			"#288FF7",
			"#C0C0C2",
			"#FFCE52",
			"#F5E2A4",
			"#DC686E",
			"#FF0D0D"],
		"evidence": "isolate",
		"fillopacity": "0.6339933666000003",
		"shadow": "true",
		"dominantfilter": "mean",
		"dominantdfilter": "0",
		"dbtable": "rifiuti",
		"dbtableType": "csv",
		"dbtableUrl": "https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv",
		"itemfield": "ISTAT",
		"lookupfield": "ISTAT",
		"lookuptoupper": "true",
		"symbols": [
			"circle",
			"circle",
			"circle",
			"circle",
			"circle",
			"circle",
			"circle",
			"circle",
			"circle",
			"circle"],
		"values": [],
		"units": "",
		"title": "Raccolta differenziata",
		"snippet":"kg pro capite 2014",
		"sizevalueunits": "",
		"alphavalueunits": "",
		"label": [
			"Frazione organica",
			"Sfalci e potature",
			"Carta e cartone",
			"Vetro",
			"Multi materiale",
			"Metalli e contenitori metallici",
			"Plastica",
			"Legno",
			"Tessili",
			"Ingombranti e Raee avviati a recupero"],
		"weights": "1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
		"scale": "1.4554485000000004",
		"datacache": "true",
		"titlefield": "COMUNE",
		"aggregation": "mean",
		"rangescale": "1",
		"fadenegative": "1",
		"clipparts": "0",
		"gridwidth": "30px"
		}
	}

var theme_frazione_plotvar_aggregato = 
{
	"layer": "Comuni_2011",
	"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
	"field100": "PR Residenti",
	"style": {
		"type": "CHART|RECT|SYMBOL|SIZE|SEQUENCE|PLOTVAR|SORT|BYMEAN|BOX|GRID|TITLE|SIZE|FRACTION|ZEROISVALUE|NEGATIVEISVALUE|CLEAR|AGGREGATE|GRIDSIZE",
		"colorscheme": [
			"#CF8E14",
			"#389932",
			"#FFF317",
			"#A9F5E3",
			"#288FF7",
			"#C0C0C2",
			"#FFCE52",
			"#F5E2A4",
			"#DC686E",
			"#FF0D0D"],
		"shadow": "false",
		"dbtable": "rifiuti",
		"dbtableUrl": "https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv",
		"dbtableType": "csv",
		"datacache": "true",
		"itemfield": "ISTAT",
		"lookupfield": "ISTAT",
		"lookuptoupper": "true",
		"symbols": [
			"circle"],
		"label": [
			"Frazione organica",
			"Sfalci e potature",
			"Carta e cartone",
			"Vetro",
			"Multi materiale",
			"Metalli e contenitori metallici",
			"Plastica",
			"Legno",
			"Tessili",
			"Ingombranti e Raee avviati a recupero"],
		"units": "kg",
		"weights": "1000,1000,1000,1000,1000,1000,1000,1000,1000,1000",
		"normalsizevalue": "50",
		"scale": "0.8",
		"rangescale": "0.9",
		"maxvalue": "100",
		"boxmargin": "7",
		"titlefield": "COMUNE",
		"fadenegative": "1",
		"gridwidthpx": "120",
        "boxopacity":"0.7",
		"dominantfilter": "mean",
		"dominantdfilter": "0",
		"title": "Frazioni (kg pro capite)"
		}
	}
			var theme_frazione_dotplot_aggregato = 
			{
			"layer": "Comuni_2011",
			"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Metalli e contenitori metallici (t/a)|Plastica (t/a)|Legno (t/a)|Tessili (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
			"field100": "PR Residenti",
			"style": {
				"type": "CHART|SYMBOL|SEQUENCE|SORT|UP|ZEROISVALUE|RECT|AGGREGATE|AUTOGRID|AUTOSIZE|CLEAR|CENTER",
				"colorscheme": [
					"#CF8E14",
					"#389932",
					"#FFF317",
					"#A9F5E3",
					"#288FF7",
					"#C0C0C2",
					"#FFCE52",
					"#F5E2A4",
					"#DC686E",
					"#FF0D0D"],
				"evidence": "isolate",
				"shadow": "true",
				"dominantfilter": "mean",
				"dominantdfilter": "0",
				"dbtable": "rifiuti",
				"dbtableType": "csv",
				"dbtableUrl": "https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv",
				"itemfield": "ISTAT",
				"lookupfield": "ISTAT",
				"lookuptoupper": "true",
				"symbols": [
					"circle",
					"circle",
					"circle",
					"circle",
					"circle",
					"circle",
					"circle",
					"circle",
					"circle",
					"circle"],
				"values": [],
				"units": "kg",
				"title": "Frazione prevalente",
				"sizevalueunits": "",
				"alphavalueunits": "",
				"label": [
					"Frazione organica",
					"Sfalci e potature",
					"Carta e cartone",
					"Vetro",
					"Multi materiale",
					"Metalli e contenitori metallici",
					"Plastica",
					"Legno",
					"Tessili",
					"Ingombranti e Raee avviati a recupero"],
				"scale": "1.5",
				"datacache": "true",
				"titlefield": "COMUNE",
				"aggregation": "mean",
				"normalsizevalue": "45.95074455899198",
				"fadenegative": "1",
				"gridwidth": "10707.335456085839",
				"gridwidthpx": "50"
				}
			};

var theme_frazione_deviazioni = 
{
	"layer": "Comuni_2011",
	"field": "Frazione organica (t/a)|Sfalci e potature (t/a)|Carta e cartone (t/a)|Vetro (t/a)|Multi materiale (t/a)|Ingombranti e Raee avviati a recupero (t/a)",
	"field100": "RD Raccolte differenziate (t/a)",
	"style": {
		"type": "CHART|BAR|POINTER|DEVIATION|NEGATIVEISVALUE|EQUIDISTANT|FRACTION|SIZE|ZEROISVALUE|NONEGATIVE",
		"colorscheme": [
			"#CF8E14",
			"#389932",
			"#FFEC1C",
			"#7BFECD",
			"#006FFF",
			"#FF0D0D"],
		"evidence": "isolate",
		"shadow": "false",
		"dominantfilter": "mean",
		"dominantdfilter": "0",
		"dbtable": "rifiuti",
		"dbtableType": "csv",
		"dbtableUrl": "https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv",
		"itemfield": "ISTAT",
		"lookupfield": "ISTAT",
		"lookuptoupper": "true",
		"values": [],
		"units": "",
		"title": "Frazione prevalente",
		"snippet":"le frecce indicano la deviazione standard della frazione che supera la media regionale",
		"sizevalueunits": "",
		"alphavalueunits": "",
		"label": [
			"Frazione organica",
			"Sfalci e potature",
			"Carta e cartone",
			"Vetro",
			"Multi materiale",
			"Ingombranti e Raee avviati a recupero"],
		"scale": "2.5",
		"datacache": "true",
		"titlefield": "COMUNE",
		"aggregation": "mean",
		"rangescale": "10",
		"normalsizevalue": "20"
		}
	};

	var theme_RD_2011_2014 = 
	{
	"layer": "Comuni_2011",
	"field": "% RD 2011|% RD 2014",
	"field100": "",
	"style": {
		"type": "CHART|BAR|POINTER|DIFFERENCE|SIZE",
		"colorscheme": [
			"5",
			"#FF4800",
			"#7CB832",
			"auto",
			"#F7FA7A"],
		"evidence": "isolate",
		"fillopacity": "0.9",
		"shadow": "true",
		"dominantfilter": "mean",
		"dominantdfilter": "0",
		"dbtable": "rifiuti_storico",
		"dbtableType": "ext",
		"dbtableExt": "../../app/Piemonte/Piemonte_Rifiuti_2014_OnePage/dbbroker.js",
		"itemfield": "ISTAT",
		"lookupfield": "ISTAT",
		"lookuptoupper": "true",
		"values": [],
		"units": "%",
		"title": "raccolta differenziata 2011/2014",
		"snippet": "variazione della percentuale dal 2011 al 2014",
		"sizevalueunits": "",
		"alphavalueunits": "",
		"scale": "3",
		"showdata": "true",
		"datacache": "true",
		"titlefield": "COMUNE",
		"aggregation": "mean",
		"normalsizevalue": "100",
		"fadenegative": "0.5"
		}
	}
	var theme_RD_2011_2014_materiale_plotvarianz = 
	{
	"layer": "Comuni_2011",
	"field": "Potature 2011|Organica 2011|Carta 2011|Vetro 2011|Multi materiale 2011|Raee 2011|Potature 2012|Organica 2012|Carta 2012|Vetro 2012|Multi materiale 2012|Raee 2012|Potature 2013|Organica 2013|Carta 2013|Vetro 2013|Multi materiale 2013|Raee 2013|Potature 2014|Organica 2014|Carta 2014|Vetro 2014|Multi materiale 2014|Raee 2014",
	"field100": "PR Residenti",
	"style": {
		"type": "CHART|SYMBOL|PLOTVAR|TITLE|GRID|BOX|SEQUENCE|NOSORT|SIZE|FRACTION|ZEROISVALUE|AGGREGATE|RECT|CLEAR|GRIDSIZE",
		"colorscheme": [
			"#389932",
			"#CF8E14",
			"#FFD317",
			"#99E5D3",
			"#288FF7",
			"#FF0D0D"],
		"fillopacity": "0.9",
		"shadow": "false",
		"dbtable": "rifiuti_storico_carta_vetro_multi_materiale",
		"dbtableType": "ext",
		"dbtableExt": "../../app/Piemonte/Piemonte_Rifiuti_2014_OnePage/dbbroker.js",
		"datacache": "true",
		"itemfield": "ISTAT",
		"lookupfield": "ISTAT",
		"lookuptoupper": "true",
		"showdata": "true",
		"symbols": [
			"circle"],
		"values": [],
		"label": [
			"Potature",
			"Organica",
			"Carta",
			"Vetro",
			"Multi Materiale",
			"RAEE"],
		"xaxis": [
			"P",
			"O",
			"C",
			"V",
			"M",
			"R"],
		"units": "kg",
		"weights": "1000",
		"normalsizevalue": "200",
		"scale": "0.5",
		"rangescale": "0.8",
		"maxvalue": "100",
		"titlefield": "COMUNE",
		"valuedecimals": "0",
		"fadenegative": "0.5",
		"gridx": "6",
		"gridwidthpx": "150",
        "boxopacity":"0.8",
		"minaggregation": "auto",
		"dominantfilter": "mean",
		"dominantdfilter": "0",
		"title": "Variazioni dal 2012 al 2014",
		"snippet": "kg pro captite nella raccolta differenziata"
		}
	}