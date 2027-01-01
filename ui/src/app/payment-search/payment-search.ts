import { Component ,ChangeDetectionStrategy} from '@angular/core';
import { ReactiveFormsModule ,FormGroup, FormControl} from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-payment-search',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './payment-search.css',
  templateUrl: './payment-search.html',
})


export class PaymentSearch  {
FormGroup = new FormGroup({
  paymentId: new FormControl(''),
});

onSubmit() {
  const paymentId = this.FormGroup.get('paymentId')?.value;
  if (!paymentId) {
    alert('Payment ID is required');
    return;
  }
  if (paymentId && paymentId.length < 8) {
    alert('Payment ID must be at least 8 characters long');
    return;
  }
  console.log('Searching for payment with ID:', paymentId);
  // call rest api to search for payment with the given id and display the result in the grid
}

}
