import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PaymentGrid } from './payment-grid';

describe('PaymentGrid', () => {
  let component: PaymentGrid;
  let fixture: ComponentFixture<PaymentGrid>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentGrid],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentGrid);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
