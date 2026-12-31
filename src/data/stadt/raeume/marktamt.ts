import type { Hausplan } from './format';

export const marktamt: Hausplan = {
  haus: "Marktamt", ersetzt: ["Gussform"],
  waende: [
    {e:0,achse:"x",c:74.5,von:60.5,bis:68.5,tueren:[{m:63.0,blatt:0}]},
    {e:0,achse:"x",c:80,von:60.5,bis:68.5,tueren:[{m:63.0,blatt:0},{m:66.0,blatt:0}]},
  ],
  raeume: [
    {id:"marktamt1",e:0,r:[71.5,60.5,74.5,68.5],name:{de:"Wegeamt",en:"Routing office"},
      geschichte:"Der Zeichner führte eine einzige Linie zurück zum Postamt. Er versteckte den Stift hinter der Karte.",
      boden:["linol",7825223],tapete:[12627331,12890246],sockel:["wood",5454890,0.98],decke:14076851,
      lampen:[[73.0,62.5,2.48,7,[1,0.9,0.71],0.54],[73.0,66.5,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["regal",71.82,61.68,0,90],["postkarten",71.5,65.5,1.67,90],["heizung",74.42,61.5,0.42,270],["fotos",74.42,65.5,1.67,270],
        ["uhr",74.42,67.5,2.18,270],["fussmatte",71.98,64,0.01,90],["lampe_wand",73.0,68.5,2.77,0,null,0.76],["lampe_wand",71.5,67.22,2.77,90,null,0.76],
        ["lampe_wand",73.0,60.5,2.77,180,null,0.76],["lampe_haenge",73.0,62.5,2.69,0,3625804],["lampe_haenge",73.0,66.5,2.69,0,3625804],["rosette",72.75,63.75,3.46,0],
      ]},
    {id:"marktamt2",e:0,r:[74.5,60.5,80,68.5],name:{de:"Durchschrift",en:"Copy room"},
      geschichte:"Die Presse war so fest eingestellt, dass man den Befehl noch auf dem fünften Bogen lesen kann.",
      boden:["concrete",6643536],tapete:[9801592,10064507],sockel:["lack",3754820,0.98],decke:14076851,
      lampen:[[77.25,62.5,2.48,7,[1,0.9,0.71],0.54],[77.25,66.5,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["druckstein",77,65,0,270],["ventil",75.417,68.5,1.25,0],["uhr",77.25,68.5,2.18,0],["lampe_wand",74.58,61.5,2.14,90],
        ["kratzer",74.58,65.5,1.67,90],["handabdruecke",74.58,67.5,1.67,90],["feuerloescher",79.92,61.5,1.2,270],["lampe_wand",77.708,60.5,2.2,180],
        ["fussmatte",76,60.98,0.01,180],["lampe_haenge",77.25,62.5,2.69,0,3625804],["lampe_haenge",77.25,66.5,2.69,0,3625804],["laufspur",78.25,64.75,0.015,171],
        ["deckennaht",79.25,66.25,3.46,0],["deckennaht",75.25,63.25,3.46,0],["rosette",79.25,62.75,3.46,0],["laufspur",78.25,66.75,0.015,307],
        ["deckennaht",75.25,62.25,3.46,0],["handschuh",75.25,66.25,0.015,191],["revisionsdeckel",78.25,62.25,0.015,0],["laufspur",78.25,67.75,0.015,303],
      ]},
    {id:"marktamt3",e:0,r:[80,60.5,83.5,68.5],name:{de:"Nachrüstung",en:"Tool room"},
      geschichte:"Das Werkzeug lag in der Reihenfolge bereit, in der es der Meister blind ertasten konnte.",
      boden:["linol",5399141],tapete:[10005153,10268068],sockel:["lack",3361618,0.98],decke:14076851,
      lampen:[[81.75,62.5,2.48,7,[0.72,0.89,1],0.54],[81.75,66.5,2.48,7,[0.72,0.89,1],0.54]],
      dinge: [
        ["kiste",80.36,61.04,0,90],["tisch",82.165,67.965,0,0],["werkzeug",82.165,67.965,0.755,0],["messfeld",83.08,61.47,0,270],
        ["fotos",82.625,68.5,1.67,0],["uhr",80.875,60.5,2.18,180],["heizung",82.625,60.5,0.42,180],["lampe_wand",83.5,67.5,2.14,270],
        ["lampe_haenge",81.75,62.5,2.69,0,3625804],["lampe_haenge",81.75,66.5,2.69,0,3625804],["waesche",81.75,64.25,0.015,91],["laufspur",81.75,65.25,0.015,148],
        ["deckennaht",80.75,62.75,3.46,0],["rosette",80.75,66.25,3.46,0],["laufspur",82.75,62.75,0.015,293],
      ]},
  ],
};
