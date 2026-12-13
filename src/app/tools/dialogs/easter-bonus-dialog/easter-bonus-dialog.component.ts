import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { TranslateModule } from '@ngx-translate/core';
import { CalculatorService } from '../../../services/calculator.service';
import { inclusiveDays } from '../../../services/date-utils';
import { provideGreekDateAdapter } from '../../../services/greek-date-adapter';

interface EasterBonusResults {
  calendarDays: number;
  baseBonus: number;
  increment: number;
  finalBonus: number;
  isFullBonus: boolean;
}

@Component({
  selector: 'app-easter-bonus-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    CurrencyPipe,
    TranslateModule,
  ],
  providers: [provideGreekDateAdapter()],
  templateUrl: './easter-bonus-dialog.component.html',
  styleUrl: './easter-bonus-dialog.component.scss',
})
export class EasterBonusDialogComponent implements OnInit, OnDestroy {
  form: FormGroup;
  results: EasterBonusResults | null = null;
  minDate: Date;
  maxDate: Date;

  private destroy$ = new Subject<void>();

  constructor(private fb: FormBuilder, private calc: CalculatorService) {
    const currentYear = new Date().getFullYear();
    this.minDate = new Date(currentYear, 0, 1);   // Jan 1
    this.maxDate = new Date(currentYear, 3, 30);  // Apr 30

    this.form = this.fb.group({
      employeeType: ['salary', Validators.required],
      amount: [1200, [Validators.required, Validators.min(1)]],
      startDate: [this.minDate, Validators.required],
      endDate: [this.maxDate, Validators.required],
    });
  }

  ngOnInit(): void {
    this.triggerCalculation();

    this.form.valueChanges
      .pipe(debounceTime(300), takeUntil(this.destroy$))
      .subscribe(() => this.triggerCalculation());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private triggerCalculation(): void {
    const vals = this.form.value;
    const amount = parseFloat(vals.amount) || 0;
    const isSalary = vals.employeeType === 'salary';
    const start = vals.startDate ? new Date(vals.startDate) : null;
    const end = vals.endDate ? new Date(vals.endDate) : null;

    if (amount <= 0 || !start || !end || start > end) { this.results = null; return; }

    const calendarDays = inclusiveDays(start, end);

    const call$ = isSalary
      ? this.calc.easterBonus({ monthlySalary: amount, workedDays: calendarDays, year: start.getFullYear() })
      : this.calc.easterDaily({ dailyWage: amount, workedDays: calendarDays });

    call$.pipe(takeUntil(this.destroy$)).subscribe(r => {
      this.results = {
        calendarDays,
        baseBonus: r.base,
        increment: r.amount - r.base,
        finalBonus: r.amount,
        isFullBonus: r.units >= 15,
      };
    });
  }
}
