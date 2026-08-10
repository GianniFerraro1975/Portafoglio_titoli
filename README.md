# Portafoglio Live

App locale per registrare acquisti e vendite e seguire il valore del portafoglio con quotazioni Finnhub.

## Avvio nel browser

1. Fai doppio clic su `avvia-app.cmd`.
2. Il browser predefinito si aprirà su `http://localhost:4173`.
3. Lascia aperta la finestra del server durante l'uso dell'app.
4. Crea una API key gratuita su Finnhub e salvala nell'app.

In alternativa, con Node.js 18 o successivo installato, esegui `npm start` dalla cartella dell'app e apri `http://localhost:4173` in qualunque browser.

I movimenti e la chiave API sono conservati solo nel browser locale. Le quotazioni vengono aggiornate all'avvio, su richiesta e ogni 60 secondi. I dati gratuiti possono essere ritardati a seconda del mercato e del piano del provider.

## Pubblicazione Vercel

Il progetto include la funzione serverless `api/quote.js` e la configurazione `vercel.json`. La chiave Finnhub non è inclusa nel codice né nelle variabili del server: viene conservata nel browser di ciascun dispositivo.
