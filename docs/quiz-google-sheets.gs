/**
 * Google Apps Script per il foglio "Indice del benessere finanziario".
 *
 * Riceve i contatti inviati dal sito (funzione Cloudflare
 * /api/benessere-finanziario) e li aggiunge come nuova riga nel foglio.
 *
 * Installazione (una volta sola):
 * 1. Apri il foglio Google → Estensioni → Apps Script.
 * 2. Sostituisci tutto il codice con questo file e salva.
 * 3. (Facoltativo) Impostazioni progetto → Proprietà script → aggiungi
 *    SECRET con una parola segreta, e la stessa parola in Cloudflare come
 *    variabile GOOGLE_SHEETS_SECRET.
 * 4. Esegui il deployment → Gestisci deployment → modifica quello esistente
 *    → Versione: "Nuova versione" → Esegui il deployment.
 *    (Così l'indirizzo …/exec resta lo stesso.)
 *    Se crei un deployment nuovo: tipo "App web", Esegui come "Me",
 *    Accesso "Chiunque", poi copia l'URL in Cloudflare nella variabile
 *    GOOGLE_SHEETS_WEBHOOK_URL.
 */

var NOME_FOGLIO = 'Contatti quiz';

var AREE = [
  ['previdenza', 'Previdenza'],
  ['fiscale', 'Ottimizzazione fiscale'],
  ['immobiliare', 'Immobiliare'],
  ['investimenti', 'Investimenti'],
  ['protezione', 'Protezione patrimoniale'],
  ['successione', 'Passaggio generazionale'],
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var dati = JSON.parse(e.postData.contents);

    var segreto = PropertiesService.getScriptProperties().getProperty('SECRET');
    if (segreto && dati.secret !== segreto) {
      return json({ ok: false, errore: 'non autorizzato' });
    }

    var foglio = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(NOME_FOGLIO)
      || SpreadsheetApp.getActiveSpreadsheet().insertSheet(NOME_FOGLIO);

    var risposte = dati.risposte || {};
    var domande = Object.keys(risposte);

    var intestazioni = ['Data e ora', 'Nome', 'Cognome', 'Email', 'Punteggio /100', 'Verdetto']
      .concat(AREE.map(function (a) { return a[1] + ' /5'; }))
      .concat(['Consenso comunicazioni'])
      .concat(domande)
      .concat(['Fonte']);

    if (foglio.getLastRow() === 0) {
      foglio.appendRow(intestazioni);
      foglio.getRange(1, 1, 1, intestazioni.length).setFontWeight('bold').setBackground('#0a1128').setFontColor('#ffffff');
      foglio.setFrozenRows(1);
    }

    var aree = dati.areaScores || {};
    var riga = [
      dati.dataOra ? new Date(dati.dataOra) : new Date(),
      dati.nome || '',
      dati.cognome || '',
      dati.email || '',
      dati.totalScore,
      dati.verdict || '',
    ]
      .concat(AREE.map(function (a) { return aree[a[0]]; }))
      .concat([dati.consensoMarketing ? 'Sì' : 'No'])
      .concat(domande.map(function (d) { return risposte[d]; }))
      .concat([dati.fonte || '']);

    foglio.appendRow(riga);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, errore: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
