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
import { TranslateModule } from '@ngx-translate/core';
import { CalculatorService } from '../../../services/calculator.service';

interface ChristmasPartTimeResults {
  dailyWage: number;
  bonusDaysRatio: string;
  baseBonus: number;
  increment: number;
  finalBonus: number;
}

@Component({
  selector: 'app-christmas-part-time-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    CurrencyPipe,
    TranslateModule,
  ],
  templateUrl: './christmas-part-time-dialog.component.html',
  styleUrl: './christmas-part-time-dialog.component.scss',
})
export class ChristmasPartTimeDialogComponent implements OnInit, OnDestroy {
  form: FormGroup;
  results: ChristmasPartTimeResults | null = null;

  private destroy$ = new Subject<void>();

  constructor(private fb: FormBuilder, private calc: CalculatorService) {
    this.form = this.fb.group({
      employeeType: ['wage', Validators.required],
      amount: [45, [Validators.required, Validators.min(1)]],
      daysWorked: [80, [Validators.required, Validators.min(1), Validators.max(245)]],
    });
  }

  ngOnInit(): void {
    this.triggerCalculation();

    this.form.get('employeeType')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(type => {
        const current = parseFloat(this.form.get('amount')?.value) || 0;
        if (type === 'salary' && current === 45) {
          this.form.get('amount')?.setValue(1125, { emitEvent: false });
        } else if (type === 'wage' && current === 1125) {
          this.form.get('amount')?.setValue(45, { emitEvent: false });
        }
      });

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
    const daysWorked = parseInt(vals.daysWorked) || 0;
    const isSalary = vals.employeeType === 'salary';

    if (amount <= 0 || daysWorked <= 0) { this.results = null; return; }

    const dailyWage = isSalary ? amount / 25 : amount;

    this.calc.xmasPartTime({ dailyWage, workedDays: daysWorked })
      .pipe(takeUntil(this.destroy$))
      .subscribe(r => {
        this.results = {
          dailyWage,
          bonusDaysRatio: r.units.toFixed(2),
          baseBonus: r.base,
          increment: r.amount - r.base,
          finalBonus: r.amount,
        };
      });
  }
}
