import { Injectable, Provider } from '@angular/core';
import { DateAdapter, MAT_DATE_FORMATS, MAT_DATE_LOCALE, NativeDateAdapter } from '@angular/material/core';

/**
 * Parses and formats Greek DD/MM/YYYY dates reliably so manual typing (e.g. "01/05/2026")
 * is never misparsed by NativeDateAdapter as US MM/DD/YYYY ("Jan 5").
 */
@Injectable()
export class GreekDateAdapter extends NativeDateAdapter {
  override parse(value: unknown): Date | null {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      const parts = trimmed.split(/[\/.-]/);
      if (parts.length === 3) {
        const day = Number(parts[0]);
        const month = Number(parts[1]) - 1;
        const year = Number(parts[2]);
        if (
          Number.isInteger(year) && year > 1900 &&
          Number.isInteger(month) && month >= 0 && month <= 11 &&
          Number.isInteger(day) && day >= 1 && day <= 31
        ) {
          const d = new Date(year, month, day);
          if (d.getFullYear() === year && d.getMonth() === month && d.getDate() === day) {
            return d;
          }
        }
      }
    }
    return super.parse(value);
  }

  override format(date: Date, displayFormat: unknown): string {
    if (displayFormat === 'DD/MM/YYYY') {
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    }
    return super.format(date, displayFormat as Object);
  }
}

export const GREEK_DATE_FORMATS = {
  parse: { dateInput: 'DD/MM/YYYY' },
  display: {
    dateInput: 'DD/MM/YYYY',
    monthYearLabel: { year: 'numeric', month: 'short' },
    dateA11yLabel: { year: 'numeric', month: 'long', day: 'numeric' },
    monthYearA11yLabel: { year: 'numeric', month: 'long' },
  },
};

export function provideGreekDateAdapter(): Provider[] {
  return [
    { provide: DateAdapter, useClass: GreekDateAdapter, deps: [MAT_DATE_LOCALE] },
    { provide: MAT_DATE_FORMATS, useValue: GREEK_DATE_FORMATS },
    { provide: MAT_DATE_LOCALE, useValue: 'el-GR' },
  ];
}
