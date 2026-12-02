"use strict";
// © 2026 Stefan R. – Alle Rechte vorbehalten.
// =====================================================
//  DATEN – alles bleibt im Browser auf diesem PC (localStorage).
//  Nichts wird ins Internet geschickt. Sicherung: Einstellungen → Daten speichern / laden.
// =====================================================

const VERSION = "5.3";
// Versions-Verlauf (Klick auf die Version im Kopf) – neueste zuerst, bei jeder neuen Version oben ergänzen
const VERLAUF = [
  ["5.3", "Reparatur: „Kunde anrufen“ entfernt"],
  ["5.2", "Abholzeit: Mo–Fr 8–15 Uhr"],
  ["5.1", "Kopier-Knöpfe in einer Reihe: rot, nach dem Kopieren grau"],
  ["5.0", "Knopf „Anzeigen“ neben der Fawis öffnet die Artikelseite im Online-Shop"],
  ["4.9", "Versand wählbar: Paket oder Euro-Palette (alle Gewichtsangaben entfernt)"],
  ["4.8", "Gewicht je Artikel, Gesamtgewicht automatisch, über 20 kg Euro-Palette statt Paket"],
  ["4.7", "E-Mail-Adresse, Betreff und Text einzeln kopieren (statt „E-Mail in Outlook öffnen“)"],
  ["4.6", "Klick auf die Version zeigt den Versions-Verlauf"],
  ["4.5", "Retouren-Betreff ohne Kundennummer"],
  ["4.4", "Ablauf der Retoure je Lieferant"],
  ["4.3", "Retoure: Art.-Nr. Lieferant und EAN je Artikel, „Fawis“ statt „unsere Artikelnummer“"],
  ["4.2", "Reparaturnummer erzeugen"],
  ["4.1", "Sicherungs-Erinnerung, automatische Sicherung, Auswertung"],
  ["4.0", "Auftragsnr. des Lieferanten"],
  ["3.9", "Kennwort mind. 4 Zeichen"],
  ["3.8", "Verschlüsselung mit Kennwort"],
  ["3.7", "Retourennummer ist die Nummer (kein R-Kürzel mehr)"],
  ["3.6", "Benutzer/Kennwort fürs Portal"],
  ["3.5", "Alle Daten löschen"],
  ["3.4", "Meldeweg Portal beim Lieferanten"],
  ["3.3", "Aufräumen (alte erledigte Vorgänge löschen)"],
  ["3.2", "PDF-Dokumente an Retouren/Reparaturen"],
  ["3.1", "Strich in der Reparaturnummer tippbar"],
  ["3.0", "Löschen direkt in der Übersicht"],
  ["2.9", "Reparaturnummer ist die Nummer (kein RP-Kürzel mehr)"],
  ["2.8", "Reparaturnummer"],
  ["2.7", "Drucken von Abhol-/Begleitschein und Aufklebern entfernt"],
  ["2.6", "Reparatur: Gerät mit Art.-Nr./EAN, ohne Kassenbon/Abrechnung/Kostenlimit"],
  ["2.5", "Retoure: Retourennummer statt Kunde"],
  ["2.4", "CC beim Lieferanten entfernt"],
  ["2.3", "„Auf dem Handy öffnen“ und „Vorführen“ entfernt"],
  ["2.2", "Firma/Name/Telefon/E-Mail/Abholadresse aus den Einstellungen entfernt"],
  ["2.1", "Copyright"],
  ["2.0", "Artikel-Reklamation heißt jetzt Retoure"],
  ["1.9", "Aktualisieren-Knopf"],
  ["1.8", "Kunde benachrichtigen entfernt"],
  ["1.7", "Kundenbeleg entfernt"],
  ["1.6", "QR-Code in den Einstellungen"],
  ["1.5", "Link unten"],
  ["1.4", "Handy-Ansicht, Beispieldaten, App-Symbol"],
  ["1.3", "Neues Logo + Versionsanzeige"],
  ["1.2", "Name Retourix"],
  ["1.1", "Zwei Arten"],
  ["1.0", "Erste Version"],
];
const SPEICHER = "reklamation-daten-v1";

