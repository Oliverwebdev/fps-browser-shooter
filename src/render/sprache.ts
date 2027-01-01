/** Language of the signs inside the world. Every sign registers its own painter, so switching DE/EN repaints them on the spot. */
export type Sprache = 'de' | 'en';
let jetzt: Sprache = 'de'; const maler: (() => void)[] = [];
/** German sign text to English. Names of people, districts and weapons stay as they are. */
export const WELT_EN: Record<string, string> = {
  POSTAMT: 'POST OFFICE', 'HOTEL MORGEN': 'HOTEL MORGEN', TABAKLADEN: 'TOBACCONIST', LICHTSPIELHAUS: 'PICTURE HOUSE', POSTPLATZ: 'POST SQUARE', WIEGEHÄUSCHEN: 'WEIGH HOUSE', KOKSLAGER: 'COKE SHED', SPULENHALLE: 'COIL HALL', KRAFTWERK: 'POWER STATION', LEITSTAND: 'CONTROL ROOM', ASCHEHAUS: 'ASH HOUSE', KESSELPLATZ: 'BOILER SQUARE', TRINKHALLE: 'PUMP ROOM', WÄSCHEHAUS: 'LAUNDRY', 'SAAL DER QUELLEN': 'HALL OF SPRINGS', VOLKSBAD: 'PUBLIC BATHS', ATEMKUR: 'INHALATION CLINIC', SALZLAGER: 'SALT STORE', WÄSCHEBLEICHE: 'BLEACHING GREEN', FISCHAUKTION: 'FISH AUCTION', MARKTAMT: 'MARKET OFFICE', FISCHMARKT: 'FISH MARKET', WESTSCHALTER: 'WEST TICKET OFFICE', OSTSCHALTER: 'EAST TICKET OFFICE', FUNDBÜRO: 'LOST PROPERTY', PAKETBAHNHOF: 'PARCEL DEPOT', WAGENWÄSCHE: 'CARRIAGE WASH', SPEISEWAGEN: 'DINING CAR', UNTERFÜHRUNG: 'UNDERPASS', GLEISHOF: 'RAIL YARD', PFÖRTNERLOGE: 'GATEHOUSE', KORBHAUS: 'CAGE HOUSE', LAMPENSTUBE: 'LAMP ROOM', STEINSÄGE: 'STONECUTTING MILL', BRECHER: 'CRUSHER', SEILHAUS: 'WINDING HOUSE', 'SCHLEUSE 1': 'AIRLOCK 1', KORBPLATZ: 'CAGE SQUARE', FLICKEREI: 'MENDING SHOP', GARNHANDLUNG: 'YARN SHOP', 'SENNS KÜCHE': "SENN'S KITCHEN", FÄRBEREI: 'DYE WORKS', NÄHSCHULE: 'SEWING SCHOOL', KONFEKTION: 'GARMENT WORKS', SPEDITION: 'HAULAGE', BALLENPLATZ: 'BALE YARD',
  UMSPANNWERK: 'SUBSTATION', WAFFENMEISTEREI: 'ARMOURY', HAUPTSICHERUNG: 'MAIN FUSE', FAHRKARTEN: 'TICKETS', ENTWERTER: 'TICKET PUNCH', 'PATRONENFACH · P 58': 'AMMUNITION · P 58', 'AUSGABE 01': 'HATCH 01', DIENSTVERGÜNSTIGUNG: 'STAFF BENEFIT', MARKEN: 'COUPONS', AUSGABE: 'DISPENSE', 'WERKSTATT 3': 'WORKSHOP 3', 'GEPRÜFT 10/69': 'TESTED 10/69', EMPFANGEN: 'RECEIVED',
  BAHNHOF: 'STATION', 'GASTHAUS ZUR LETZTEN SCHICHT': 'THE LAST SHIFT INN', KAUFHAUS: 'DEPARTMENT STORE', APOTHEKE: 'PHARMACY',
};
export const weltsprache = () => jetzt;
/** Text for a sign in the current language. Mixed-case input stays mixed case. */
export function wort(de: string): string { return jetzt === 'de' ? de : ortEn(de); }
export function ortEn(de: string): string { const en = WELT_EN[de.toUpperCase()]; if (!en) return de; return de === de.toUpperCase() ? en : en.toLowerCase().replace(/(^|[\s.])(\p{L})/gu, (m) => m.toUpperCase()).replace(/ Of /g, ' of '); }
/** Paint now and again after every language change. */
export function bemalen(f: () => void) { maler.push(f); f(); }
export function setzeSprache(l: Sprache) { if (l === jetzt) return; jetzt = l; for (const f of maler) f(); }
