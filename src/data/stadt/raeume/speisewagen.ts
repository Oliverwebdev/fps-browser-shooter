import type { Hausplan } from './format';

export const speisewagen: Hausplan = {
  haus: "Speisewagen", ersetzt: ["Theke"],
  waende: [
    {e:0,achse:"x",c:78.5,von:116.5,bis:123.5,tueren:[{m:121.0,blatt:0}]},
  ],
  raeume: [
    {id:"speisewagen1",e:0,r:[73.5,116.5,78.5,123.5],name:{de:"Küche",en:"Galley"},
      geschichte:"Emil bat um die zweite Suppe im Glas. Die Köchin wickelte den Deckel ein, damit sich seine Schwester nicht verbrennt.",
      boden:["dielen",7885624],tapete:[12360050,12622965],sockel:["wood",6571062,0.98],decke:14076851,
      lampen:[[76.0,118.25,2.48,6,[1,0.72,0.44],0.54],[76.0,121.75,2.48,6,[1,0.72,0.44],0.54]],
      dinge: [
        ["suppentheke",76.94,119.5,0,180],["herd",74.05,116.97,0,180],["topf",74.05,116.97,0.88,189],["spuele",75.12,123.06,0,0],
        ["suppenpaar",77.56,119.5,1,180],["garderobe",74.333,123.5,1.67,0],["gemaelde:0",76.0,123.5,1.67,0],["uhr",73.5,117.667,2.18,90],
        ["lampe_wand",73.5,122.333,2.14,90],["fotos",76.0,116.5,1.67,180],["bild",78.42,118.0,1.64,270],["fussmatte",73.98,120,0.01,90],
        ["fussmatte",78,123.02,0.01,0],["lampe_haenge",76.0,118.25,2.69,0,6965296],["lampe_haenge",76.0,121.75,2.69,0,6965296],["rosette",74.25,119.25,3.46,0],
        ["laufspur",77.75,118.25,0.015,44],["zettel_boden",76.75,121.75,0.015,189],["handschuh",74.25,118.25,0.015,351],["knopf",76.25,117.25,0.015,66],
        ["laufspur",76.75,122.75,0.015,61],
      ]},
    {id:"speisewagen2",e:0,r:[78.5,116.5,84.5,123.5],name:{de:"Platz zwölf",en:"Seat twelve"},
      geschichte:"Der Fahrgast griff unter seinen Sitz. Der Stoffstreifen blieb in der Feder hängen, als die Glocke zur Abfahrt schlug.",
      boden:["parkett",7620402],tapete:[9845815,10108730],sockel:["wood",4794138,0.98],decke:14076851,
      lampen:[[80.0,118.25,2.48,6,[1,0.72,0.44],0.54],[80.0,121.75,2.48,6,[1,0.72,0.44],0.54],[83.0,118.25,2.48,6,[1,0.72,0.44],0.54],[83.0,121.75,2.48,6,[1,0.72,0.44],0.54]],
      dinge: [
        ["sitzbank",82.78,121,0,270],["gedeck_tisch",81.35,119.7,0,90],["sitzbank",82.59,116.87,0,180],["hut",82.59,116.87,0.5,180],
        ["gemaelde:0",79.5,123.5,1.67,0],["lampe_wand",81.5,123.5,2.14,0],["bild_schief",83.5,123.5,1.67,0],["uhr",81.5,116.5,2.18,180],
        ["fotos",83.5,116.5,1.67,180],["garderobe",84.5,122.333,1.67,270],["bild",78.58,118.0,1.64,90],["fussmatte",79,116.98,0.01,180],
        ["lampe_haenge",80.0,118.25,2.69,0,6965296],["lampe_haenge",80.0,121.75,2.69,0,6965296],["lampe_haenge",83.0,118.25,2.69,0,6965296],["lampe_haenge",83.0,121.75,2.69,0,6965296],
        ["rosette",79.25,121.25,3.46,0],["laufspur",82.25,119.25,0.015,294],["zettel_boden",79.25,119.25,0.015,152],["handschuh",82.75,119.75,0.015,222],
      ]},
  ],
};
