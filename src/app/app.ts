import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Analytics } from './analytics';
import { Preferences } from './preferences';
import business from './business.json';
@Component({
  selector: 'vm-root',
  imports: [RouterOutlet, Preferences],
  templateUrl: './app.html',
})
export class App {
  readonly menu = signal(false);
  readonly preferences = signal(false);
  readonly business = business;
  readonly analytics = inject(Analytics);
}
