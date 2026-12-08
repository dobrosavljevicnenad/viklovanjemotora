import { Component } from '@angular/core';
import {
  NgOptimizedImage,
  IMAGE_LOADER,
  ImageLoaderConfig,
} from '@angular/common';
import business from './business.json';
import { inject } from '@angular/core';
import { Analytics } from './analytics';
@Component({
  imports: [NgOptimizedImage],
  templateUrl: './home.html',
  providers: [
    {
      provide: IMAGE_LOADER,
      useValue: (c: ImageLoaderConfig) =>
        '/media/stator-' + (c.width || 1000) + '.webp',
    },
  ],
})
export class Home {
  readonly business = business;
  readonly analytics = inject(Analytics);
  readonly motors = [
    {
      id: 'trofazni',
      name: 'Trofazni motor',
      text: 'Prepišite oba napona ako su navedena na pločici, snagu u kW i broj obrtaja. Dodajte koju mašinu motor pokreće i kada se kvar prvi put javio.',
    },
    {
      id: 'monofazni',
      name: 'Monofazni motor',
      text: 'Navedite uređaj u koji je motor ugrađen i da li se pri pokretanju čuje zujanje. Fotografija cele pločice pomaže i kada oznake nisu sasvim jasne.',
    },
    {
      id: 'nepoznat',
      name: 'Nisam siguran',
      text: 'Dovoljno je da opišete uređaj i šta se promenilo u radu. Ako je pločica nečitljiva, priložite fotografiju motora sa bezbedne udaljenosti.',
    },
  ];
}
