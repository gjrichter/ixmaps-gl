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

		var broker = new DataBroker();
		broker.addSource("../../data/dati_produzione_rifiuti_2011_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2012_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2013_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2014_deliberati_refine.csv");
		broker.setCallback(__theme_1);
		broker.realize();
		return;
	};		



	function __theme_1(broker) {

		var data1 = broker.sourceQueryA[0].data;
		var data2 = broker.sourceQueryA[1].data;
		var data3 = broker.sourceQueryA[2].data;
		var data4 = broker.sourceQueryA[3].data;

		var merger = new DataMerger();
		merger.addSource(data1,{lookup:"ISTAT",columns:["% di RD [RD/RT]","RD Raccolte differenziate (t/a)"],label:["% RD 2011","RD 2011"]});
		merger.addSource(data2,{lookup:"ISTAT",columns:["% di RD [RD/RT]","RD Raccolte differenziate (t/a)"],label:["% RD 2012","RD 2012"]});
		merger.addSource(data3,{lookup:"ISTAT",columns:["% di RD [RD/RT]","RD Raccolte differenziate (t/a)"],label:["% RD 2013","RD 2013"]});
		merger.addSource(data4,{lookup:"ISTAT",columns:["% di RD [RD/RT]","RD Raccolte differenziate (t/a)"],label:["% RD 2014","RD 2014"]});
		merger.setOutputColumns(["Provincia","ISTAT","COMUNE","Consorzio","PR Residenti","% RD 2011","% RD 2012","% RD 2013","% RD 2014","RD 2011","RD 2012","RD 2013","RD 2014"]);
		var newData = merger.realize();

		ixmaps.showLoadingArrayStop();
		ixmaps.showLoading("data loaded ...");
		setTimeout("ixmaps.hideLoading()",1000);

		__doCreateThemeDataObjectExt(newData,null,{name:"rifiuti_storico"});

	}

	ixmaps.rifiuti_storico_carta = function(){

		var broker = new DataBroker();
		broker.addSource("../../data/dati_produzione_rifiuti_2011_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2012_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2013_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2014_deliberati_refine.csv");
		broker.setCallback(__theme_2);
		broker.realize();
		return;
	};		
	function __theme_2(broker) {

		var data1 = broker.sourceQueryA[0].data;
		var data2 = broker.sourceQueryA[1].data;
		var data3 = broker.sourceQueryA[2].data;
		var data4 = broker.sourceQueryA[3].data;

		var merger = new DataMerger();
		merger.addSource(data1,{lookup:"ISTAT",columns:["Carta e cartone (t/a)"],label:["Carta 2011"]});
		merger.addSource(data2,{lookup:"ISTAT",columns:["Carta e cartone (t/a)"],label:["Carta 2012"]});
		merger.addSource(data3,{lookup:"ISTAT",columns:["Carta e cartone (t/a)"],label:["Carta 2013"]});
		merger.addSource(data4,{lookup:"ISTAT",columns:["Carta e cartone (t/a)"],label:["Carta 2014"]});
		merger.setOutputColumns(["Provincia","ISTAT","COMUNE","Consorzio","PR Residenti","Carta 2011","Carta 2012","Carta 2013","Carta 2014"]);

		var newData = merger.realize();

		ixmaps.showLoadingArrayStop();
		ixmaps.showLoading("data loaded ...");
		setTimeout("ixmaps.hideLoading()",1000);

		__doCreateThemeDataObjectExt(newData,null,{name:"rifiuti_storico_carta"});

	};


	ixmaps.rifiuti_storico_Multi_materiale = function(){

		var broker = new DataBroker();
		broker.addSource("../../data/dati_produzione_rifiuti_2011_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2012_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2013_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2014_deliberati_refine.csv");
		broker.setCallback(__theme_3);
		broker.realize();
		return;
	};		
	function __theme_3(broker) {

		var data1 = broker.sourceQueryA[0].data;
		var data2 = broker.sourceQueryA[1].data;
		var data3 = broker.sourceQueryA[2].data;
		var data4 = broker.sourceQueryA[3].data;

		var merger = new DataMerger();
		merger.addSource(data1,{lookup:"ISTAT",columns:["Multi materiale (t/a)"],label:["Multi materiale 2011"]});
		merger.addSource(data2,{lookup:"ISTAT",columns:["Multi materiale (t/a)"],label:["Multi materiale 2012"]});
		merger.addSource(data3,{lookup:"ISTAT",columns:["Multi materiale (t/a)"],label:["Multi materiale 2013"]});
		merger.addSource(data4,{lookup:"ISTAT",columns:["Multi materiale (t/a)"],label:["Multi materiale 2014"]});
		merger.setOutputColumns(["Provincia","ISTAT","COMUNE","Consorzio","PR Residenti","Multi materiale 2011","Multi materiale 2012","Multi materiale 2013","Multi materiale 2014"]);

		var newData = merger.realize();

		ixmaps.showLoadingArrayStop();
		ixmaps.showLoading("data loaded ...");
		setTimeout("ixmaps.hideLoading()",1000);

		__doCreateThemeDataObjectExt(newData,null,{name:"rifiuti_storico_Multi_materiale"});

	};

	ixmaps.rifiuti_storico_vetro = function(){

		var broker = new DataBroker();
		broker.addSource("../../data/dati_produzione_rifiuti_2011_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2012_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2013_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2014_deliberati_refine.csv");
		broker.setCallback(__theme_vetro);
		broker.realize();
		return;
	};		
	function __theme_vetro(broker) {

		var data1 = broker.sourceQueryA[0].data;
		var data2 = broker.sourceQueryA[1].data;
		var data3 = broker.sourceQueryA[2].data;
		var data4 = broker.sourceQueryA[3].data;

		var merger = new DataMerger();
		merger.addSource(data1,{lookup:"ISTAT",columns:["Vetro (t/a)"],label:["Vetro 2011"]});
		merger.addSource(data2,{lookup:"ISTAT",columns:["Vetro (t/a)"],label:["Vetro 2012"]});
		merger.addSource(data3,{lookup:"ISTAT",columns:["Vetro (t/a)"],label:["Vetro 2013"]});
		merger.addSource(data4,{lookup:"ISTAT",columns:["Vetro (t/a)"],label:["Vetro 2014"]});
		merger.setOutputColumns(["Provincia","ISTAT","COMUNE","Consorzio","PR Residenti","Vetro 2011","Vetro 2012","Vetro 2013","Vetro 2014"]);

		var newData = merger.realize();

		ixmaps.showLoadingArrayStop();
		ixmaps.showLoading("data loaded ...");
		setTimeout("ixmaps.hideLoading()",1000);

		__doCreateThemeDataObjectExt(newData,null,{name:"rifiuti_storico_vetro"});

	};

	ixmaps.rifiuti_storico_carta_vetro_multi_materiale = function(){

		var broker = new DataBroker();
		broker.addSource("../../data/dati_produzione_rifiuti_2011_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2012_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2013_deliberati_refine.csv");
		broker.addSource("../../data/dati_produzione_rifiuti_2014_deliberati_refine.csv");
		broker.setCallback(__theme_cvm);
		broker.realize();
		return;
	};		
	function __theme_cvm(broker) {

		var data1 = broker.sourceQueryA[0].data;
		var data2 = broker.sourceQueryA[1].data;
		var data3 = broker.sourceQueryA[2].data;
		var data4 = broker.sourceQueryA[3].data;

		var merger = new DataMerger();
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
		merger.setOutputColumns(["Provincia","ISTAT","COMUNE","Consorzio","PR Residenti",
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

		var newData = merger.realize();

		ixmaps.showLoadingArrayStop();
		ixmaps.showLoading("data loaded ...");
		setTimeout("ixmaps.hideLoading()",1000);

		__doCreateThemeDataObjectExt(newData,null,{name:"rifiuti_storico_carta_vetro_multi_materiale"});

	};

	// =====================================================================
	// data broker
	// =====================================================================

	/**
	 * This is the dataBroker class.  
	 * It realizes an object to load one or more data sources 
	 * @constructor
	 * @throws 
	 * @return A new dataBroker object
	 */
	function DataBroker(definition) {
		this.sourceQueryA = [];
		if ( definition ){
			this.parseDefinition(definition);
		}
	}
	DataBroker.prototype.addSource = function(szUrl,szType){
		_LOG("DataBroker: addSource:"+szUrl);
		this.sourceQueryA.push({
			url:szUrl,
			type:szType,
			data:null,
			result:null,
			next:this
			});
	};
	DataBroker.prototype.setCallback = function(callback){
		this.callback = callback;
	};
	DataBroker.prototype.parseDefinition = function(definition){
		this.callback = definition.callback || null;
	};
	DataBroker.prototype.realize = function(){
		for ( i in this.sourceQueryA ){
			if ( this.sourceQueryA[i].url && !this.sourceQueryA[i].result ){
				this.getData(this.sourceQueryA[i]);
				return;
			}
		}
		this.callback(this);
	};
	DataBroker.prototype.getData = function(query){
		__doCSVImport(query.url,{
			callback:function(data){
				query.data = data;
				query.result = "success";
				query.next.realize();
				}
			});
	};

	// =====================================================================
	// end of data broker
	// =====================================================================

	// =====================================================================
	// data merger
	// =====================================================================

	/**
	 * This is the DataMerger class.  
	 * It realizes an object to load one or more data sources 
	 * @constructor
	 * @throws 
	 * @return A new DataMerger object
	 */
	function DataMerger(definition) {
		this.sourceA = [];
		if ( definition ){
			this.parseDefinition(definition);
		}
	}
	DataMerger.prototype.addSource = function(source,option){
		this.sourceA.push({data:source,opt:option});	
	};
	DataMerger.prototype.setOutputColumns = function(columnsA){
		this.outColumnsA = columnsA;
	};
	DataMerger.prototype.realize = function(){

		var newData = [];

		// make 1. data row with column names 
		newData.push(this.outColumnsA);

		// make index array for output columnn names
		var outColumnIndex = [];
		for ( c in this.outColumnsA ){
			outColumnIndex[this.outColumnsA[c]] = c;
		}

		// array to store row indexes of output data
		// me merge all rows of the input data with the same lookup value into one output row
		// with the first occurance of the lookup value, the output row will be created
		// and its array index here
		var lookupA = [];

		// loop over the data sources
		// --------------------------
		for ( i in this.sourceA ){

			// get the columns of one data source table
			var columns = this.sourceA[i].data[0];
			// create an index of these columns
			var columnIndex = [];
			for ( c in columns ){
				columnIndex[columns[c]] = c;
			}
			// add the columns which will change name by the merge (e.g. price -> price_2015)
			for ( c in this.sourceA[i].opt.label ){
				columnIndex[this.sourceA[i].opt.label[c]] = columnIndex[this.sourceA[i].opt.columns[c]];
			}
			// get the lookup column index (leads the merge)
			var lookupColumnIndex = columnIndex[this.sourceA[i].opt.lookup];

			// loop over the inout data rows and create or enhance output data rows
			// --------------------------------------------------------------------
			for ( ii=1; ii < this.sourceA[i].data.length; ii++ ){

				var data = [];

				// check, if a row with the lookup value exists
				//
				// if true, enhance this output data row by the individual values of this input data
				// ---------------------------------------------------------------------------------
				if ( lookupA[this.sourceA[i].data[ii][lookupColumnIndex]] ){
					for ( c in this.sourceA[i].opt.label ){
						newData[lookupA[this.sourceA[i].data[ii][lookupColumnIndex]]][outColumnIndex[this.sourceA[i].opt.label[c]]] = this.sourceA[i].data[ii][columnIndex[this.sourceA[i].opt.label[c]]]
					}

				// if false, create a new output row and store the row index in the lookup array
				// ---------------------------------------------------------------------------------
				}else{
					lookupA[this.sourceA[i].data[ii][lookupColumnIndex]] = newData.length;
					for ( iii in this.outColumnsA ){
						data.push(this.sourceA[i].data[ii][columnIndex[this.outColumnsA[iii]]]);
					}
					newData.push(data);
				}
			} // one data source done
		} // all data sources done

		return newData;
	};

	// =====================================================================
	// end of data merger
	// =====================================================================

	/**
	 * doCSVImport 
	 * reads CSV files from URL
	 * parses the data into the map data source
	 * @param file filename
	 * @param i filenumber
	 * @type void
	 */
	function __doCSVImport(szUrl,opt) {

		_LOG("DataBroker: doCSVImport: "+szUrl);

		$.ajax({
			type: "GET",
			url: szUrl,
			dataType: "text",
			success: function(data) {
			  __processCSVData(data,opt);
			},
			error: function() {
				alert("could not load: "+szUrl);
			}
		 });
	}

	function __processCSVData(csv,opt) {

		_LOG("DataBroker: processCSVData:");

		// GR 02.11.2015 nuovo csv parser Papa Parse by Matt Hold 
		//var delimiter = opt.opt.delimiter || "";
		var newData = Papa.parse(csv).data;

		// if csv ends with /n, last element is " ", so we must pop it 
		//
		if ( newData[newData.length-1].length != newData[0].length ){
			newData.pop();
		}

		// if only the first line ends with delimiter, we get one more (empty!) column
		// the parser gives the first row with different length; 
		// we must correct this here, because iXMaps checks every row's length with the first ones length later 
		// 
		if ( (newData[0].length - newData[1].length) == 1 ) {
			if ( newData[0][newData[0].length-1] == " " ){
				newData[0].pop();
			}
		}
		// user defined callback
		if ( opt.callback ){
			opt.callback(newData,opt);
			return;
		}
	}

	function __doCreateThemeDataObjectExt(dataA,szType,opt){

		var zValues = 0;
		var nValues = 0;

		// cteate data object
		// ------------------
		var themeDataObj = new Object();

		// first row of data => object.fields
		// ------------
		themeDataObj.fields = new Array ();
		for ( var a in dataA[0] ){
			themeDataObj.fields.push({id:(dataA[0][a]||" "),typ:0,width:60,decimals:0});
		}

		// following rows => object.records
		// records array
		// --------------
		themeDataObj.records = new Array ();

		// get all values we want 
		// loop over countries
		for ( i=1; i<dataA.length; i++ ){
			// add one record
			var valuesA = new Array ();
			for ( var a in dataA[i] ){
				valuesA.push((dataA[i][a]||" "));
			}
			themeDataObj.records.push(valuesA);
		}

		// finish the data object by creating object.table
		// -----------------------------------------------
		themeDataObj.table = {records:dataA.length-1 , fields:dataA[0].length };

		// deploy the object into the map
		// ------------------------------

		ixmaps.embeddedSVG.window.map.Api.setThemeExternalData(null,themeDataObj,opt.name);
	}





})();

/**
 * end of namespace
 */

// -----------------------------
// EOF
// -----------------------------
