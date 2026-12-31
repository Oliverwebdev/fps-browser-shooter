import type { Stil } from './massen';
import type { Rect, Seite, stadt } from './plan';

// Für begehbare Häuser statt des pauschalen 'putz' in fahlstegview.BAUTEN.
// Die Stoffe der Flächen bleiben erhalten. Die Familie bestimmt den Aufbau.
export const familie = {
  Ockerputz:'putz', Lärchenholz:'holz', 'Grüne Emaille':'klinker', 'Roter Samt':'putz',
  Schiefer:'werk', Backstein:'ziegel', Kupfer:'werk', 'Schwarzer Klinker':'klinker',
  Drahtglas:'werk', Beton:'werk', Quarz:'putz', Mintputz:'putz', Marmor:'putz',
  Glasbausteine:'klinker', Zink:'werk', Wellblech:'werk', 'Blauer Klinker':'klinker',
  Sandstein:'putz', Messing:'ziegel', Eiche:'holz', Dachpappe:'werk', Stahlblech:'werk',
  Weinrot:'werk', Rost:'werk', Eisen:'werk', Fliederputz:'putz', Klinker:'klinker',
  Mosaik:'klinker', Ziegel:'ziegel', Kalk:'putz',
} as const satisfies Record<typeof stadt.haeuser[number][3],Stil>;

// Meter ab Außenhaut. Keine neuen Solids. Innenkante der Laibung bleibt
// bündig am 2-m-Loch, Falz in der Wand. Fensterbank nur unter Glas.
// Gesims oben bündig je 4 m, Dach ab Traufe, Eckverband links/rechts versetzt.
// Fallrohr ab 0.18 m über Grund bis Rinne. Schellenabstand ab erster bei 0.45.
interface Profil {
  sockel: readonly [höhe:number, vor:number, stoff:string];
  laibung: readonly [breite:number, falz:number, vor:number, stoff:string];
  eckverband: readonly [breite:number, schichthöhe:number, versatz:number, vor:number, stoff:string];
  gesims: readonly [höhe:number, vor:number, stoff:string];
  dachueberstand: readonly [ausladung:number, stirnhöhe:number, stoff:string];
  fallrohr: readonly [durchmesser:number, luft:number, schellenabstand:number, stoff:string];
}
export const profile = {
  putz:{
    sockel:[.76,.055,'Granit, Salzsaum'],laibung:[.16,.19,.055,'Kalkstein'],
    eckverband:[.46,.32,.13,.06,'Bossen, Kante gebrochen'],gesims:[.23,.19,'Stuck mit Tropfnase'],
    dachueberstand:[.48,.16,'Zink auf Holz'],fallrohr:[.10,.055,1.8,'Zink, matte Lötnaht']
  },
  ziegel:{
    sockel:[.56,.04,'Hartbrand'],laibung:[.24,.24,.055,'Rollschicht'],
    eckverband:[.37,.15,.12,.04,'Binder'],gesims:[.30,.23,'drei auskragende Reihen'],
    dachueberstand:[.34,.12,'Schiefer'],fallrohr:[.11,.05,2,'Gusseisen mit Muffen']
  },
  klinker:{
    sockel:[.88,.045,'schwarze Glasur'],laibung:[.125,.17,.035,'Formstein'],
    eckverband:[.25,.25,.06,.035,'gerundeter Eckstein'],gesims:[.16,.14,'Keramikband'],
    dachueberstand:[.22,.11,'Kupferfalz'],fallrohr:[.09,.05,1.6,'Kupfer mit Grünspan']
  },
  holz:{
    sockel:[.62,.07,'Bruchstein'],laibung:[.19,.14,.075,'Bretter, helle Schnittkante'],
    eckverband:[.22,.38,.04,.08,'überblattete Bohlen'],gesims:[.27,.22,'Balkenköpfe'],
    dachueberstand:[.82,.21,'sichtbare Sparren'],fallrohr:[.10,.07,1.5,'braun lackiertes Blech']
  },
  werk:{
    sockel:[1.04,.07,'Stampfbeton'],laibung:[.12,.28,.065,'Stahlwinkel'],
    eckverband:[.32,.8,0,.065,'genietete Stütze'],gesims:[.36,.18,'U-Profil'],
    dachueberstand:[.56,.09,'Wellblech'],fallrohr:[.14,.07,2.4,'schwarzer Stahl']
  }
} as const satisfies Record<Stil,Profil>;

// Absolute Laufkoordinate x an S/N, n an W/O. Pro freier Front ein Rohr.
// Löcher aller Etagen UND generierte Fenster, anstoßende Dächer, Stege,
// Schilder und Einstiege als Intervalle übergeben. Eckbreite inkl. Versatz.
// Bei Brandwand die ganze Front sperren, auch Dach und Gesims abschneiden.
export function rohr(r:Rect,seite:Seite,stil:Stil,gesperrt:readonly (readonly [number,number])[]){
  const p=profile[stil], i=seite==='S'||seite==='N'?0:1;
  const rand=p.eckverband[0]+p.eckverband[2]+.18;
  const abstand=p.laibung[0]+p.fallrohr[0]/2+.10;
  for(let d=rand;d<=rand+2;d+=.25){
    for(const m of [r[i]+d,r[i+2]!-d]){
      if(m>=r[i]+rand && m<=r[i+2]!-rand && gesperrt.every(([a,b])=>m<a-abstand||m>b+abstand)) return m;
    }
  }
  return null;
}

// Tor AD. n=47 ist der Auflauf auf die Bodenplatten. Die reale Mauer
// beginnt bei 48. Federpaket dort teilweise einlassen, Teller maximal
// 18 cm vor der Wand. Keine meterweit durchlaufbaren Puffer. A12 ersetzt
// hier das Schuhspur-Decal. Alle Bodenstreifen flach auf Schnee projizieren.
type Teil = readonly [name:string,grund:Rect,unterkante:number,höhe:number];
export const prellbock = {
  tor:'AD', mitte:[64,47], etage:0,
  relief:[
    ['Rückplatte, Nieten',[62.55,47.96,65.45,48],.12,1.14],
    ['Eichenbohle, heller Bruch rechts',[62.4,47.91,65.6,47.96],.66,.44],
    ...[63.25,64.75].flatMap((x):Teil[]=>[
      ['Feder aus Flachstahl',[x-.12,47.86,x+.12,47.91],.78,.22],
      ['Teller, blank gerieben',[x-.20,47.82,x+.20,47.86],.69,.40],
    ])
  ] satisfies Teil[],
  platten:[[63,47,63.5,48],[64.5,47,65,48]] satisfies Rect[],
  schienen:[[63.217,42,63.283,47.85],[64.717,42,64.783,47.85]] satisfies Rect[],
  // [x,n] von der geschobenen Kofferrille bis zur jeweiligen Schwelle.
  schrammen:[[[63.88,44],[63.2,44.3],[61,44.52],[53.5,44.52],[52,47.95]],
             [[64.12,44],[64.8,44.3],[67,44.52],[74.5,44.52],[76,47.95]]],
  rille:{breite:.065,rand:.018,grund:'nasses Pflaster',randstoff:'aufgeworfener grauer Schnee'},
  zeiger:[[52,48],[76,48]], // über Sturz bei Strom um 90° hochklappen
} as const;
