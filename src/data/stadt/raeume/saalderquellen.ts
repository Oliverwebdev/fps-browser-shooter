import type { Hausplan } from './format';

export const saalderquellen: Hausplan = {
  haus: "Saal der Quellen", ersetzt: ["Gipsmodell"],
  waende: [
    {e:0,achse:"n",c:42.5,von:94.5,bis:103.5,tueren:[{m:96.5,blatt:0},{m:100.0,blatt:0}]},
    {e:0,achse:"n",c:47.5,von:94.5,bis:103.5,tueren:[{m:96.5,blatt:0},{m:101.0,blatt:0}]},
  ],
  raeume: [
    {id:"saalderquellen1",e:0,r:[94.5,39.5,103.5,42.5],name:{de:"Kursaal",en:"Spa foyer"},
      geschichte:"Das Plakat versprach Schlaf. Unter dem Rahmen stecken die Nadeln, mit denen jemand Augen in das Papier stach.",
      boden:["parkett",9858376],tapete:[11967137,12230052],sockel:["wood",6438720,0.98],decke:14076851,
      lampen:[[96.75,41.0,2.48,6,[1,0.72,0.44],0.54],[101.25,41.0,2.48,6,[1,0.72,0.44],0.54]],
      dinge: [
        ["sitzbank",94.87,40.89,0,90],["hut",94.87,40.89,0.5,99],["palme",103.13,40.85,0,270],["gemaelde:0",97.875,42.42,1.67,0],
        ["uhr",94.5,40.25,2.18,90],["lampe_wand",95.625,39.5,2.14,180],["fotos",102.375,39.5,1.67,180],["garderobe",103.5,40.25,1.67,270],
        ["gemaelde:2",103.5,41.75,1.67,270],["fussmatte",98,39.98,0.01,180],["lampe_wand",102.045,42.42,2.77,0,null,0.76],["lampe_wand",100.468,39.5,2.77,180,null,0.76],
        ["lampe_haenge",96.75,41.0,2.69,0,6965296],["lampe_haenge",101.25,41.0,2.69,0,6965296],["laufspur",98.75,41.75,0.015,76],["deckennaht",99.75,40.75,3.46,0],
      ]},
    {id:"saalderquellen2",e:0,r:[94.5,42.5,103.5,47.5],name:{de:"Modellsaal",en:"Model room"},
      geschichte:"Ein Ingenieur verfolgte den Dampf bis unter die Stadt. Der Messingstift rollte vom Sockel.",
      boden:["linol",7825223],tapete:[12627331,12890246],sockel:["wood",5454890,0.98],decke:14076851,
      lampen:[[96.75,45.0,2.48,7,[1,0.9,0.71],0.54],[101.25,45.0,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["reliefsockel",99.4,45,0,90],["sitzbank",94.87,45.24,0,90],["zeitung",94.87,45.24,0.5,99],["fotos",97.875,47.42,1.67,0],
        ["uhr",102.375,47.42,2.18,0],["lampe_wand",94.5,46.667,2.14,90],["gemaelde:3",97.875,42.58,1.67,180],["heizung",103.5,43.333,0.42,270],
        ["fussmatte",103.02,46,0.01,270],["lampe_wand",102.045,42.58,2.77,180,null,0.76],["lampe_haenge",96.75,45.0,2.69,0,3625804],["lampe_haenge",101.25,45.0,2.69,0,3625804],
        ["rosette",96.75,43.25,3.46,0],["laufspur",96.25,44.25,0.015,78],["revisionsdeckel",98.75,46.75,0.015,270],["rosette",101.25,43.25,3.46,0],
        ["zettel_boden",95.25,43.25,0.015,188],["laufspur",97.75,46.75,0.015,44],["rosette",99.75,44.25,3.46,0],["deckennaht",101.25,46.75,3.46,0],
      ]},
    {id:"saalderquellen3",e:0,r:[94.5,47.5,103.5,50.5],name:{de:"Lichtbildstelle",en:"Slide archive"},
      geschichte:"Für den Vortrag lagen Glasbilder vom alten Ufer bereit. Nur das Bild der Rückluft ist herausgenommen.",
      boden:["dielen",7885624],tapete:[12360050,12622965],sockel:["wood",6571062,0.98],decke:14076851,
      lampen:[[96.75,49.0,2.48,6,[1,0.72,0.44],0.54],[101.25,49.0,2.48,6,[1,0.72,0.44],0.54]],
      dinge: [
        ["regal",98.83,47.82,0,180],["schreibtisch",95.89,49.99,0,0],["akten",95.675,49.99,0.775,-6],["lampe_tisch",96.105,49.99,0.775,9],
        ["schrank",103.05,49.66,0,270],["uhr",102.375,50.5,2.18,0],["lampe_wand",94.5,48.25,2.14,90],["gemaelde:2",94.5,49.75,1.67,90],
        ["gemaelde:0",97.875,47.58,1.67,180],["garderobe",102.375,47.58,1.67,180],["fotos",103.5,48.25,1.67,270],["fussmatte",99,50.02,0.01,0],
        ["lampe_haenge",96.75,49.0,2.69,0,6965296],["lampe_haenge",101.25,49.0,2.69,0,6965296],["laufspur",99.25,48.25,0.015,67],["zettel_boden",95.25,48.25,0.015,246],
        ["handschuh",97.25,49.75,0.015,85],
      ]},
  ],
};
