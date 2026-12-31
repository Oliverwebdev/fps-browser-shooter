import type { grund } from './einrichtung';

// Selbe Hüllen und Drehung wie in einrichtung.ts, jetzt auch Keller.
// In moebelBauen beide Listen vor fundeBauen verarbeiten. Das erste Wort
// jedes Modellnamens ist eindeutig. Der Solid aus plan.ts bleibt bestehen.
type Alt=Parameters<typeof grund>[0];
type Keller<T>=T extends readonly [infer N,number,number,unknown,...infer R]
  ? readonly [N,number,number,-1|0|1,...R] : never;
export type Teil2=Keller<Alt>;
interface Satz {
  haus:string; ersetzt:string; beruf:string; handlung:string;
  auflage:string|null; teile:readonly Teil2[];
}
export const einrichtung2=[
  {
    haus:'Volksbad',ersetzt:'Tauchbecken',beruf:'Bademeisterin',auflage:null,
    handlung:'Sie hat die Kappen nach Nummern geordnet. Die letzte schwimmt noch unter der schwarzen Flutkante.',
    teile:[
      ['Solewanne, cremefarbene Fliesen, schwarze Flutkante',119,47.5,0,0,270,7,2,.81],
      ['Spiegelwasser, in der Mitte kleines Loch im Eis',119,47.5,0,.81,0,1.66,6.6,.02],
      ['Gummikappe, umgestülpt, Luftblase darunter',119.41,49.8,0,.83,90,.25,.19,.09],
      ['Handlauf, an einer Stelle grün von Kupfer',118.09,47.5,0,.81,270,6.7,.12,.19],
    ]
  },
  {
    haus:'Volksbad',ersetzt:'Sprungbrett',beruf:'Zeitnehmer',auflage:'C08',
    handlung:'Er hat die Bahn gesperrt. Die Uhr auf dem Brett läuft weiter, der nasse Startzettel klebt an der Kante.',
    teile:[
      ['Sprungbock, blaues Email, eingelassene Sprossen',119,48.5,1,0,0,2,3,1.32],
      ['Eschenbrett, helles Rechteck unter der Uhr',119,48.5,1,1.32,0,1.95,3,.18],
    ]
  },
  {
    haus:'Kraftwerk',ersetzt:'Turbine',beruf:'Maschinist',auflage:null,
    handlung:'Er wollte den Riemen abnehmen. Der Schlüssel steckt noch im Spanner, die Kreidelinie auf der Welle ist versetzt.',
    teile:[
      ['Maschinenbett, vier Ankerschuhe im Öl',9,59,0,0,90,6,2,.42],
      ['Läufer, Welle längs, geteilte Haube mit Flansch',9,58.4,0,.42,90,4.6,2,2.25],
      ['Spannrad, Keilriemen und eingeklemmter Schlüssel',9,61.35,0,.42,0,1.87,1.2,2.1],
      ['Druckmesser, Glas blind bis auf gewischten Bogen',9,58,0,2.67,90,.62,.32,.33],
    ]
  },
  {
    haus:'Kraftwerk',ersetzt:'Verteiler',beruf:'Schaltelektrikerin',auflage:null,
    handlung:'Die Sicherung des Schlafsaals liegt draußen. Eine gelbe Brücke führt trotzdem Spannung zur Rückluft.',
    teile:[
      ['Porzellanwand, Sicherungsaugen in Dreierreihen',11.5,52.95,-1,0,0,3,2.1,2.5],
      ['Kurzbrücke, gelber Lackdraht zwischen zwei Kreisen',11.5,51.8,-1,1.22,0,2.12,.2,.77],
      ['Prüfpult, Sicherung in emaillierter Mulde',11.5,51.45,-1,0,0,3,.9,1.15],
    ]
  },
  {
    haus:'Kraftwerk',ersetzt:'Kabelrolle',beruf:'Kabelzieher',auflage:null,
    handlung:'Zum Pfeil an der Wand passt das Ende der Leitung. Auf der Trommel blieb genau eine unbenutzte Ader.',
    teile:[
      ['Kabelbock, Holzkeile und eiserne Wangen',7.5,60.5,-1,0,270,3,3,.28],
      ['Haspel, Achse Ost–West, ein blankes gelbes Ende',7.5,60.5,-1,.28,270,1.72,2.94,1.72],
    ]
  },
  {
    haus:'Speisewagen',ersetzt:'Theke',beruf:'Speisewagenschaffner',auflage:'E12',
    handlung:'Er hat für zwei aufgedeckt und eine Suppe gleich ins Glas gefüllt. Der Deckel wartet auf den zweiten Gast.',
    teile:[
      ['Buffet, Taillengriff aus Messing, Westende frei für Rechnung',78,119.5,0,0,180,4,1,.72],
      ['Rechnungsbrett, westliche Kassenschublade',76.53,119.5,0,.72,270,1,1.06,.28],
      ['Tellerpaar, zwei Tassen und nur ein Löffel',77.86,119.5,0,.72,180,1.28,.64,.04],
      ['Einmachglas, Gummiring lose, Dampf am Rand',79.48,119.5,0,.72,180,.34,.34,.28],
    ]
  },
  {
    haus:'Pförtnerloge',ersetzt:'Kasse',beruf:'Pförtner',auflage:'F01',
    handlung:'Er notierte den Besucher. Beim dritten Schlag aus dem Schacht drückte er die Feder durch die zweite Spalte.',
    teile:[
      ['Schalterkasten, matte Scheibe unter der Besucherliste',-11.5,22.5,0,0,90,3,3,.99],
      ['Besucherbuchpult, Tintenfleck im Filz',-11,22,0,.99,90,1.9,1.92,.51],
      ['Doppelglocke, ein und zwei Punkte auf der Legende',-12.5,23.5,0,.99,90,.74,.5,.5],
    ]
  },
  {
    haus:'Senns Küche',ersetzt:'Küchentisch',beruf:'Schneiderin',auflage:'G05',
    handlung:'Marta saß über dem Hemd. Als das Band anlief, stellte sie Emils Suppenglas auf das halbfertige Knopfloch.',
    teile:[
      ['Klapptisch, lackiertes Wachstuch, vier Brandringe',180,46.5,0,0,180,4,3,.73],
      ['Bandablage, aus Obstkiste, Platz für die Spule',180,47.5,0,.73,180,1.3,1,.27],
      ['Hemdfront, festgesteckt, Manschette halb gewendet',179,46,0,.73,90,1.3,1.25,.025],
      ['Suppenglas, geschlossener Deckel mit verbogener Lasche',179.1,46,0,.755,0,.23,.23,.24],
    ]
  },
  {
    haus:'Nähschule',ersetzt:'Tafeln',beruf:'Handarbeitslehrerin',auflage:'G09',
    handlung:'Sie hat zwei Kreuzstiche vorgemacht. Beim dritten hat jemand den weißen Faden durch die Tafel gezogen.',
    teile:[
      ['Lehrschrank, Westende als flache Ablage für Kammhülle',152,74,0,0,0,8,2,2],
      ['Übungstafel, eine Naht in zwanzigfacher Vergrößerung',152,72.7,0,0,0,8,.6,2],
      ['Fadenkreuze, zwei glatt und eines schief gespannt',152,72.32,0,1.1,0,4,.16,.68],
      ['Spulenkasten, Kreidemehl in den Rillen',152,72.2,0,0,0,8,.4,.86],
    ]
  }
] as const satisfies readonly Satz[];

// E11 liegt auf freiem Boden. Die Sitzbank wurde abgebaut. Nur ihr Abdruck
// und eine unter der Schiene eingeklemmte Schlaufe bleiben. Keine Kollision.
// Fundmodell und Knopf in fundeview belassen, nach Entnahme nur Fäden.
export const sitzspur=[
  ['Sitzschiene links, vier leere Schraublöcher',82,120.45,0,0,270,.07,1.5,.004],
  ['Sitzschiene rechts, eingerissenes Polsterband',82,121.55,0,0,270,.07,1.5,.004],
  ['Sitznummer 12 im hellen Rechteck, Fäden bis zum Knopf',82,121,0,0,270,1,1.5,.003],
] as const satisfies readonly Teil2[];
