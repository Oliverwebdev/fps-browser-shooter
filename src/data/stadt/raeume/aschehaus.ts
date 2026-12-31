import type { Hausplan } from './format';

export const aschehaus: Hausplan = {
  haus: "Aschehaus", ersetzt: ["Asche"],
  waende: [
    {e:0,achse:"x",c:30.5,von:61.5,bis:68.5,tueren:[{m:63.0,blatt:0},{m:66.0,blatt:0}]},
  ],
  raeume: [
    {id:"aschehaus1",e:0,r:[24.5,61.5,30.5,68.5],name:{de:"Sichtung",en:"Sifting"},
      geschichte:"Zwei helle Fußspuren kreuzen die Bahn der Karre und setzen auf der anderen Seite in die Gegenrichtung fort.",
      boden:["asphalt",4670524],tapete:[8747111,9010026],sockel:["ziegel",7419944,0.98],decke:14076851,
      lampen:[[26.0,63.25,2.48,7,[1,0.61,0.29],0.54],[26.0,66.75,2.48,7,[1,0.61,0.29],0.54],[29.0,63.25,2.48,7,[1,0.61,0.29],0.54],[29.0,66.75,2.48,7,[1,0.61,0.29],0.54]],
      dinge: [
        ["aschenkarre",27.7,64.7,0,90],["regal",24.82,67.63,0,90],["ofen",24.92,63.35,0,90],["kiste",29.09,61.86,0,180],
        ["handabdruecke",25.5,68.5,1.67,0],["kratzer",29.5,68.5,1.67,0],["uhr",24.5,62.667,2.18,90],["ventil",25.5,61.5,1.25,180],
        ["lampe_wand",27.5,61.5,2.14,180],["fussmatte",24.98,65,0.01,90],["lampe_wand",27.5,68.5,2.77,0,null,0.76],["lampe_haenge",26.0,63.25,2.69,0,3625804],
        ["lampe_haenge",26.0,66.75,2.69,0,3625804],["lampe_haenge",29.0,63.25,2.69,0,3625804],["lampe_haenge",29.0,66.75,2.69,0,3625804],["laufspur",29.25,64.75,0.015,324],
        ["deckennaht",29.75,63.75,3.46,0],["handschuh",28.75,67.75,0.015,167],
      ]},
    {id:"aschehaus2",e:0,r:[30.5,61.5,35.5,68.5],name:{de:"Aktenfeuer",en:"Incineration"},
      geschichte:"Der Heizer verbrannte die Akten nach Abteilungen. Das Papier der letzten Personalakte ließ sich nicht entzünden.",
      boden:["concrete",6643536],tapete:[9801592,10064507],sockel:["lack",3754820,0.98],decke:14076851,
      lampen:[[33.0,63.25,2.48,7,[1,0.9,0.71],0.54],[33.0,66.75,2.48,7,[1,0.9,0.71],0.54]],
      dinge: [
        ["ofen",33.25,68.08,0,0],["schrank_offen",34.46,68.05,0,0],["handabdruecke",35.5,67.333,1.67,270],["lampe_wand",32.0,61.5,2.2,180],
        ["lampe_wand",35.5,62.0,2.2,270],["fussmatte",31,68.02,0.01,0],["fussmatte",35.02,64,0.01,270],["lampe_wand",33.75,61.5,2.77,180,null,0.76],
        ["lampe_haenge",33.0,63.25,2.69,0,3625804],["lampe_haenge",33.0,66.75,2.69,0,3625804],["laufspur",32.25,64.75,0.015,77],["deckennaht",31.25,63.75,3.46,0],
        ["deckennaht",31.25,66.25,3.46,0],["rosette",34.75,64.75,3.46,0],["deckennaht",31.25,62.25,3.46,0],["deckennaht",31.25,67.25,3.46,0],
        ["rosette",34.25,63.25,3.46,0],
      ]},
  ],
};
