import type { Rect } from './plan';

// Ersetzt je genau einen Aufruf von ding(), dessen Solid unverändert bleibt.
// Mittelpunkte in Metern. y ab Etagenboden bis Unterkante. Front bei 0 nach
// Süden, 90 nach Osten (Three Y positiv). Breite lokal X, Tiefe lokal Z.
// Alle beweglichen Details bleiben in ihrer Hülle. Auflagen für fundeBauen
// zuerst bauen. Die Funde selbst NICHT noch einmal als Requisite setzen.
type Möbel = readonly [modell:string,x:number,n:number,etage:0|1,y:number,
  grad:0|90|180|270,breite:number,tiefe:number,höhe:number];
interface Satz {
  haus:string; ersetzt:string; beruf:string; handlung:string;
  auflage:string|null; teile:readonly Möbel[];
}
export const einrichtung = [
  {
    haus:'Postamt', ersetzt:'Briefsortierung', beruf:'Briefverteilerin', auflage:'A01',
    handlung:'Sie hat die Anschriften nach Straßen getrennt. Ausgerechnet die Briefe an die Leitung liegen wieder zusammen.',
    teile:[
      ['Eichensortierer, Trittplatten unten blank',52,8.5,0,0,180,4,3,.94],
      ['Fächerwand mit nummerierten Messingzungen, Fach 114 offen',52,8,0,.94,180,3.8,1.30,.56],
      ['Rückläufer im Drahtkorb, Schnur halb zugezogen',50.55,9.3,0,.94,180,.74,.5,.31],
      ['Stempelpresse, Griff unten, violetter Abdruck auf Filz',53.4,9.3,0,.94,180,.52,.52,.49],
    ]
  },
  {
    haus:'Postamt', ersetzt:'Postsäcke', beruf:'Eilbote', auflage:'A03',
    handlung:'Der Bote hat einen Sack nachgewogen. Die Waage steht am Anschlag und das Siegel steckt noch in der Zange.',
    teile:[
      ['Paketwaage, genietete Rampe, vier kurze Füße',52.5,14,1,0,0,3,2,.29],
      ['Zwei Jutesäcke auf der Schale, flache Naht oben',52,14,1,.29,0,1.9,1.9,.71],
      ['Zeigertrommel auf Gusssäule, Riss im Glas',53.54,14.55,1,.29,0,.67,.55,.71],
      ['Zange mit halber Bleiplombe auf Trittblech',53.5,13.55,1,.29,90,.52,.24,.1],
    ]
  },
  {
    haus:'Hotel Morgen', ersetzt:'Rezeption', beruf:'Nachtportier', auflage:null,
    handlung:'Der Portier hat Gäste auf dem Löschblatt abgezählt. Er kam bis elf. Die zwölfte Kerbe ist durchs Papier gerissen.',
    teile:[
      ['Empfang, gerillter Nussbaum, Messingfußleiste',74.5,8.5,0,0,180,3,3,1.07],
      ['Postfächer mit elf umgedrehten Karten',74.5,7.42,0,1.07,180,2.85,.7,.43],
      ['Telefon, Hörer quer auf der Wählscheibe',73.5,9.4,0,1.07,180,.55,.48,.28],
      ['Löschblatt auf Leder, abgebrochene Feder',74.5,9.32,0,1.07,180,.84,.59,.04],
      ['Rufglocke mit Stoff unter der Schale',75.53,9.43,0,1.07,180,.23,.23,.17],
    ]
  },
  {
    haus:'Hotel Morgen', ersetzt:'Betten', beruf:'Zimmermädchen', auflage:'A05',
    handlung:'Sie hatte das Laken schon bis zur Mitte gelöst. Dann bemerkte sie das Schmelzwasser unter der Reisetasche.',
    teile:[
      ['Zusammengerückte Stahlbetten, Filz unter Rollen',75.5,9,1,0,180,3,2,.42],
      ['Linke Matratze, straff, dunkler Rand unter A05',74.76,9,1,.42,180,1.48,2,.58],
      ['Rechte Matratze, Streifendrell zur Hälfte frei',76.25,9,1,.42,180,1.5,2,.43],
      ['Aufgerolltes Laken, eine Ecke hängt in der Feder',76.25,9.33,1,.85,180,1.43,.59,.15],
    ]
  },
  {
    haus:'Lichtspielhaus', ersetzt:'Kinoreihen', beruf:'Platzanweiser', auflage:'A10',
    handlung:'Er hat die staubigen Sitze hochgeklappt. Zwei hat er mit seiner Jacke reserviert, genau unter dem Bild von Marta.',
    teile:[
      ['Vorderreihe mit sieben hochgeklappten Holzsitzen',77.5,33.73,0,0,180,5,1.46,1],
      ['Drei Klappsessel, beschädigte Armlehnen',76.05,35.25,0,0,180,2.1,1.5,1],
      ['Doppelsitz, Jacke über Lehne, waagerechtes Kartenbrett',77.93,35.25,0,0,180,1.66,1.5,1],
      ['Zwei Klappsessel, Taschenlampe klemmt im Scharnier',79.38,35.25,0,0,180,1.24,1.5,1],
    ]
  }
] as const satisfies readonly Satz[];

export function grund([,x,n,,,grad,b,t]:Möbel):Rect {
  const [dx,dn]=grad%180?[t/2,b/2]:[b/2,t/2];
  return [x-dx,n-dn,x+dx,n+dn];
}
