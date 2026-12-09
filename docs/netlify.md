# Objava na Netlify

Projekat koristi Angular 22 SSR i Netlify Angular Runtime 4.0.0. Do greške u dostavljenom logu došlo je zato što je Netlify u commitu 314aa25 koristio publish direktorijum dist.

1. Objavite novu verziju projekta u povezanoj grani main repozitorijuma dobrosavljevicnenad/viklovanjemotora. U tom commitu moraju biti netlify.toml, angular.json, package.json, package-lock.json, src/netlify.server.ts, netlify/functions i scripts. Ponavljanje starog deploya ponovo gradi stari commit.
2. U Netlify podešavanjima base directory je koren repozitorijuma. Konfiguracija iz netlify.toml koristi build command `npm run build` i publish directory `dist/viklovanjemotora/browser`. Node je 24.23.0. Novi log treba da navede netlify.toml kao config file.
3. Kada deploy završi, otvorite /, /cenovnik, /kontakt i nepostojeću adresu. Proverite navigaciju telefonom. Link za poziv i priprema e-pošte rade bez dodatnih ključeva.
4. Za direktno slanje upita sa fotografijom podesite RESEND_API_KEY, QUOTE_FROM i QUOTE_TO u Netlify environment variables, za produkcijski kontekst i runtime funkcija. QUOTE_FROM mora biti verifikovan kod Resend-a. Ključ unosite samo kroz Netlify. Zatim pokrenite novi deploy i uz saglasnost vlasnika proverite prijem jednog probnog upita u sandučetu. Za Deploy Preview ostavite ove vrednosti prazne.
5. U Domain management dodajte viklovanjemotora.rs kao primarni domen, a www kao alias. Kod registra unesite DNS zapise koje Netlify prikaže za ovaj sajt. Sačuvajte MX i ostale zapise e-pošte, sačekajte DNS verifikaciju i izdavanje HTTPS sertifikata. Predajte /sitemap.xml u Search Console tek na produkcijskom domenu.
6. Pregledajte Function logs za upit i Edge Function logs za SSR. Prerenderovane strane idu preko CDN-a. Za povratak na prethodnu verziju koristite raniji uspešan deploy u Netlify konzoli.

Lokalni Node server ima zaseban ulaz za postojeći način rada. Netlify SSR koristi Fetch API ulaz i posebnu Node funkciju za fotografije i slanje upita. Produkcijske tajne nisu potrebne za build. [Netlify Angular dokumentacija](https://docs.netlify.com/build/frameworks/framework-setup-guides/angular/) · [Netlify Functions](https://docs.netlify.com/build/functions/api/)

