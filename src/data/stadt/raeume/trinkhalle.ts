import type { Hausplan } from './format';

export const trinkhalle: Hausplan = {
  haus: "Trinkhalle", ersetzt: ["Quelle"],
  waende: [
    {e:0,achse:"n",c:18.5,von:94.5,bis:103.5,tueren:[{m:96.5,blatt:0},{m:102.0,blatt:0}]},
    {e:0,achse:"n",c:23.5,von:94.5,bis:103.5,tueren:[{m:96.5,blatt:0},{m:102.0,blatt:0}]},
  ],
  raeume: [
    {id:"trinkhalle1",e:0,r:[94.5,15.5,103.5,18.5],name:{de:"Becherausgabe",en:"Cup issue"},
      geschichte:"Die Schwestern knoteten die Bänder der Becher nach Salzmenge. Emil bekam als einziger zwei Knoten.",
      boden:["pflaster",5666424],tapete:[13292476,13555391],sockel:["glasur",3564128,0.98],decke:14076851,
      lampen:[[96.75,17.0,2.48,7,[0.72,0.89,1],0.54],[101.25,17.0,2.48,7,[0.72,0.89,1],0.54]],
      dinge: [
        ["kommode",98.39,18.09,0,0],["tasse",98.175,18.09,0.87,0],["tasse",98.605,18.09,0.87,0],["regal",101.08,15.82,0,180],
        ["fotos",100.125,18.42,1.67,0],["spiegel",94.5,16.25,1.67,90],["heizung",94.5,17.75,0.42,90],["handtuch",95.625,15.5,1.32,180],
        ["uhr",100.125,15.5,2.18,180],["lampe_wand",102.375,15.5,2.14,180],["fotos",103.5,16.25,1.67,270],["fussmatte",98,15.98,0.01,180],
        ["lampe_haenge",96.75,17.0,2.69,0,3625804],["lampe_haenge",101.25,17.0,2.69,0,3625804],["rosette",101.25,17.75,3.46,0],["waesche",95.25,16.25,0.015,121],
        ["laufspur",96.75,16.25,0.015,253],["revisionsdeckel",102.25,16.75,0.015,0],
      ]},
    {id:"trinkhalle2",e:0,r:[94.5,18.5,103.5,23.5],name:{de:"Brunnenstube",en:"Spring room"},
      geschichte:"Die Becher wurden an den Brunnen gebunden. Unter den Hähnen färbt sich das Becken am Rand violett.",
      boden:["pflaster",5666424],tapete:[13292476,13555391],sockel:["glasur",3564128,0.98],decke:14076851,
      lampen:[[96.75,21.0,2.48,7,[0.72,0.89,1],0.54],[101.25,21.0,2.48,7,[0.72,0.89,1],0.54]],
      dinge: [
        ["heilbrunnen",98,21,0,180],["uhr",97.875,23.42,2.18,0],["heizung",100.125,23.42,0.42,0],["handtuch",94.5,19.333,1.32,90],
        ["fotos",94.5,22.667,1.67,90],["lampe_wand",97.875,18.58,2.14,180],["spiegel",100.125,18.58,1.67,180],["fussmatte",94.98,21,0.01,90],
        ["lampe_wand",103.5,21.5,2.77,270,null,0.76],["lampe_haenge",96.75,21.0,2.69,0,3625804],["lampe_haenge",101.25,21.0,2.69,0,3625804],["revisionsdeckel",101.75,20.25,0.015,180],
        ["deckennaht",96.75,19.25,3.46,0],["deckennaht",96.75,22.75,3.46,0],["rosette",101.25,22.75,3.46,0],["deckennaht",101.25,19.25,3.46,0],
        ["deckennaht",95.75,19.25,3.46,0],["rosette",95.75,22.75,3.46,0],["waesche",100.25,21.75,0.015,234],["deckennaht",102.75,20.75,3.46,0],
        ["revisionsdeckel",101.75,21.75,0.015,90],
      ]},
    {id:"trinkhalle3",e:0,r:[94.5,23.5,103.5,27.5],name:{de:"Kurarzt",en:"Spa doctor"},
      geschichte:"Aus einem Glas am Tag machte der Arzt mit dem Bleistift ein Glas pro Schicht. Der letzte Krug ist unberührt.",
      boden:["dielen",7885624],tapete:[12360050,12622965],sockel:["wood",6571062,0.98],decke:14076851,
      lampen:[[96.75,25.5,2.48,6,[1,0.72,0.44],0.54],[101.25,25.5,2.48,6,[1,0.72,0.44],0.54]],
      dinge: [
        ["schreibtisch",95.89,26.99,0,0],["akten",95.46,26.99,0.775,-6],["flasche",95.89,26.99,0.775,-6],["tasse",96.32,26.99,0.775,0],
        ["schrank",100.26,23.95,0,180],["gemaelde:2",102.375,27.5,1.67,0],["bild_schief",94.5,26.5,1.67,90],["lampe_wand",97.875,23.58,2.14,180],
        ["gemaelde:0",103.5,26.5,1.67,270],["bild",95.0,23.58,1.64,180],["fussmatte",99,27.02,0.01,0],["lampe_haenge",96.75,25.5,2.69,0,6965296],
        ["lampe_haenge",101.25,25.5,2.69,0,6965296],["rosette",101.25,24.25,3.46,0],["deckennaht",96.75,24.25,3.46,0],["laufspur",99.75,25.75,0.015,2],
        ["rosette",102.75,25.25,3.46,0],["deckennaht",95.25,24.25,3.46,0],["knopf",97.75,26.75,0.015,226],["laufspur",101.75,24.75,0.015,358],
      ]},
  ],
};