// Zwei Arten: Retoure (Ware zurück an den Lieferanten) und Kunden-Reparaturauftrag (Gerät geht zur Reparatur und zurück zum Kunden)
const ARTEN = {
  artikel:   { name: "Retoure",             kurz: "Retoure",   icon: "📦" },
  reparatur: { name: "Kunden-Reparatur",    kurz: "Reparatur", icon: "🔧" },
};
// Alle Status (Farbe für die Anzeige)
const STATUS = [
  { id: "neu",        name: "Neu",                          icon: "🆕", farbe: "#6b7280" },
  { id: "gemeldet",   name: "Beim Lieferanten gemeldet",    icon: "✉️", farbe: "#2563eb" },
  { id: "abholung",   name: "Abholung geplant",             icon: "📅", farbe: "#7c3aed" },
  { id: "abgeholt",   name: "Abgeholt",                     icon: "🚚", farbe: "#d97706" },
  { id: "kva",        name: "Kosten­voranschlag",       icon: "🧾", farbe: "#db2777" },
  { id: "zurueck",    name: "Zurück im Markt",              icon: "📥", farbe: "#0891b2" },
  { id: "kunde_info", name: "Kunde benachrichtigt",         icon: "📞", farbe: "#4f46e5" },   // nur noch für alte Einträge
  { id: "gutschrift", name: "Gutschrift / Ersatz erhalten", icon: "💶", farbe: "#059669" },
  { id: "ausgegeben", name: "An Kunden ausgegeben",         icon: "🤝", farbe: "#047857" },
  { id: "erledigt",   name: "Erledigt",                     icon: "✅", farbe: "#047857" },
  { id: "abgelehnt",  name: "Abgelehnt",                    icon: "⛔", farbe: "#dc2626" },
];
// Ablauf je Art (Reihenfolge der Schritte)
const ABLAUF = {
  artikel:   ["neu", "gemeldet", "abholung", "abgeholt", "gutschrift", "erledigt"],
  reparatur: ["neu", "gemeldet", "abholung", "abgeholt", "kva", "zurueck", "ausgegeben"],
};
const FERTIG = ["erledigt", "abgelehnt", "ausgegeben"];
const istOffen = r => !FERTIG.includes(r.status);

// Platzhalter für die E-Mail-Vorlagen
const PLATZHALTER = [
  ["{nummer}", "Retouren- bzw. Reparaturnummer"], ["{datum}", "Datum der Reklamation"], ["{kundennummer}", "Unsere Kundennummer beim Lieferanten"],
  ["{anrede}", "Anrede (Sehr geehrte Frau …/Herr … oder Damen und Herren)"], ["{positionen}", "Liste aller Artikel mit Menge"],
  ["{lieferschein}", "Lieferschein-/Rechnungsnummer"], ["{fehler}", "Fehlerbeschreibung"], ["{versand}", "Anzahl und Versandart, z. B. 2 Pakete oder 1 Euro-Palette"], ["{pakete}", "Anzahl (Pakete/Paletten)"],
  ["{abholhinweis}", "Abholzeiten / Hinweise"],
  ["{geraet}", "Reparatur: Gerätebezeichnung"], ["{artikelnummer}", "Reparatur: Fawis-Nummer"], ["{lieferantenartikelnr}", "Reparatur: Artikelnummer des Lieferanten"],
  ["{ean}", "Reparatur: EAN"], ["{seriennummer}", "Reparatur: Seriennummer"], ["{kaufdatum}", "Reparatur: Kaufdatum"],
  ["{zubehoer}", "Reparatur: mitgegebenes Zubehör"], ["{kundenname}", "Name des Kunden (nur wenn du ihn mitschicken willst)"],
];

const STANDARD_BETREFF = "Reklamation {nummer}";
const ALTER_BETREFF = "Reklamation {nummer} – Kd.-Nr. {kundennummer}";   // bis 4.4
const STANDARD_TEXT = `{anrede},

hiermit melden wir folgende Reklamation an:

Retourennummer: {nummer}
Unsere Kundennummer: {kundennummer}
Lieferschein / Rechnung: {lieferschein}

Artikel:
{positionen}

Fehlerbeschreibung:
{fehler}

Die Ware steht bei uns zur Abholung bereit ({versand}).
{abholhinweis}

Bitte bestätigen Sie uns die Reklamation und teilen Sie uns den Abholtermin mit.

Mit freundlichen Grüßen`;

