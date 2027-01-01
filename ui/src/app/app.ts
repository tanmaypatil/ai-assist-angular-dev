import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PaymentGrid } from './payment-grid/payment-grid';
import { PaymentSearch } from './payment-search/payment-search';

@Component({
  imports: [RouterOutlet,PaymentGrid,PaymentSearch],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('Payments');
}
