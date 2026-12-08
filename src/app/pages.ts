export const origin = 'https://viklovanjemotora.rs';
export const brand = 'Djordjevic';
export interface Page {
  path: string;
  label: string;
  title: string;
  description: string;
  kind:
    | 'home'
    | 'service'
    | 'price'
    | 'guides'
    | 'article'
    | 'contact'
    | 'privacy'
    | 'missing';
}
export const pages: Page[] = [
  {
    path: '',
    kind: 'home',
    label: 'Početna',
    title: 'Viklovanje motora u Smederevu – servis Djordjevic',
    description:
      'Radionica Djordjevic u Smederevu za viklovanje elektromotora. Pogledajte šta utiče na cenu, pripremite podatke sa pločice i pošaljite upit za svoj motor.',
  },
  {
    path: 'servis-elektromotora',
    kind: 'service',
    label: 'Servis elektromotora',
    title: 'Servis i remont elektromotora – procena kvara',
    description:
      'Motor bruji, staje pod opterećenjem ili izbacuje zaštitu? Saznajte šta da zabeležite pre pregleda i kada se razmatra remont elektromotora.',
  },
  {
    path: 'cenovnik',
    kind: 'price',
    label: 'Cena viklovanja',
    title: 'Cena viklovanja motora – kako se formira ponuda',
    description:
      'Kako snaga, broj obrtaja, stanje namotaja i dodatni radovi utiču na cenu viklovanja. Pripremite podatke za ponudu i uporedite obim radova.',
  },
  {
    path: 'vodici',
    kind: 'guides',
    label: 'Vodiči',
    title: 'Vodiči za vlasnike elektromotora',
    description:
      'Praktični vodiči za čitanje natpisne pločice i poređenje popravke sa zamenom elektromotora. Pripremite se za razgovor sa servisom.',
  },
  {
    path: 'vodici/natpisna-plocica',
    kind: 'article',
    label: 'Natpisna pločica',
    title: 'Kako se čita natpisna pločica elektromotora',
    description:
      'Pronađite snagu u kW, napon, oznaku faza i broj obrtaja na pločici elektromotora. Pogledajte koje podatke i kakvu fotografiju da pošaljete servisu.',
  },
  {
    path: 'vodici/popravka-ili-zamena',
    kind: 'article',
    label: 'Popravka ili zamena',
    title: 'Viklovanje ili novi elektromotor – poređenje troškova',
    description:
      'Uporedite cenu popravke, prilagođavanje zamenskog motora i trošak zastoja. Proverite šta treba da piše u ponudi za svaku opciju.',
  },
  {
    path: 'kontakt',
    kind: 'contact',
    label: 'Kontakt',
    title: 'Kontakt – servis elektromotora Djordjevic, Smederevo',
    description:
      'Pošaljite opis kvara, podatke o snazi motora i fotografiju natpisne pločice za procenu popravke ili viklovanja.',
  },
  {
    path: 'privatnost',
    kind: 'privacy',
    label: 'Privatnost',
    title: 'Privatnost i obrada podataka iz upita',
    description:
      'Kako se koriste podaci iz upita, šta možete poslati uz obrazac i kako upravljati izborom statistike poseta.',
  },
];
export const missing: Page = {
  path: '',
  kind: 'missing',
  label: 'Stranica nije pronađena',
  title: 'Stranica nije pronađena',
  description: 'Proverite adresu ili nastavite na početnu stranicu.',
};
