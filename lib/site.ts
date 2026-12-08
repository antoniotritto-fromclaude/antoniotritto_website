// Indirizzo ufficiale (canonico) del sito. Se in futuro si preferisse la
// versione senza "www", basta cambiare questa riga (e allineare il
// reindirizzamento su Cloudflare).
export const SITE_URL = 'https://www.antoniotritto.com';

// Immagine di anteprima usata quando una pagina viene condivisa (WhatsApp,
// LinkedIn, Facebook...). Le pagine che definiscono un proprio "openGraph"
// devono richiamarla, altrimenti l'anteprima resta senza immagine.
export const OG_IMAGES = [
  {
    url: '/images/og-antonio-tritto.jpg',
    width: 1200,
    height: 630,
    alt: 'Antonio Tritto - Private Banker',
  },
];
