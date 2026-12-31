import type { Hausplan } from './format';

export const salzlager: Hausplan = {
  haus: "Salzlager", ersetzt: ["Salzkisten"],
  waende: [
    {e:0,achse:"x",c:116.5,von:61.5,bis:67.5,tueren:[{m:63.0,blatt:0}]},
    {e:0,achse:"x",c:120.5,von:61.5,bis:67.5,tueren:[{m:64.5,blatt:0}]},
  ],
  raeume: [
    {id:"salzlager1",e:0,r:[112.5,61.5,116.5,67.5],name:{de:"Anlieferung",en:"Delivery"},
      geschichte:"Von zwei verschiedenen Stiefeln blieb nur ein weißer Abdruck. Die schmale Spur führt zur Auktion.",
      boden:["concrete",6643536],tapete:[9801592,10064507],sockel:["lack",3754820,0.98],decke:14076851,
      lampen:[[114.5,63.0,2.48,7,[1,0.9,0.71],0.54],[114.5,66.0,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["kiste",116.14,66.99,0,270],["dezimalwaage",114.24,62.01,0,180],["feuerloescher",113.5,67.5,1.2,0],["ventil",115.5,67.5,1.25,0],
        ["handabdruecke",112.5,62.5,1.67,90],["kratzer",112.5,66.5,1.67,90],["lampe_wand",113.5,61.5,2.14,180],["uhr",115.5,61.5,2.18,180],
        ["feuerloescher",116.42,64.5,1.2,270],["ventil",116.42,66.5,1.25,270],["lampe_haenge",114.5,63.0,2.69,0,3625804],["lampe_haenge",114.5,66.0,2.69,0,3625804],
        ["handschuh",114.25,63.75,0.015,228],
      ]},
    {id:"salzlager2",e:0,r:[116.5,61.5,120.5,67.5],name:{de:"Pökelsalz",en:"Curing salt"},
      geschichte:"Der erste Ring des Paares lag zwischen den Proben. Der zweite wurde samt Schlüssel zum Fischmarkt getragen.",
      boden:["linol",5399141],tapete:[10005153,10268068],sockel:["lack",3361618,0.98],decke:14076851,
      lampen:[[118.5,63.0,2.48,7,[0.72,0.89,1],0.54],[118.5,66.0,2.48,7,[0.72,0.89,1],0.54]],
      dinge: [
        ["salzregal",118,64.68,0,180],["handtuch",119.5,67.5,1.32,0],["spiegel",116.58,64.5,1.67,90],["uhr",116.58,66.5,2.18,90],
        ["heizung",117.5,61.5,0.42,180],["lampe_wand",120.42,62.5,2.14,270],["fotos",120.42,66.5,1.67,270],["fussmatte",119,61.98,0.01,180],
        ["fussmatte",118,67.02,0.01,0],["lampe_haenge",118.5,63.0,2.69,0,3625804],["lampe_haenge",118.5,66.0,2.69,0,3625804],["rosette",117.25,62.25,3.46,0],
        ["revisionsdeckel",118.75,63.75,0.015,90],
      ]},
    {id:"salzlager3",e:0,r:[120.5,61.5,123.5,67.5],name:{de:"Zollwaage",en:"Duty desk"},
      geschichte:"Das letzte Glas war um das Gewicht eines Eherings zu schwer. Der Prüfer rundete ab.",
      boden:["linol",7825223],tapete:[12627331,12890246],sockel:["wood",5454890,0.98],decke:14076851,
      lampen:[[122.0,63.0,2.48,7,[1,0.9,0.71],0.54],[122.0,66.0,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["schreibtisch",121.89,62.01,0,180],["briefwaage",122.105,62.01,0.775,174],["akten",121.675,62.01,0.775,189],["regal",123.18,65.38,0,270],
        ["postkarten",121.25,67.5,1.67,0],["heizung",122.75,67.5,0.42,0],["gemaelde:3",120.58,62.5,1.67,90],["fotos",120.58,66.5,1.67,90],
        ["lampe_wand",121.25,61.5,2.14,180],["uhr",122.75,61.5,2.18,180],["postkarten",123.5,62.5,1.67,270],["heizung",123.5,64.5,0.42,270],
        ["gemaelde:3",123.5,66.5,1.67,270],["lampe_haenge",122.0,63.0,2.69,0,3625804],["lampe_haenge",122.0,66.0,2.69,0,3625804],["zeitung",121.25,63.25,0.015,297],
      ]},
  ],
};
