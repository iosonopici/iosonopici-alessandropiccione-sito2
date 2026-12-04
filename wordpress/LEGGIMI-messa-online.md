# Messa online — alessandropiccione.net v2

## Cosa incollare e dove

| File | Dove va |
|---|---|
| `00-ip-global.css` | Aspetto → Personalizza → CSS aggiuntivo (sostituisce tutto il vecchio) |
| `da-incollare/1-home.html` | Pagina **Home** → un blocco "HTML personalizzato" |
| `da-incollare/2-cosa-faccio.html` | Pagina **Cosa faccio** (indirizzo `cosa-faccio`) |
| `da-incollare/3-chi-sono.html` | Pagina **Chi sono** (indirizzo `chi-sono`) |
| `da-incollare/4-scrivimi.html` | Pagina **Scrivimi** (indirizzo `scrivimi`) |
| `da-incollare/5-link.html` | Pagina **Link** (indirizzo `link`), quella della bio dei social |
| `04-scrivimi-cf7.txt` | Contact Form 7 → modulo "Scrivimi" |

I file in `da-incollare/` hanno già il JS del sito in fondo: non serve altro.
I file `01…04` fuori da quella cartella sono le versioni senza JS, per lavorarci.

## Ordine

1. **CSS** — CSS aggiuntivo: cancella il vecchio, incolla `00-ip-global.css`, Pubblica.
2. **Modulo** — Contatto → Aggiungi nuovo, segui `04-scrivimi-cf7.txt`. Salva e copia lo shortcode.
3. **Pagine** — per ognuna delle 4: un solo blocco HTML personalizzato, incolla il file.
   In `4-scrivimi.html` sostituisci `[contact-form-7 id="INSERISCI-ID" title="Scrivimi"]` con il tuo shortcode.
   Modello di pagina: quello a tutta larghezza senza intestazione del tema (il menu è già nel blocco).
4. **Homepage** — Impostazioni → Lettura → "Una pagina statica" → Home.
5. **Vecchie pagine** — Real Estate, Hotellerie, Contatti, vecchio Chi sono: mettile in bozza.
6. **Prova** — dal telefono: menu, link, modulo. Mandati una richiesta e controlla che arrivi a iosonopici@gmail.com (guarda anche in spam).

## Prima di annunciarlo

- [ ] Foto in home e in Chi sono (cerca `La tua foto`)
- [ ] Link: cerca `#INSTAGRAM`, `#LINKEDIN`, `#SUBSTACK` in tutte e 4 le pagine
- [ ] Mail di prova arrivata
