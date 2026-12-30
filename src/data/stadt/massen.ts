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
  ['A Bühne',[68,41,71,44],4,'werk','flach',.06],
  ['A Fundus',[71,43,74,44],4,'klinker','pult',.13],
  ['A Zeitung',[54,45,60,48],4,'putz','sattel',.25],

  ['B Waagamt',[.5,.5,4,9],3,'klinker','sattel',.17],
  ['B Pfand',[4,.5,17,3],3,'ziegel','pult',.1],
  ['B Ofen',[4,15,7,17],3,'klinker','sattel',.12],
  ['B Schützen',[11,15,17,17],3,'ziegel','sattel',.23],
  ['B Trafobau',[.5,59,4,70],4,'klinker','sattel',.14],
  ['B Wache',[36,40,40,44],3,'putz','sattel',.32],
  ['B Proben',[24,59,28,61],2,'werk','flach',.1],
  ['B Rückstand',[33,59,40,61],3,'klinker','walm',.11],
  ['B Depot',[.5,76,8,80],2,'holz','sattel',.18],
  ['B Steiger',[12,76,17,80],3,'ziegel','sattel',.27],
  ['B Feierabend',[23,76,29,80],4,'ziegel','sattel',.31],
  ['B Knappen',[33,76,40,80],4,'putz','walm',.38],

  ['C Kuranbau',[92,15,94,19],3,'holz','pult',.23],
  ['C Wandelgang',[92,46,94,53],4,'putz','sattel',.42],
  ['C Südflügel',[112,38,117,39],3,'putz','flach',.22],
  ['C Sauna',[126,39,127.5,53],3,'holz','pult',.13],
  ['C Wäscherei',[124,59,127.5,63],3,'ziegel','sattel',.18],
  ['C Soleamt',[92,75,95,80],4,'putz','walm',.31],
  ['C Logierhaus',[99,75,104,80],5,'putz','sattel',.32],
  ['C Quellenhof',[112,75,116,80],4,'holz','sattel',.22],
  ['C Kurheim',[120,75,127.5,80],5,'ziegel','walm',.21],

  ['D Waage',[57,60,60,63],4,'ziegel','flach',.13],
  ['D Makler',[56,67,60,69],5,'putz','walm',.18],
  ['D Anmeldung',[68,59,71,62],4,'ziegel','sattel',.18],
  ['D Bücher',[68,66,71,69],6,'putz','flach',.21],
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
  ['F Rampenhaus',[-95.5,.5,-88,8],3,'holz','sattel',.23],
  ['F Staubfang',[-80,.5,-55,8],3,'werk','pult',.12],
  ['F Sägewerk',[-55,.5,-26,8],4,'klinker','sattel',.11],
  ['F Stempel',[-18,.5,-2,8],3,'ziegel','flach',.2],
  ['F Stützwand',[-95.5,16,-88,32],3,'werk','flach',.02],
  ['F Knappschaft',[-53,16,-43,23],4,'ziegel','walm',.24],
  ['F Bohrhaus',[-53,27,-43,32],3,'werk','flach',.16],
  ['F Aufzug',[-80,40,-74,55],5,'werk','pult',.08],
  ['F Werkstatt',[-95.5,55,-88,72],3,'holz','sattel',.15],
  ['F Brandwache',[-80,55,-77,60],2,'klinker','pult',.23],
  ['F Kamin',[-46,54,-40,69],5,'werk','flach',.07],
  ['F Bank',[-18,40,-5,44],2,'klinker','pult',.21],
  ['F Kopfbau',[-95.5,90,-88,97],3,'putz','sattel',.22],
  ['F Schuppen',[-80,105,-70,108],2,'holz','pult',.09],
  ['F Kaue',[-18,90,-4,97],3,'ziegel','walm',.22],
  ['F Magazin',[-18,97,-10,105],4,'werk','flach',.13],
  ['F Verladung',[-95.5,105,-88,116],4,'klinker','pult',.12],
  ['F Schichtbuch',[-40,109,-26,116],3,'holz','sattel',.26],
  ['F Kabel',[-75,124,-26,127.5],3,'werk','flach',.09],
  ['F Zugwerk',[-18,124,-2,127.5],4,'klinker','walm',.14],

  ['G Saum',[128.5,.5,134,6],3,'holz','sattel',.23],
  ['G Pension',[142,.5,164,6],4,'putz','walm',.42],
  ['G Kostüm',[172,.5,192,6],5,'ziegel','sattel',.35],
  ['G Indigohof',[200,.5,223.5,6],4,'putz','walm',.23],
  ['G Manufaktur',[128.5,14,134,30],5,'ziegel','sattel',.25],
  ['G Weberei',[200,14,210,30],5,'werk','pult',.19],
  ['G Seide',[210,14,223.5,20],4,'holz','sattel',.23],
  ['G Knöpfe',[172,38,175,40],3,'putz','walm',.28],
  ['G Taft',[179,38,192,40],4,'ziegel','sattel',.25],
  ['G Weberhaus',[218,38,223.5,52],4,'ziegel','sattel',.22],
  ['G Siederei',[128.5,65,134,82],4,'werk','pult',.1],
  ['G Messe',[200,65,215,82],6,'putz','walm',.38],
  ['G Waschsalon',[215,65,223.5,82],3,'klinker','flach',.22],
  ['G Friseur',[128.5,90,134,97],4,'putz','sattel',.27],
  ['G Börsensaal',[142,90,164,94],5,'ziegel','walm',.24],
  ['G Markthalle',[200,90,223.5,97],3,'werk','flach',.17],
  ['G Samt',[128.5,105,134,116],5,'putz','walm',.37],
  ['G Leinen',[172,105,192,116],4,'klinker','sattel',.34],
  ['G Restposten',[220,109,223.5,116],3,'holz','pult',.15],
  ['G Lauben',[142,124,164,127.5],4,'holz','pult',.21],
  ['G Loggia',[172,124,192,127.5],5,'putz','walm',.33],
  ['G Kaufhaus',[200,124,223.5,127.5],5,'ziegel','sattel',.27],
] as const satisfies readonly Masse[]

// Sichtbare Gesamtzahl über der Straße, einschließlich betretbarer Geschosse.
export const aufbauten = [
  ['Pförtnerloge',3,'sattel'],['Korbhaus',4,'flach'],['Lampenstube',3,'pult'],
  ['Steinsäge',4,'sattel'],['Brecher',4,'flach'],['Seilhaus',3,'pult'],
  ['Flickerei',5,'walm'],['Garnhandlung',4,'sattel'],['Senns Küche',4,'walm'],
  ['Färberei',5,'pult'],['Nähschule',4,'walm'],['Konfektion',5,'sattel'],['Spedition',3,'flach'],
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
  ['F',[-70,17,-54,31]],['G',[144,40,160,54]],
] as const satisfies readonly (readonly [string,Rect])[]

// Messstreifen von Fassade zu Fassade, kein bloßer Belag.
export const schluchten = [
  ['Wehrblick',[60,34,68,37]],['Kohlendamm',[16,17,25,29]],
  ['Kurpromenade',[104,15,112,28]],['Quellweg Nord',[104,39,112,51]],
  ['Markt',[60,60,68,62]],
  ['Expressgasse',[86,90,94,98]],
  ['Bremsweg',[-26,17,-18,30]],['Spindelgasse',[164,14,172,30]],['Schulhof',[164,67,172,81]],
] as const satisfies readonly (readonly [string,Rect])[]
