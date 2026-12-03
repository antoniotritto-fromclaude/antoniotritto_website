/**
 * Google Apps Script per il foglio "Indice del benessere finanziario".
 *
 * Riceve i contatti inviati dal sito (funzione Cloudflare
 * /api/benessere-finanziario), li aggiunge come nuova riga nel foglio e
 * invia alla persona il report via email: punteggio, giudizio, le 6 aree e
 * le domande con le risposte date (senza punteggi).
 * L'email parte dal tuo account Google (limite Gmail: circa 100 al giorno).
 *
 * Installazione (una volta sola):
 * 1. Apri il foglio Google → Estensioni → Apps Script.
 * 2. Sostituisci tutto il codice con questo file e salva.
 * 3. (Facoltativo) Impostazioni progetto → Proprietà script → aggiungi
 *    SECRET con una parola segreta, e la stessa parola in Cloudflare come
 *    variabile GOOGLE_SHEETS_SECRET.
 * 4. La prima volta Google chiederà di autorizzare lo script a inviare
 *    email per tuo conto: accetta (è il tuo script, sul tuo account).
 * 5. Esegui il deployment → Gestisci deployment → modifica quello esistente
 *    → Versione: "Nuova versione" → Esegui il deployment.
 *    (Così l'indirizzo …/exec resta lo stesso.)
 *    Se crei un deployment nuovo: tipo "App web", Esegui come "Me",
 *    Accesso "Chiunque", poi copia l'URL in Cloudflare nella variabile
 *    GOOGLE_SHEETS_WEBHOOK_URL.
 */

var NOME_FOGLIO = 'Contatti quiz';
var INVIA_REPORT = true; // metti false per non inviare l'email automatica
var MITTENTE = 'Antonio Tritto';
var RISPONDI_A = 'antoniotritto@gmail.com';
var CALENDLY = 'https://calendly.com/antoniotritto/appuntamento';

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
      .concat(['Fonte', 'Report inviato']);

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
      .concat([dati.fonte || ''])
      .concat(['']);

    foglio.appendRow(riga);
    var ultimaRiga = foglio.getLastRow();

    if (INVIA_REPORT && dati.email) {
      try {
        inviaReport(dati);
        foglio.getRange(ultimaRiga, intestazioni.length).setValue('Sì');
      } catch (errEmail) {
        // Il contatto è comunque salvato: segnaliamo solo l'email non partita.
        foglio.getRange(ultimaRiga, intestazioni.length).setValue('Errore: ' + errEmail);
      }
    }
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

function esc(t) {
  return String(t == null ? '' : t)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function inviaReport(dati) {
  var aree = dati.areaScores || {};
  var risposte = dati.risposte || {};
  var navy = '#0a1128';
  var ambra = '#f59e0b';

  var righeAree = AREE.map(function (a) {
    var v = Number(aree[a[0]]) || 0;
    var blocchi = '';
    for (var i = 0; i < 5; i++) {
      blocchi += '<span style="display:inline-block;width:22px;height:10px;margin-right:3px;border-radius:2px;background:' +
        (i < v ? ambra : '#e5e7eb') + '"></span>';
    }
    return '<tr><td style="padding:6px 12px 6px 0;color:' + navy + '">' + esc(a[1]) + '</td><td style="padding:6px 0">' +
      blocchi + '</td><td style="padding:6px 0 6px 10px;color:' + navy + ';font-weight:bold">' + v + '/5</td></tr>';
  }).join('');

  var n = 0;
  var righeRisposte = Object.keys(risposte).map(function (domanda) {
    n++;
    return '<tr><td style="padding:10px 0;border-bottom:1px solid #eee;vertical-align:top;width:28px;color:' + ambra +
      ';font-weight:bold">' + n + '.</td><td style="padding:10px 0;border-bottom:1px solid #eee"><div style="color:' + navy +
      ';font-weight:bold">' + esc(domanda) + '</div><div style="color:#4b5563;margin-top:4px">' + esc(risposte[domanda]) +
      '</div></td></tr>';
  }).join('');

  var html =
    '<div style="font-family:Arial,Helvetica,sans-serif;max-width:620px;margin:0 auto;color:#374151;line-height:1.5">' +
      '<div style="background:' + navy + ';padding:24px 28px;color:#fff">' +
        '<div style="font-size:22px;letter-spacing:-0.5px"><span style="font-weight:300">ANTONIO</span><b>TRITTO</b></div>' +
        '<div style="font-size:10px;letter-spacing:3px;color:' + ambra + ';font-weight:bold">PRIVATE BANKER</div>' +
      '</div>' +
      '<div style="padding:28px">' +
        '<p>Ciao ' + esc(dati.nome) + ',</p>' +
        '<p>grazie per aver completato il test. Ecco il report del tuo <b>Indice del benessere finanziario</b>.</p>' +
        '<div style="text-align:center;margin:28px 0;padding:24px;background:#f8f9fa;border-radius:8px">' +
          '<div style="font-size:48px;font-weight:bold;color:' + navy + '">' + esc(dati.totalScore) +
            '<span style="font-size:20px;color:#9ca3af">/100</span></div>' +
          '<div style="display:inline-block;margin-top:8px;padding:6px 16px;border-radius:20px;background:' + ambra + ';color:' + navy +
            ';font-weight:bold;text-transform:uppercase;font-size:13px">' + esc(dati.verdict) + '</div>' +
          '<p style="margin:16px 0 0">' + esc(dati.messaggioVerdetto) + '</p>' +
        '</div>' +
        '<h3 style="color:' + navy + ';text-transform:uppercase;margin:28px 0 12px">Le 6 aree</h3>' +
        '<table style="border-collapse:collapse">' + righeAree + '</table>' +
        '<h3 style="color:' + navy + ';text-transform:uppercase;margin:28px 0 12px">Le tue risposte</h3>' +
        '<table style="border-collapse:collapse;width:100%">' + righeRisposte + '</table>' +
        '<div style="text-align:center;margin:32px 0 8px">' +
          '<p>Vuoi capire come migliorare il tuo punteggio? Il primo colloquio è gratuito.</p>' +
          '<a href="' + CALENDLY + '" style="display:inline-block;background:' + ambra + ';color:' + navy +
            ';padding:14px 28px;border-radius:6px;font-weight:bold;text-decoration:none">Prenota il primo colloquio</a>' +
        '</div>' +
        '<p style="font-size:12px;color:#9ca3af;margin-top:32px">Il test è un\'autovalutazione a scopo indicativo e non ' +
          'costituisce consulenza finanziaria. Hai ricevuto questa email perché l\'hai richiesta compilando il test su ' +
          'antoniotritto.com. Informativa privacy: https://www.antoniotritto.com/privacy-policy</p>' +
      '</div>' +
    '</div>';

  MailApp.sendEmail({
    to: dati.email,
    subject: 'Il tuo Indice del benessere finanziario: ' + dati.totalScore + '/100',
    htmlBody: html,
    name: MITTENTE,
    replyTo: RISPONDI_A,
  });
}
