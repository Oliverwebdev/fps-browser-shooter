import type { Rect } from './plan'

export type Stil = 'putz'|'ziegel'|'klinker'|'holz'|'werk'
export type Dach = 'sattel'|'walm'|'flach'|'pult'
export type Masse = readonly [id:string, grund:Rect, geschosse:number, stil:Stil, dach:Dach, lichtanteil:number]

// Nur EG-Kollision auf dem Grundriss. 4 m je Geschoss. Bei geteilten Wänden
// Innenflächen und Fenster auslassen. Dachfirst entlang der längeren Seite.
export const massen = [
  ['A Postbank',[44,0.5,58,4],4,'putz','walm',.22],
  ['A Pension',[70,0.5,84,4],5,'ziegel','sattel',.35],
  ['A Zigarren',[50,27,55,29],3,'holz','pult',.12],
  ['A Blatt',[55,34,60,37],4,'putz','sattel',.21],
  ['A Logen',[68,34,71,37],5,'ziegel','walm',.17],
  ['A Bühne',[68,41,71,48],4,'werk','flach',.06],
  ['A Fundus',[71,43,74,48],4,'klinker','pult',.13],
  ['A Zeitung',[54,44,60,48],4,'putz','sattel',.25],

  ['B Waagamt',[.5,.5,4,9],3,'klinker','sattel',.17],
  ['B Pfand',[4,.5,17,3],3,'ziegel','pult',.1],
  ['B Kohlensieb',[.5,15,3,32],2,'werk','flach',.08],
  ['B Ofen',[3,15,7,17],3,'klinker','sattel',.12],
  ['B Schützen',[11,15,17,17],3,'ziegel','sattel',.23],
  ['B Beize',[36,27,40,32],3,'klinker','pult',.11],
  ['B Trafobau',[.5,59,4,70],4,'klinker','sattel',.14],
  ['B Wache',[36,40,40,44],3,'putz','sattel',.32],
  ['B Proben',[24,59,28,61],2,'werk','flach',.1],
  ['B Rückstand',[33,59,40,61],3,'klinker','walm',.11],
  ['B Depot',[.5,76,8,80],2,'holz','sattel',.18],
  ['B Steiger',[12,76,17,80],3,'ziegel','sattel',.27],
  ['B Feierabend',[23,76,29,80],4,'ziegel','sattel',.31],
  ['B Knappen',[33,76,40,80],4,'putz','walm',.38],

  ['C Dampfbad',[125,13,127.5,22],4,'putz','walm',.22],
  ['C Kuranbau',[92,15,94,19],3,'holz','pult',.23],
  ['C Wandelgang',[92,46,94,53],4,'putz','sattel',.42],
  ['C Südflügel',[112,38,117,39],3,'putz','flach',.22],
  ['C Sauna',[126,39,127.5,53],3,'holz','pult',.13],
  ['C Wäscherei',[124,59,127.5,63],3,'ziegel','sattel',.18],
  ['C Soleamt',[92,75,95,80],4,'putz','walm',.31],
  ['C Logierhaus',[99,75,104,80],5,'putz','sattel',.32],
  ['C Quellenhof',[112,75,116,80],4,'holz','sattel',.22],
  ['C Kurheim',[120,75,127.5,80],5,'ziegel','walm',.21],

  ['D Kühlhaus',[40.5,67,44,69],4,'klinker','pult',.15],
  ['D Waage',[57,60,60,63],4,'ziegel','flach',.13],
  ['D Makler',[56,67,60,69],5,'putz','walm',.18],
  ['D Anmeldung',[68,59,71,62],4,'ziegel','sattel',.18],
  ['D Bücher',[68,66,71,69],6,'putz','flach',.21],
  ['D Rat',[84,59,88,62],5,'ziegel','walm',.27],
  ['D Börse',[40.5,77,50,80],5,'ziegel','walm',.22],
  ['D Feinkost',[54,77,60,80],4,'holz','sattel',.2],
  ['D Herberge',[68,77,74,80],6,'putz','walm',.42],
  ['D Handel',[78,77,88,80],5,'klinker','sattel',.29],
  ['E Frachtbrief',[.5,89,5,98],4,'ziegel','sattel',.22],
  ['E Personal',[33,105,34,114],3,'werk','pult',.25],
  ['E Zoll',[42,89,44,92],4,'putz','sattel',.14],
  ['E Unterkunft',[123,89,127.5,99],5,'putz','walm',.32],
  ['E Wagenamt',[.5,122,10,127.5],4,'putz','walm',.19],
  ['E Posten',[16,122,27,127.5],3,'ziegel','sattel',.13],
  ['E Arbeiterheim',[27,122,34,127.5],5,'ziegel','sattel',.45],
  ['E Speisekammer',[85,122,86,127.5],3,'klinker','pult',.21],
  ['E Gasthof',[94,122,98,127.5],5,'putz','walm',.34],
  ['E Bahnhotel',[102,122,112,127.5],6,'putz','walm',.4],
  ['E Fremdenzimmer',[112,122,123,127.5],4,'holz','sattel',.22],
] as const satisfies readonly Masse[]

// Sichtbare Gesamtzahl über der Straße, einschließlich betretbarer Geschosse.
export const aufbauten = [
  ['Postamt',4,'walm'],['Hotel Morgen',5,'sattel'],['Tabakladen',3,'sattel'],['Lichtspielhaus',4,'flach'],
  ['Wiegehäuschen',2,'pult'],['Kokslager',3,'sattel'],['Spulenhalle',4,'sattel'],
  ['Kraftwerk',4,'flach'],['Leitstand',3,'pult'],['Aschehaus',2,'flach'],
  ['Trinkhalle',3,'walm'],['Wäschehaus',4,'sattel'],['Saal der Quellen',4,'walm'],
  ['Volksbad',5,'flach'],['Atemkur',4,'sattel'],['Salzlager',3,'pult'],
  ['Fischauktion',4,'sattel'],['Marktamt',6,'walm'],
  ['Westschalter',4,'walm'],['Fundbüro',3,'sattel'],['Paketbahnhof',3,'flach'],
  ['Ostschalter',4,'walm'],['Wagenwäsche',2,'pult'],['Speisewagen',2,'flach']
] as const satisfies readonly (readonly [string,number,Dach])[]

// Freie Bodenflächen. Laternen hängen, keine Pfosten auf dem Feld.
export const hoefe = [
  ['A',[55,18,71,32]],['B',[8,30,24,44]],['C',[89,.5,105,14.5]],['D',[41,49,57,63]],
  ['E',[43,99,59,113]],
] as const satisfies readonly (readonly [string,Rect])[]

// Messstreifen von Fassade zu Fassade, kein bloßer Belag.
export const schluchten = [
  ['Wehrblick',[60,34,68,37]],['Kohlendamm',[16,17,25,29]],
  ['Kurpromenade',[104,15,112,28]],['Quellweg Nord',[104,39,112,51]],
  ['Markt',[60,60,68,62]],
  ['Expressgasse',[86,90,94,98]],
] as const satisfies readonly (readonly [string,Rect])[]
