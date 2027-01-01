import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaymentSearch } from './payment-search';

describe('PaymentSearch', () => {
  let component: PaymentSearch;
  let fixture: ComponentFixture<PaymentSearch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentSearch],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentSearch);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
