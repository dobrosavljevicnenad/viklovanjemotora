import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Page } from './pages';
import { Crumb } from './crumb';
import business from './business.json';
@Component({ imports: [Crumb], templateUrl: './reading.html' })
export class Reading {
  readonly page = inject(ActivatedRoute).snapshot.data['page'] as Page;
  readonly business = business;
}
