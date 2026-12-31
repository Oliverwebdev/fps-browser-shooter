import type { Hausplan } from './format';

export const fischauktion: Hausplan = {
  haus: "Fischauktion", ersetzt: ["Kühltisch"],
  waende: [
    {e:0,achse:"x",c:52.5,von:63.5,bis:68.5,tueren:[{m:66.0,blatt:0}]},
  ],
  raeume: [
    {id:"fischauktion1",e:0,r:[44.5,63.5,48,68.5],name:{de:"Lotschreiber",en:"Lot clerk"},
      geschichte:"Die Nummer sprang ohne Gebot auf 114. Der Schreiber setzte einen Strich neben den Namen des Verkäufers.",
      boden:["linol",7825223],tapete:[12627331,12890246],sockel:["wood",5454890,0.98],decke:14076851,
      lampen:[[46.25,66.0,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["schreibtisch",47.49,65.34,0,270],["akten",47.49,65.555,0.775,270],["telefon",47.49,65.125,0.775,279],["uhr",44.5,67.667,2.18,90],
        ["gemaelde:3",45.375,63.5,1.67,180],["heizung",47.125,63.5,0.42,180],["lampe_wand",45.75,68.5,2.77,0,null,0.76],["lampe_haenge",46.25,66.0,2.69,0,3625804],
        ["zettel_boden",45.25,65.75,0.015,72],["deckennaht",45.75,67.75,3.46,0],["revisionsdeckel",45.25,64.25,0.015,0],["zeitung",46.25,66.75,0.015,127],
      ]},
    {id:"fischauktion2",e:0,r:[48,63.5,52.5,68.5],name:{de:"Rufstand",en:"Auction floor"},
      geschichte:"Zwischen den Fischen lag ein Fisch aus Blech. Das Wasser darunter hat das Salz vom Ring gelöst.",
      boden:["pflaster",5666424],tapete:[13292476,13555391],sockel:["glasur",3564128,0.98],decke:14076851,
      lampen:[[50.25,66.0,2.48,7,[0.72,0.89,1],0.54]],
      dinge: [
        ["eistisch",50,65.5,0,0],["uhr",49.125,63.5,2.18,180],["fotos",52.42,67.667,1.67,270],["fussmatte",52,63.98,0.01,180],
        ["lampe_wand",49.875,68.5,2.77,0,null,0.76],["lampe_wand",51.625,68.5,2.77,0,null,0.76],["lampe_haenge",50.25,66.0,2.69,0,3625804],["rosette",48.75,65.75,3.46,0],
        ["deckennaht",50.25,67.75,3.46,0],["deckennaht",50.75,64.75,3.46,0],["rosette",50.25,64.25,3.46,0],["waesche",48.75,66.75,0.015,209],
      ]},
    {id:"fischauktion3",e:0,r:[52.5,63.5,55.5,68.5],name:{de:"Kühlgang",en:"Cold store"},
      geschichte:"Der Träger stellte die leere Kiste quer ab. Innen steht die Wohnungsnummer der Braut.",
      boden:["linol",5399141],tapete:[10005153,10268068],sockel:["lack",3361618,0.98],decke:14076851,
      lampen:[[54.0,66.0,2.48,7,[0.72,0.89,1],0.54]],
      dinge: [
        ["kiste",52.86,67.64,0,90],["uhr",53.25,68.5,2.18,0],["fotos",54.75,68.5,1.67,0],["lampe_wand",54.0,63.5,2.2,180],
        ["fussmatte",55.02,65,0.01,270],["lampe_wand",55.5,67.25,2.77,270,null,0.76],["lampe_haenge",54.0,66.0,2.69,0,3625804],["revisionsdeckel",53.25,64.25,0.015,0],
        ["deckennaht",53.25,65.25,3.46,0],
      ]},
  ],
};
