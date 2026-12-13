import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, of } from 'rxjs';
import { catchError, debounceTime, switchMap, takeUntil } from 'rxjs/operators';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { TranslateModule } from '@ngx-translate/core';
import { CalculatorService } from '../../../services/calculator.service';
import { inclusiveDays } from '../../../services/date-utils';
import { provideGreekDateAdapter } from '../../../services/greek-date-adapter';

interface ChristmasBonusResults {
  calendarDays: number;
  baseBonus: number;
  increment: number;
  finalBonus: number;
  isFullBonus: boolean;
}

@Component({
  selector: 'app-christmas-bonus-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    CurrencyPipe,
    TranslateModule,
  ],
  providers: [provideGreekDateAdapter()],
  templateUrl: './christmas-bonus-dialog.component.html',
  styleUrl: './christmas-bonus-dialog.component.scss',
})
export class ChristmasBonusDialogComponent implements OnInit, OnDestroy {
  form: FormGroup;
  results: ChristmasBonusResults | null = null;
  minDate: Date;
  maxDate: Date;

  private destroy$ = new Subject<void>();
  private calculate$ = new Subject<void>();

  constructor(private fb: FormBuilder, private calc: CalculatorService) {
    const currentYear = new Date().getFullYear();
    this.minDate = new Date(currentYear, 4, 1);   // May 1
    this.maxDate = new Date(currentYear, 11, 31); // Dec 31

    this.form = this.fb.group({
      employeeType: ['salary', Validators.required],
      amount: [1200, [Validators.required, Validators.min(1)]],
      startDate: [this.minDate, Validators.required],
      endDate: [this.maxDate, Validators.required],
    });
  }

  ngOnInit(): void {
    this.calculate$
      .pipe(
        switchMap(() => {
          const vals = this.form.value;
          const amount = parseFloat(vals.amount) || 0;
          const isSalary = vals.employeeType === 'salary';
          const start = vals.startDate ? new Date(vals.startDate) : null;
          const end = vals.endDate ? new Date(vals.endDate) : null;

          if (
            amount <= 0 ||
            !start ||
            !end ||
            isNaN(start.getTime()) ||
            isNaN(end.getTime()) ||
            start > end
          ) {
            return of(null);
          }

          const calendarDays = inclusiveDays(start, end);
          const call$ = isSalary
            ? this.calc.xmasBonus({ monthlySalary: amount, workedDays: calendarDays, year: start.getFullYear() })
            : this.calc.xmasDaily({ dailyWage: amount, workedDays: calendarDays });

          return call$.pipe(
            switchMap(r => of({
              calendarDays,
              baseBonus: r.base,
              increment: r.amount - r.base,
              finalBonus: r.amount,
              isFullBonus: r.units >= 25,
            })),
            catchError(() => of(null)),
          );
        }),
        takeUntil(this.destroy$),
      )
      .subscribe(res => {
        this.results = res;
      });

    this.calculate$.next();

    this.form.valueChanges
      .pipe(debounceTime(300), takeUntil(this.destroy$))
      .subscribe(() => this.calculate$.next());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
