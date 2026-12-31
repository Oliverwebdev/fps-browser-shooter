import type { Hausplan } from './format';

export const lampenstube: Hausplan = {
  haus: "Lampenstube", ersetzt: [],
  waende: [
    {e:0,achse:"x",c:-53.5,von:40.5,bis:53.5,tueren:[{m:43.5,blatt:0}]},
    {e:0,achse:"x",c:-48.5,von:40.5,bis:53.5,tueren:[{m:43.5,blatt:0},{m:52.0,blatt:0}]},
  ],
  raeume: [
    {id:"lampenstube1",e:0,r:[-55.5,40.5,-53.5,53.5],name:{de:"Lichtprobe",en:"Light test"},
      geschichte:"Ein Arbeiter hielt die Eintrittskarten gegen das Lampenglas. Auf dem Putz erschien jedes Mal dieselbe Zahl.",
      boden:["dielen",7885624],tapete:[12360050,12622965],sockel:["wood",6571062,0.98],decke:14076851,
      lampen:[[-54.5,42.667,2.48,6,[1,0.72,0.44],0.54],[-54.5,47.0,2.48,6,[1,0.72,0.44],0.54],[-54.5,51.333,2.48,6,[1,0.72,0.44],0.54]],
      dinge: [
        ["kommode",-55.09,43.04,0,90],["kerze",-55.09,43.04,0.87,99],["uhr",-55.5,41.583,2.18,90],["garderobe",-55.5,43.75,1.67,90],
        ["gemaelde:2",-55.5,45.917,1.67,90],["bild_schief",-55.5,52.417,1.67,90],["gemaelde:0",-54.5,40.5,1.67,180],["fotos",-53.58,41.583,1.67,270],
        ["lampe_wand",-53.58,45.917,2.14,270],["bild_schief",-53.58,48.083,1.67,270],["garderobe",-53.58,50.25,1.67,270],["bild",-53.58,52.0,1.64,270],
        ["fussmatte",-54,53.02,0.01,0],["lampe_wand",-55.5,47.762,2.77,90,null,0.76],["lampe_wand",-55.5,50.572,2.77,90,null,0.76],["lampe_haenge",-54.5,42.667,2.69,0,6965296],
        ["lampe_haenge",-54.5,47.0,2.69,0,6965296],["lampe_haenge",-54.5,51.333,2.69,0,6965296],
      ]},
    {id:"lampenstube2",e:0,r:[-53.5,40.5,-48.5,53.5],name:{de:"Lampentreppe",en:"Lamp stair"},
      geschichte:"An den Stufen hängen die zurückgegebenen Lampen. Die Reihenfolge verrät, wer vorzeitig nach Hause ging.",
      boden:["asphalt",4670524],tapete:[8747111,9010026],sockel:["ziegel",7419944,0.98],decke:14076851,
      lampen:[[-51.0,42.667,2.48,7,[1,0.61,0.29],0.54],[-51.0,51.333,2.48,7,[1,0.61,0.29],0.54]],
      dinge: [
        ["lampenbrett",-48.875,41.46,0,270],["kratzer",-51.0,53.5,1.67,0],["feuerloescher",-53.42,41.583,1.2,90],["uhr",-53.42,45.917,2.18,90],
        ["ventil",-53.42,48.083,1.25,90],["handabdruecke",-53.42,50.25,1.67,90],["lampe_wand",-52.667,40.5,2.14,180],["kratzer",-51.0,40.5,1.67,180],
        ["feuerloescher",-49.333,40.5,1.2,180],["ventil",-48.58,45.917,1.25,270],["handabdruecke",-48.58,48.083,1.67,270],["lampe_wand",-48.58,50.25,2.14,270],
        ["lampe_wand",-53.42,52.0,2.2,90],["lampe_haenge",-51.0,42.667,2.69,0,3625804],["lampe_haenge",-51.0,51.333,2.69,0,3625804],["rosette",-49.75,51.75,3.46,0],
        ["deckennaht",-52.75,44.25,3.46,0],["revisionsdeckel",-52.75,51.25,0.015,180],["laufspur",-52.75,46.75,0.015,323],["deckennaht",-49.25,44.25,3.46,0],
        ["handschuh",-49.25,46.75,0.015,24],["rosette",-49.25,51.25,3.46,0],["laufspur",-52.75,42.25,0.015,101],["werkzeug",-52.75,52.25,0.015,277],
        ["handschuh",-52.75,47.75,0.015,63],["deckennaht",-49.25,42.25,3.46,0],["deckennaht",-49.75,46.25,3.46,0],["werkzeug",-50.75,52.75,0.015,332],
      ]},
    {id:"lampenstube3",e:0,r:[-48.5,40.5,-44.5,53.5],name:{de:"Glaserei",en:"Glazing"},
      geschichte:"Die Glaserin hob jedes Stück blauen Glases auf. Ein Splitter fehlte noch, als aus dem Kraftwerk jemand nach einer Brille fragte.",
      boden:["concrete",6643536],tapete:[9801592,10064507],sockel:["lack",3754820,0.98],decke:14076851,
      lampen:[[-46.5,42.667,2.48,7,[1,0.9,0.71],0.54],[-46.5,47.0,2.48,7,[1,0.9,0.71],0.54],[-46.5,51.333,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["lampenbrett",-44.875,43.71,0,270],["tisch",-46.785,52.965,0,0],["werkzeug",-47.0,52.965,0.755,9],["handschuh",-46.57,52.965,0.755,-6],
        ["kiste",-48.14,47.79,0,90],["lampe_wand",-45.5,53.5,2.14,0],["ventil",-48.42,41.583,1.25,90],["uhr",-48.42,45.917,2.18,90],
        ["handabdruecke",-48.42,50.25,1.67,90],["kratzer",-45.5,40.5,1.67,180],["lampe_wand",-44.5,41.583,2.14,270],["garderobe",-44.5,48.083,1.67,270],
        ["feuerloescher",-44.5,52.417,1.2,270],["fussmatte",-47,40.98,0.01,180],["fussmatte",-44.98,46,0.01,270],["lampe_wand",-44.5,49.386,2.77,270,null,0.76],
        ["lampe_wand",-44.5,51.114,2.77,270,null,0.76],["lampe_haenge",-46.5,42.667,2.69,0,3625804],["lampe_haenge",-46.5,47.0,2.69,0,3625804],["lampe_haenge",-46.5,51.333,2.69,0,3625804],
        ["werkzeug",-46.75,44.75,0.015,173],["deckennaht",-47.75,42.75,3.46,0],["revisionsdeckel",-47.75,47.25,0.015,90],["laufspur",-46.75,49.25,0.015,67],
        ["deckennaht",-46.25,41.25,3.46,0],
      ]},
  ],
};
