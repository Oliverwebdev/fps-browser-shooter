import type { Hausplan } from './format';

export const korbhaus: Hausplan = {
  haus: "Korbhaus", ersetzt: [],
  waende: [
    {e:0,achse:"x",c:-67.5,von:40.5,bis:53.5,tueren:[{m:43.5,blatt:0},{m:52.0,blatt:0}]},
    {e:0,achse:"x",c:-62.5,von:40.5,bis:53.5,tueren:[{m:43.5,blatt:0},{m:51.0,blatt:0}]},
  ],
  raeume: [
    {id:"korbhaus1",e:0,r:[-71.5,40.5,-67.5,53.5],name:{de:"Tiefenmaß",en:"Depth marks"},
      geschichte:"Willi übertrug die letzten Meter mit Kalk auf die Wand. Das Seil war länger als der amtliche Plan.",
      boden:["asphalt",4670524],tapete:[8747111,9010026],sockel:["ziegel",7419944,0.98],decke:14076851,
      lampen:[[-69.5,42.667,2.48,7,[1,0.61,0.29],0.54],[-69.5,47.0,2.48,7,[1,0.61,0.29],0.54],[-69.5,51.333,2.48,7,[1,0.61,0.29],0.54]],
      dinge: [
        ["korbanschlag",-68.08,46.85,0,270],["regal",-70.77,40.82,0,180],["kiste",-71.14,52.29,0,90],["uhr",-70.5,53.5,2.18,0],
        ["lampe_wand",-71.5,41.583,2.14,90],["handabdruecke",-71.5,45.917,1.67,90],["kratzer",-71.5,50.25,1.67,90],["garderobe",-67.58,41.583,1.67,270],
        ["lampe_wand",-67.58,45.917,2.14,270],["handabdruecke",-67.58,48.083,1.67,270],["kratzer",-67.58,50.25,1.67,270],["fussmatte",-69,40.98,0.01,180],
        ["fussmatte",-71.02,48,0.01,90],["lampe_wand",-68.78,53.5,2.77,0,null,0.76],["lampe_wand",-71.5,42.886,2.77,90,null,0.76],["lampe_wand",-71.5,44.614,2.77,90,null,0.76],
        ["lampe_haenge",-69.5,42.667,2.69,0,3625804],["lampe_haenge",-69.5,47.0,2.69,0,3625804],["lampe_haenge",-69.5,51.333,2.69,0,3625804],["laufspur",-69.25,44.75,0.015,167],
        ["deckennaht",-68.25,51.25,3.46,0],["deckennaht",-70.75,48.75,3.46,0],["rosette",-69.75,52.75,3.46,0],["deckennaht",-68.25,42.75,3.46,0],
      ]},
    {id:"korbhaus2",e:0,r:[-67.5,40.5,-62.5,53.5],name:{de:"Korbtreppe",en:"Cage stair"},
      geschichte:"Die Bergleute nahmen die Treppe, als der Förderkorb unter ihren Füßen weitersank. Die Lampen fuhren allein.",
      boden:["concrete",6643536],tapete:[9801592,10064507],sockel:["lack",3754820,0.98],decke:14076851,
      lampen:[[-65.0,42.667,2.48,7,[1,0.9,0.71],0.54],[-65.0,51.333,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["sitzbank",-67.13,46.84,0,90],["handschuh",-67.13,46.84,0.5,84],["ventil",-66.667,53.5,1.25,0],["kratzer",-65.0,53.5,1.67,0],
        ["uhr",-67.42,41.583,2.18,90],["lampe_wand",-67.42,45.917,2.14,90],["feuerloescher",-67.42,48.083,1.2,90],["handabdruecke",-67.42,50.25,1.67,90],
        ["ventil",-66.667,40.5,1.25,180],["kratzer",-65.0,40.5,1.67,180],["garderobe",-63.333,40.5,1.67,180],["lampe_wand",-62.58,41.583,2.14,270],
        ["feuerloescher",-62.58,45.917,1.2,270],["handabdruecke",-62.58,48.083,1.67,270],["fussmatte",-63,53.02,0.01,0],["lampe_haenge",-65.0,42.667,2.69,0,3625804],
        ["lampe_haenge",-65.0,51.333,2.69,0,3625804],["laufspur",-63.25,49.75,0.015,47],["deckennaht",-65.75,42.75,3.46,0],["deckennaht",-66.75,51.25,3.46,0],
        ["revisionsdeckel",-63.25,44.75,0.015,180],["deckennaht",-63.25,51.25,3.46,0],["deckennaht",-66.75,42.75,3.46,0],["rosette",-66.75,52.25,3.46,0],
        ["deckennaht",-63.25,43.75,3.46,0],["laufspur",-63.25,48.75,0.015,294],["werkzeug",-64.75,41.25,0.015,279],["handschuh",-64.75,52.75,0.015,147],
      ]},
    {id:"korbhaus3",e:0,r:[-62.5,40.5,-60.5,53.5],name:{de:"Lampenrückgabe",en:"Lamp return"},
      geschichte:"Am Haken wartete eine brennende Lampe auf einen Mann, der schon als ausgefahren gemeldet war.",
      boden:["linol",5399141],tapete:[10005153,10268068],sockel:["lack",3361618,0.98],decke:14076851,
      lampen:[[-61.5,42.667,2.48,7,[0.72,0.89,1],0.54],[-61.5,47.0,2.48,7,[0.72,0.89,1],0.54],[-61.5,51.333,2.48,7,[0.72,0.89,1],0.54]],
      dinge: [
        ["regal",-60.82,43.03,0,270],["kiste",-62.14,45.99,0,90],["uhr",-61.5,53.5,2.18,0],["fotos",-62.42,41.583,1.67,90],
        ["lampe_wand",-62.42,48.083,2.14,90],["spiegel",-61.5,40.5,1.67,180],["handtuch",-60.5,41.583,1.32,270],["garderobe",-60.5,43.75,1.67,270],
        ["fotos",-60.5,50.25,1.67,270],["heizung",-60.5,52.417,0.42,270],["lampe_wand",-60.5,48.405,2.77,270,null,0.76],["lampe_haenge",-61.5,42.667,2.69,0,3625804],
        ["lampe_haenge",-61.5,47.0,2.69,0,3625804],["lampe_haenge",-61.5,51.333,2.69,0,3625804],["rosette",-61.75,43.75,3.46,0],["deckennaht",-61.75,48.75,3.46,0],
      ]},
  ],
};