const STANDARD_REP_BETREFF = "Reparaturauftrag {nummer} – Kd.-Nr. {kundennummer}";
const STANDARD_REP_TEXT = `{anrede},

wir senden Ihnen folgendes Kundengerät zur Reparatur:

Reparaturnummer: {nummer}
Unsere Kundennummer: {kundennummer}

Gerät: {geraet}
Unsere Artikelnummer: {artikelnummer}
Ihre Artikelnummer: {lieferantenartikelnr}
EAN: {ean}
Seriennummer: {seriennummer}
Kaufdatum: {kaufdatum}
Mitgegebenes Zubehör: {zubehoer}

Fehlerbeschreibung:
{fehler}

Das Gerät steht bei uns zur Abholung bereit ({versand}).
{abholhinweis}

Falls die Reparatur kostenpflichtig ist, senden Sie uns bitte vorher einen Kostenvoranschlag.
Bitte senden Sie das Gerät nach der Reparatur an uns zurück und geben Sie dabei unsere Reparaturnummer {nummer} an.

Mit freundlichen Grüßen`;

function leererStand() {
  return {
    version: 1, zaehler: {},   // Jahr -> laufende Nummer
    einstellungen: { abholhinweis: "", artikelLink: "", erinnerungTage: 7, reparaturTage: 21 },
    lieferanten: [], reklamationen: [],
  };
}
let stand = leererStand();

const standAus = d => {
  const s = { ...leererStand(), ...d, einstellungen: { ...leererStand().einstellungen, ...(d.einstellungen || {}) } };
  for (const l of s.lieferanten) if (l.betreff === ALTER_BETREFF) l.betreff = STANDARD_BETREFF;   // gespeicherter alter Standard -> neuer (eigene Betreffe bleiben)
  // gespeicherte Vorlagen: Paket-Angabe -> Paket oder Euro-Palette, Gewicht entfällt (ab 4.9)
  for (const l of s.lieferanten) for (const k of ["vorlage", "vorlageReparatur"]) if (l[k]) l[k] = l[k].replace(/,?[ \t]*(Gesamtgewicht|Gewicht)?:?[ \t]*(ca\.)?[ \t]*\{gewicht\}([ \t]*kg)?/g, "").replace("({pakete} Paket(e))", "({versand})");
  // Abholzeit umgestellt (ab 5.2) – auch dort, wo sie schon gespeichert ist
  for (const x of [s.einstellungen, ...s.lieferanten]) if (x.abholhinweis) x.abholhinweis = x.abholhinweis.replace("Mo–Fr 7–15 Uhr an Tor 3", "Mo–Fr 8–15 Uhr");
  for (const l of s.lieferanten) for (const k of ["vorlage", "vorlageReparatur"]) if (l[k]) l[k] = l[k].replace("Mo–Fr 7–15 Uhr an Tor 3", "Mo–Fr 8–15 Uhr");
  return s;
};
function lade() {
  try {
    const d = JSON.parse(localStorage.getItem(SPEICHER) || "null");
    if (d && typeof d === "object") stand = standAus(d);
  } catch (e) { /* kaputt -> leer anfangen */ }
}
function speichere() {
  if (typeof autoSicherungPlanen === "function") autoSicherungPlanen();   // automatische Sicherung (sicherung.js)
  if (verschluesselt()) { tresorSchreiben(); return true; }   // verschlüsselt -> nur in den Tresor (krypto.js)
  try { localStorage.setItem(SPEICHER, JSON.stringify(stand)); return true; }
  catch (e) { meldung("⚠️ Speichern ging nicht – ist der Speicher voll?", "fehler"); return false; }
}

const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const lieferant = id => stand.lieferanten.find(l => l.id === id) || null;
const reklamation = id => stand.reklamationen.find(r => r.id === id) || null;
const statusInfo = id => STATUS.find(s => s.id === id) || STATUS[0];
