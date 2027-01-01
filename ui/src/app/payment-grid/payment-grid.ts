import { Component } from '@angular/core';
import { Payment } from '../Payment';
import { signal } from '@angular/core';
import { AgGridAngular} from 'ag-grid-angular';
import { AllCommunityModule,ColDef,ModuleRegistry  } from 'ag-grid-community'
ModuleRegistry.registerModules([AllCommunityModule]);
@Component({
  imports: [AgGridAngular],
  selector: 'app-payment-grid',
  styleUrl: './payment-grid.css',
  templateUrl: './payment-grid.html',
})
export class PaymentGrid {
  payments = signal<Payment[]>([
    {
      mid: 'P001', accountId: 'C905', amount: 4060.55, valueDate: '2026-12-04',
      createdAt: '2026-12-01T16:50:09Z', paymentSource: 'FEEDER',
      debitMop: 'BOOK', creditMop: 'FED', direction: 'OUTGOING',
      currency: 'USD', status: 'COMPLETE'
    },
    {
      mid: 'P002', accountId: 'C900', amount: 4000.00, valueDate: '2026-12-04',
      createdAt: '2026-12-29T16:50:09Z', paymentSource: 'FEEDER',
      debitMop: 'BOOK', creditMop: 'BOOK', direction: 'INCOMING',
      currency: 'USD', status: 'COMPLETE'
    },
     {
      mid: 'P003', accountId: 'C901', amount: 4060.55, valueDate: '2026-12-04',
      createdAt: '2026-12-01T16:50:09Z', paymentSource: 'CLEARING',
      debitMop: 'FED', creditMop: 'BOOK', direction: 'INCOMING',
      currency: 'USD', status: 'COMPLETE'
    },
    {
      mid: 'P004', accountId: 'C904', amount: 4000.00, valueDate: '2026-12-04',
      createdAt: '2026-12-29T16:50:09Z', paymentSource: 'CLEARING',
      debitMop: 'FED', creditMop: 'BOOK', direction: 'INCOMING',
      currency: 'USD', status: 'COMPLETE'
    },
    {
      mid: 'P005', accountId: 'C902', amount: 50000, valueDate: '2026-12-04',
      createdAt: '2026-12-01T16:50:09Z', paymentSource: 'FEEDER',
      debitMop: 'BOOK', creditMop: 'FED', direction: 'OUTGOING',  
      currency: 'USD', status: 'COMPLETE'
    },

    // add one or two more, each with a different id
  ]);

  // inside the class:
colDefs: ColDef<Payment>[] = [
  { field: 'accountId', headerName: 'Account id' },
  { field: 'amount', headerName: 'Payment amount' },
  { field: 'valueDate', headerName: 'Payment value date' },
  { field: 'createdAt', headerName: 'Payment created at' },
  { field: 'currency', headerName: 'Payment currency' },
  { field: 'paymentSource', headerName: 'Payment source' },
  { field: 'status', headerName: 'Payment status' },
  { field: 'debitMop', headerName: 'Source mop' },
  { field: 'creditMop', headerName: 'Destination mop' }
];

}
