import type { Hausplan } from './format';

export const paketbahnhof: Hausplan = {
  haus: "Paketbahnhof", ersetzt: ["Pakete"],
  waende: [
    {e:0,achse:"x",c:75,von:93.72,bis:97.5,tueren:[{m:96,blatt:1}]},
    {e:0,achse:"x",c:81.5,von:90.5,bis:97.5,tueren:[{m:92,blatt:0},{m:95,blatt:1}]},
  ],
  raeume: [
    {id:"paketbahnhof1",e:0,r:[71.5,90.5,75,97.5],name:{de:"Eilannahme",en:"Express intake"},
      geschichte:"Der Bote stellte ein viel zu leichtes Paket auf die Waage. Durch das Packpapier sah er einen steifen weißen Kragen.",
      boden:["concrete",6643536],tapete:[9801592,10064507],sockel:["lack",3754820,0.98],decke:14076851,
      lampen:[[73.25,92.25,2.48,7,[1,0.9,0.71],0.54],[73.25,95.75,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["dezimalwaage",72.34,91.01,0,180],["kiste",72.49,97.14,0,0],["kratzer",74.125,97.5,1.67,0],["handabdruecke",71.5,91.667,1.67,90],
        ["feuerloescher",71.5,96.333,1.2,90],["ventil",74.125,90.5,1.25,180],["revisionsdeckel",74.54,91.667,0.009,270],["fussmatte",71.98,94,0.01,90],
        ["lampe_haenge",73.25,92.25,2.69,0,3625804],["lampe_haenge",73.25,95.75,2.69,0,3625804],["revisionsdeckel",74.25,94.25,0.015,0],["deckennaht",74.25,95.25,3.46,0],
      ]},
    {id:"paketbahnhof2",e:0,r:[75,90.5,81.5,97.5],name:{de:"Verschnürung",en:"Wrapping"},
      geschichte:"Jemand schnürte die Kragen zu Dutzenden. Auf dem letzten Paket fehlt die Adresse des Empfängers.",
      boden:["dielen",6374706],tapete:[10394729,10657644],sockel:["wood",3687221,0.98],decke:14076851,
      lampen:[[76.625,92.25,2.48,6,[1,0.72,0.44],0.54],[76.625,95.75,2.48,6,[1,0.72,0.44],0.54],[79.875,92.25,2.48,6,[1,0.72,0.44],0.54],[79.875,95.75,2.48,6,[1,0.72,0.44],0.54]],
      dinge: [
        ["pakettisch",78,94,0,180],["kiste",77.79,97.14,0,0],["regal",79.33,90.82,0,180],["handabdruecke",76.083,97.5,1.57,0],
        ["gemaelde:0",78.25,97.5,1.67,0],["revisionsdeckel",75.46,91.667,0.009,90],["garderobe",78.25,90.5,1.67,180],["fotos",80.417,90.5,1.67,180],
        ["gemaelde:2",81.42,96.333,1.67,270],["fussmatte",76,90.98,0.01,180],["fussmatte",80,97.02,0.01,0],["lampe_haenge",76.625,92.25,2.69,0,6965296],
        ["lampe_haenge",76.625,95.75,2.69,0,6965296],["lampe_haenge",79.875,92.25,2.69,0,6965296],["lampe_haenge",79.875,95.75,2.69,0,6965296],["rosette",76.75,94.75,3.46,0],
        ["zettel_boden",79.75,93.25,0.015,300],["deckennaht",75.75,95.25,3.46,0],["knopf",79.75,94.25,0.015,21],
      ]},
    {id:"paketbahnhof3",e:0,r:[81.5,90.5,85.5,97.5],name:{de:"Lastenaufzug",en:"Freight lift"},
      geschichte:"Die Pakete lagen schon auf dem Wagen. Jemand riss den Fahrschein der Länge nach durch, um ihn in den Schlitz zu drücken.",
      boden:["asphalt",4670524],tapete:[8747111,9010026],sockel:["ziegel",7419944,0.98],decke:14076851,
      lampen:[[83.5,92.25,2.48,7,[1,0.61,0.29],0.54],[83.5,95.75,2.48,7,[1,0.61,0.29],0.54]],
      dinge: [
        ["gepaeckwagen",81.95,96.69,0,90],["kiste",85.14,91.94,0,270],["paketschlitz",82.5,90.56,1.17,180],["ventil",82.5,97.5,1.25,0],
        ["feuerloescher",84.5,97.5,1.57,0],["lampe_wand",84.22,90.5,2.77,180,null,0.76],["lampe_wand",85.5,96.25,2.77,270,null,0.76],["lampe_haenge",83.5,92.25,2.69,0,3625804],
        ["lampe_haenge",83.5,95.75,2.69,0,3625804],["revisionsdeckel",83.25,93.75,0.015,180],["deckennaht",82.25,92.25,3.46,0],["deckennaht",83.75,91.25,3.46,0],
        ["handschuh",83.75,94.25,0.015,333],["revisionsdeckel",83.25,96.75,0.015,90],
      ]},
  ],
};
