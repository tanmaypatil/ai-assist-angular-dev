import { Component ,ChangeDetectionStrategy} from '@angular/core';
import { ReactiveFormsModule ,FormGroup, FormControl, Validators} from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-payment-search',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './payment-search.css',
  templateUrl: './payment-search.html',
})


export class PaymentSearch  {
FormGroup = new FormGroup({
  paymentId: new FormControl('',[Validators.required,
    Validators.maxLength(8),Validators.minLength(8)])
});

onSubmit() {
  const paymentId = this.FormGroup.get('paymentId')?.value;
  if (!paymentId) {
    alert('Payment ID is required');
    return;
  }
  if (!this.FormGroup.valid) {
    alert('There are validation errors in the form. Please correct them before submitting.');
    return;
  }
  console.log('Searching for payment with ID:', paymentId);
  // call rest api to search for payment with the given id and display the result in the grid
}

}
