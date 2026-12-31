import type { Hausplan } from './format';

export const wiegehaeuschen: Hausplan = {
  haus: "Wiegehäuschen", ersetzt: [],
  waende: [
    {e:0,achse:"x",c:9.5,von:3.5,bis:8.5,tueren:[{m:6.0,blatt:0}]},
  ],
  raeume: [
    {id:"wiegehaeuschen1",e:0,r:[4.5,3.5,9.5,8.5],name:{de:"Wiegemeister",en:"Weighmaster"},
      geschichte:"Der Wiegemeister rieb so lange am letzten Eintrag, bis das Holz durch das Formular schimmerte.",
      boden:["linol",7825223],tapete:[12627331,12890246],sockel:["wood",5454890,0.98],decke:14076851,
      lampen:[[7.0,6.0,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["dezimalwaage",5.38,4.24,0,180],["schreibtisch",5.44,7.99,0,0],["akten",5.01,7.99,0.775,0],["loeschwiege",5.44,7.99,0.775,9],
        ["telefon",5.87,7.99,0.775,-6],["fotos",4.5,4.333,1.67,90],["uhr",4.5,7.667,2.18,90],["heizung",5.333,3.5,0.42,180],
        ["postkarten",9.42,4.333,1.67,270],["lampe_wand",9.42,7.667,2.14,270],["fussmatte",8,8.02,0.01,0],["lampe_wand",4.5,6.0,2.77,90,null,0.76],
        ["lampe_wand",6.705,3.5,2.77,180,null,0.76],["lampe_wand",8.568,3.5,2.77,180,null,0.76],["lampe_haenge",7.0,6.0,2.69,0,3625804],["rosette",8.75,6.25,3.46,0],
        ["deckennaht",7.25,4.25,3.46,0],
      ]},
    {id:"wiegehaeuschen2",e:0,r:[9.5,3.5,13.5,8.5],name:{de:"Fuhrleute",en:"Drivers"},
      geschichte:"Der Kutscher klopfte die Kohle von den Stiefeln und stellte seine Tasse auf die kalte Ofenplatte.",
      boden:["concrete",6643536],tapete:[9801592,10064507],sockel:["lack",3754820,0.98],decke:14076851,
      lampen:[[11.5,6.0,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["sitzbank",12.24,3.87,0,180],["hut",12.24,3.87,0.5,189],["ofen",9.92,8.05,0,90],["tasse",9.92,8.05,1.05,84],
        ["ventil",10.5,8.5,1.25,0],["uhr",9.58,4.333,2.18,90],["kratzer",10.5,3.5,1.67,180],["handabdruecke",13.5,4.333,1.67,270],
        ["ventil",13.5,7.667,1.25,270],["fussmatte",13.02,6,0.01,270],["lampe_haenge",11.5,6.0,2.69,0,3625804],["revisionsdeckel",11.75,6.75,0.015,270],
        ["laufspur",10.25,4.25,0.015,15],["werkzeug",11.25,7.75,0.015,106],
      ]},
  ],
};
