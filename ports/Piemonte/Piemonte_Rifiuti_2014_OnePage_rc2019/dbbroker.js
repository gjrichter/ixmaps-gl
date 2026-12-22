/**********************************************************************
 preprocess.js

$Comment: provides JavaScript to preprocess data for 'Rome incidents'
$Source : preprocess.js,v $

$InitialAuthor: guenter richter $
$InitialDate: $
$Author: guenter richter $
$Id: preprocess.js 8 2014-04-06 00:00:00Z Guenter Richter $

Copyright (c) Guenter Richter
$Log: preprocess.js,v $
**********************************************************************/

/** 
 * @fileoverview This file provides preprocessing functions for datasets of 'Rome incidents'
 * @author Guenter Richter guenter.richter@medienobjekte.de
 * @version 1.0 
 */

/**
 * define namespace ixmaps
 */

window.ixmaps = window.ixmaps || {};
(function() {

	var data1,data2,data3,data4;

	ixmaps.rifiuti_storico = function(){

		var broker = new Data.Broker()
			.addSource("https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2011_deliberati_refine.csv","csv")
			.addSource("https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2012_deliberati_refine.csv","csv")
			.addSource("https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2013_deliberati_refine.csv","csv")
			.addSource("https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv","csv")
			.realize(function (data) {

			var data1 = data[0];
			var data2 = data[1];
			var data3 = data[2];
			var data4 = data[3];

			var merger = new Data.Merger()
				.addSource(data1,{lookup:"ISTAT",columns:["% di RD [RD/RT]","RD Raccolte differenziate (t/a)"],label:["% RD 2011","RD 2011"]})
				.addSource(data2,{lookup:"ISTAT",columns:["% di RD [RD/RT]","RD Raccolte differenziate (t/a)"],label:["% RD 2012","RD 2012"]})
				.addSource(data3,{lookup:"ISTAT",columns:["% di RD [RD/RT]","RD Raccolte differenziate (t/a)"],label:["% RD 2013","RD 2013"]})
				.addSource(data4,{lookup:"ISTAT",columns:["% di RD [RD/RT]","RD Raccolte differenziate (t/a)"],label:["% RD 2014","RD 2014"]})

				.setOutputColumns(["ISTAT","Provincia","COMUNE","Consorzio","PR Residenti","% RD 2011","% RD 2012","% RD 2013","% RD 2014","RD 2011","RD 2012","RD 2013","RD 2014"])

				.realize(function (dbTable) {
					ixmaps.setExternalData(dbTable, {
						type: "dbtable",
						name: "rifiuti_storico"
				});
			});
		});
	};

	ixmaps.rifiuti_storico_carta_vetro_multi_materiale = function(){

		var broker = new Data.Broker();
		broker.addSource("https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2011_deliberati_refine.csv","csv");
		broker.addSource("https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2012_deliberati_refine.csv","csv");
		broker.addSource("https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2013_deliberati_refine.csv","csv");
		broker.addSource("https://s3.eu-west-1.amazonaws.com/data.ixmaps.com/Piemonte/dati_produzione_rifiuti_2014_deliberati_refine.csv","csv");
		broker.setCallback(__theme_cvm);
		broker.realize();
		return;
	};		
	function __theme_cvm(data) {

		var data1 = data[0];
		var data2 = data[1];
		var data3 = data[2];
		var data4 = data[3];

		var merger = new Data.Merger();
		merger.addSource(data1,{lookup:"ISTAT",columns:["Frazione organica (t/a)",
														"Sfalci e potature (t/a)",
														"Carta e cartone (t/a)",
														"Vetro (t/a)",
														"Multi materiale (t/a)",
														"Metalli e contenitori metallici (t/a)",
														"Plastica (t/a)",
														"Legno (t/a)",
														"Tessili (t/a)",
														"Ingombranti e Raee avviati a recupero (t/a)"],
												label:[ "Organica 2011",
														"Potature 2011",
														"Carta 2011",
														"Vetro 2011",
														"Multi materiale 2011",
														"Metalli 2011",
														"Plastica 2011",
														"Legno 2011",
														"Tessili 2011",
														"Raee 2011"]
												});
		merger.addSource(data2,{lookup:"ISTAT",columns:["Frazione organica (t/a)",
														"Sfalci e potature (t/a)",
														"Carta e cartone (t/a)",
														"Vetro (t/a)",
														"Multi materiale (t/a)",
														"Metalli e contenitori metallici (t/a)",
														"Plastica (t/a)",
														"Legno (t/a)",
														"Tessili (t/a)",
														"Ingombranti e Raee avviati a recupero (t/a)"],
												label:[ "Organica 2012",
														"Potature 2012",
														"Carta 2012",
														"Vetro 2012",
														"Multi materiale 2012",
														"Metalli 2012",
														"Plastica 2012",
														"Legno 2012",
														"Tessili 2012",
														"Raee 2012"]
												});
		merger.addSource(data3,{lookup:"ISTAT",columns:["Frazione organica (t/a)",
														"Sfalci e potature (t/a)",
														"Carta e cartone (t/a)",
														"Vetro (t/a)",
														"Multi materiale (t/a)",
														"Metalli e contenitori metallici (t/a)",
														"Plastica (t/a)",
														"Legno (t/a)",
														"Tessili (t/a)",
														"Ingombranti e Raee avviati a recupero (t/a)"],
												label:[ "Organica 2013",
														"Potature 2013",
														"Carta 2013",
														"Vetro 2013",
														"Multi materiale 2013",
														"Metalli 2013",
														"Plastica 2013",
														"Legno 2013",
														"Tessili 2013",
														"Raee 2013"]
												});
		merger.addSource(data4,{lookup:"ISTAT",columns:["Frazione organica (t/a)",
														"Sfalci e potature (t/a)",
														"Carta e cartone (t/a)",
														"Vetro (t/a)",
														"Multi materiale (t/a)",
														"Metalli e contenitori metallici (t/a)",
														"Plastica (t/a)",
														"Legno (t/a)",
														"Tessili (t/a)",
														"Ingombranti e Raee avviati a recupero (t/a)"],
												label:[ "Organica 2014",
														"Potature 2014",
														"Carta 2014",
														"Vetro 2014",
														"Multi materiale 2014",
														"Metalli 2014",
														"Plastica 2014",
														"Legno 2014",
														"Tessili 2014",
														"Raee 2014"]
												});
		merger.setOutputColumns(["ISTAT","Provincia","COMUNE","Consorzio","PR Residenti",
								 "Organica 2011","Organica 2012","Organica 2013","Organica 2014",
								 "Potature 2011","Potature 2012","Potature 2013","Potature 2014",
								 "Metalli 2011","Metalli 2012","Metalli 2013","Metalli 2014",
								 "Plastica 2011","Plastica 2012","Plastica 2013","Plastica 2014",
								 "Legno 2011","Legno 2012","Legno 2013","Legno 2014",
								 "Tessili 2011","Tessili 2012","Tessili 2013","Tessili 2014",
								 "Raee 2011","Raee 2012","Raee 2013","Raee 2014",
								 "Carta 2011","Carta 2012","Carta 2013","Carta 2014",
								 "Vetro 2011","Vetro 2012","Vetro 2013","Vetro 2014",
								 "Multi materiale 2011","Multi materiale 2012","Multi materiale 2013","Multi materiale 2014"
			]);

		merger.realize(function (dbTable) {
			ixmaps.setExternalData(dbTable, {
				type: "dbtable",
				name: "rifiuti_storico_carta_vetro_multi_materiale"
			});
		});

	};


})();

/**
 * end of namespace
 */

// -----------------------------
// EOF
// -----------------------------
