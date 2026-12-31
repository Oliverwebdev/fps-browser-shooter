import type { Hausplan } from './format';

export const atemkur: Hausplan = {
  haus: "Atemkur", ersetzt: [],
  waende: [
    {e:0,achse:"x",c:96,von:61.5,bis:64,tueren:[{m:62.5,blatt:0}]},
    {e:0,achse:"x",c:96,von:64,bis:65.28,tueren:[]},
    {e:0,achse:"x",c:100,von:64,bis:68.5,tueren:[{m:66,blatt:-1}]},
    {e:0,achse:"n",c:64,von:96,bis:100,tueren:[{m:98,blatt:1}]},
  ],
  raeume: [
    {id:"atemkur1",e:0,r:[92.5,61.5,96,64],name:{de:"Ausgabe links",en:"Intake"},
      geschichte:"Auf der linken Seite gab man die Maske ab. Die Schwester wusch nur den Gummirand.",
      boden:["pflaster",5666424],tapete:[13292476,13555391],sockel:["glasur",3564128,0.98],decke:14076851,
      lampen:[[94.25,62.75,2.48,7,[0.72,0.89,1],0.54]],
      dinge: [
        ["spuele",94.12,63.56,0,0],["lampe_wand",92.5,62.125,2.14,90],["uhr",92.5,63.375,2.18,90],["spiegel",95.125,61.5,1.67,180],
        ["lampe_wand",95.92,63.583,2.2,270],["lampe_haenge",94.25,62.75,2.69,0,3625804],
      ]},
    {id:"atemkur2",e:0,r:[96,61.5,100,64],name:{de:"Messplatz",en:"Recorder"},
      geschichte:"Beide Federn benutzten dasselbe Blatt. Am Morgen endeten die Kurven in einer einzigen Linie.",
      boden:["linol",7825223],tapete:[12627331,12890246],sockel:["wood",5454890,0.98],decke:14076851,
      lampen:[[98,62.75,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["schreibwalze",99.62,63.01,0,270],["lampe_wand",96.5,63.92,2.2,0],["lampe_wand",96.5,61.5,2.2,180],["lampe_haenge",98,62.75,2.69,0,3625804],
        ["rosette",98.25,63.25,3.46,0],
      ]},
    {id:"atemkur3",e:0,r:[100,61.5,103.5,64],name:{de:"Sprechstelle",en:"Intercom"},
      geschichte:"Die Aufnahme lief nach der Verabschiedung weiter. Ein zweiter Atemzug ist der Schwester zu dicht am Mikrofon.",
      boden:["linol",5399141],tapete:[10005153,10268068],sockel:["lack",3361618,0.98],decke:14076851,
      lampen:[[101.75,62.75,2.48,7,[0.72,0.89,1],0.54]],
      dinge: [
        ["kommode",103.09,63.14,0,270],["radio",103.09,63.14,0.87,279],["fotos",102.625,61.5,1.67,180],["spiegel",103.5,62.125,1.67,270],
        ["lampe_haenge",101.75,62.75,2.69,0,3625804],["rosette",100.75,62.25,3.46,0],["deckennaht",100.75,63.25,3.46,0],
      ]},
    {id:"atemkur4",e:0,r:[92.5,64,96,68.5],name:{de:"Behandlung I",en:"Ward I"},
      geschichte:"Auf der Liege drückt sich das Gewicht eines Kopfes noch im Kissen ab. Der Schlauch reicht bis zum Nachbarplatz.",
      boden:["pflaster",5666424],tapete:[13292476,13555391],sockel:["glasur",3564128,0.98],decke:14076851,
      lampen:[[94.25,66.25,2.48,7,[0.72,0.89,1],0.54]],
      dinge: [
        ["atemgeraet",95.63,67.64,0,270],["heizung",93.375,68.5,0.42,0],["fotos",95.125,68.5,1.67,0],["lampe_wand",95.92,64.45,2.2,270],
        ["fussmatte",92.98,65,0.01,90],["lampe_wand",92.5,67.25,2.77,90,null,0.76],["lampe_haenge",94.25,66.25,2.69,0,3625804],["rosette",93.75,64.75,3.46,0],
        ["laufspur",94.25,65.25,0.015,0],["deckennaht",93.75,67.75,3.46,0],
      ]},
    {id:"atemkur5",e:0,r:[96,64,100,68.5],name:{de:"Sauerstoff",en:"Oxygen"},
      geschichte:"Alle Flaschen tragen das Zeichen für leer. Eine ist mit einem Bindfaden am Zeiger gesichert.",
      boden:["concrete",6643536],tapete:[9801592,10064507],sockel:["lack",3754820,0.98],decke:14076851,
      lampen:[[98,66.25,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["messfeld",98.77,68.08,0,0],["revisionsdeckel",96.46,67.375,0.009,90],["handabdruecke",99.92,67.375,1.67,270],["lampe_wand",96.08,64.45,2.2,90],
        ["lampe_wand",99.5,64.08,2.2,180],["fussmatte",97,68.02,0.01,0],["lampe_haenge",98,66.25,2.69,0,3625804],["rosette",97.75,64.75,3.46,0],
        ["deckennaht",96.75,66.25,3.46,0],["deckennaht",99.25,66.25,3.46,0],
      ]},
    {id:"atemkur6",e:0,r:[100,64,103.5,68.5],name:{de:"Behandlung II",en:"Ward II"},
      geschichte:"Die Frau nahm den Mantel mit auf die Liege. Ein Handschuh blieb in der Maske hängen.",
      boden:["pflaster",5666424],tapete:[13292476,13555391],sockel:["glasur",3564128,0.98],decke:14076851,
      lampen:[[101.75,66.25,2.48,7,[0.72,0.89,1],0.54]],
      dinge: [
        ["liege",101.46,67.39,0,0],["atemgeraet",103.13,67.64,0,270],["spiegel",100.875,68.5,1.67,0],["fotos",102.625,68.5,1.57,0],
        ["fotos",100.08,67.375,1.67,90],["lampe_wand",100.08,64.45,2.2,90],["fussmatte",103.02,65,0.01,270],["lampe_haenge",101.75,66.25,2.69,0,3625804],
        ["laken_haufen",101.25,64.75,0.015,39,null,0.56],["laufspur",101.75,65.25,0.015,0],
      ]},
  ],
};
