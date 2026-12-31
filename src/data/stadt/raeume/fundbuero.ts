import type { Hausplan } from './format';

export const fundbuero: Hausplan = {
  haus: "Fundbüro", ersetzt: ["Fächer"],
  waende: [
    {e:0,achse:"x",c:51.5,von:90.5,bis:97.5,tueren:[{m:93.0,blatt:0},{m:96.0,blatt:0}]},
  ],
  raeume: [
    {id:"fundbuero1",e:0,r:[44.5,90.5,51.5,97.5],name:{de:"Suchkartei",en:"Lost property"},
      geschichte:"Die Angestellte suchte das Abholdatum in der Kartei. Unter Lenes Namen steckte eine Karte mit einem Abdruck statt eines Ziels.",
      boden:["linol",7825223],tapete:[12627331,12890246],sockel:["wood",5454890,0.98],decke:14076851,
      lampen:[[46.25,92.25,2.48,7,[1,0.9,0.71],0.54],[46.25,95.75,2.48,7,[1,0.9,0.71],0.54],[49.75,92.25,2.48,7,[1,0.9,0.71],0.54],[49.75,95.75,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["fundregal",48.42,94,0,270],["regal",44.82,95.28,0,90],["schrank_offen",49.81,90.95,0,180],["sitzbank",45.89,97.13,0,0],
        ["hut",45.89,97.13,0.5,0],["schirm_liegt",50.25,92.4,0,58],["heizung",50.333,97.5,0.42,0],["fotos",44.5,91.667,1.67,90],
        ["lampe_wand",44.5,96.333,2.14,90],["uhr",48.0,90.5,2.18,180],["postkarten",50.333,90.5,1.67,180],["fussmatte",48,97.02,0.01,0],
        ["lampe_wand",46.03,90.5,2.77,180,null,0.76],["lampe_haenge",46.25,92.25,2.69,0,3625804],["lampe_haenge",46.25,95.75,2.69,0,3625804],["lampe_haenge",49.75,92.25,2.69,0,3625804],
        ["lampe_haenge",49.75,95.75,2.69,0,3625804],["rosette",46.75,94.25,3.46,0],["deckennaht",50.75,95.25,3.46,0],["deckennaht",45.25,91.75,3.46,0],
        ["revisionsdeckel",49.25,95.25,0.015,270],["zeitung",49.25,92.75,0.015,197],
      ]},
    {id:"fundbuero2",e:0,r:[51.5,90.5,56.5,97.5],name:{de:"Rückgabe",en:"Claims"},
      geschichte:"Eine Abholerin hat die Unterschrift aus der Vermisstenanzeige Buchstabe für Buchstabe nachgeschrieben.",
      boden:["dielen",7885624],tapete:[12360050,12622965],sockel:["wood",6571062,0.98],decke:14076851,
      lampen:[[54.0,92.25,2.48,6,[1,0.72,0.44],0.54],[54.0,95.75,2.48,6,[1,0.72,0.44],0.54]],
      dinge: [
        ["schreibtisch",54.24,91.01,0,180],["telefon",54.67,91.01,0.775,180],["loeschwiege",54.24,91.01,0.775,189],["akten",53.81,91.01,0.775,189],
        ["gepaeckwagen",54.09,97.05,0,0],["kommode",56.09,95.74,0,270],["handschuh",56.09,95.74,0.87,279],["uhr",52.333,97.5,2.18,0],
        ["gemaelde:2",55.667,97.5,1.67,0],["garderobe",55.667,90.5,1.67,180],["bild_schief",56.5,91.667,1.67,270],["lampe_wand",56.5,96.333,2.14,270],
        ["fussmatte",52,90.98,0.01,180],["fussmatte",56.02,94,0.01,270],["lampe_haenge",54.0,92.25,2.69,0,6965296],["lampe_haenge",54.0,95.75,2.69,0,6965296],
        ["knopf",52.25,94.25,0.015,109],["deckennaht",52.25,93.25,3.46,0],["deckennaht",52.25,95.25,3.46,0],["handschuh",53.25,91.75,0.015,170],
        ["deckennaht",52.25,96.25,3.46,0],["laufspur",54.25,93.25,0.015,103],
      ]},
  ],
};
