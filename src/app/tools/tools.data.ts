export interface ToolItem {
  name: string;
  icon: string;
  componentKey: string;
}

export interface ToolCategory {
  title: string;
  icon: string;
  tools: ToolItem[];
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    title: 'Μισθός',
    icon: 'account_balance_wallet',
    tools: [
      { name: 'Υπολογισμός Καθαρού / Μικτού Μισθού', icon: 'account_balance_wallet', componentKey: 'salary' },
    ],
  },
  {
    title: 'Άδειες',
    icon: 'event',
    tools: [
      { name: 'Υπολογισμός ημερών αδείας', icon: 'event', componentKey: 'leave-days' },
      { name: 'Ημέρες αδείας (εκ περιτροπής)', icon: 'event_repeat', componentKey: 'leave-part-time' },
      { name: 'Αποδοχές και επίδομα αδείας', icon: 'payments', componentKey: 'leave-pay' },
    ],
  },
  {
    title: 'Αποζημιώσεις & Προσαυξήσεις',
    icon: 'work_off',
    tools: [
      { name: 'Αποζημίωση Απόλυσης', icon: 'work_off', componentKey: 'severance' },
      { name: 'Ωρομίσθιο, Νυχτερινή, Υπερωρία, 6η Ημέρα', icon: 'schedule', componentKey: 'overtime' },
    ],
  },
  {
    title: 'Δώρο Πάσχα',
    icon: 'redeem',
    tools: [
      { name: 'Υπολογισμός Δώρου Πάσχα', icon: 'redeem', componentKey: 'easter-bonus' },
      { name: 'Δώρο Πάσχα (εκ περιτροπής)', icon: 'redeem', componentKey: 'easter-part-time' },
      { name: 'Δώρο Πάσχα σε Ωρομίσθιους', icon: 'redeem', componentKey: 'easter-hourly' },
    ],
  },
  {
    title: 'Δώρο Χριστουγέννων',
    icon: 'card_giftcard',
    tools: [
      { name: 'Υπολογισμός Δώρου Χριστουγέννων', icon: 'card_giftcard', componentKey: 'xmas-bonus' },
      { name: 'Δώρο Χριστουγέννων (εκ περιτροπής)', icon: 'card_giftcard', componentKey: 'xmas-part-time' },
      { name: 'Δώρο Χριστουγέννων σε Ωρομίσθιους', icon: 'card_giftcard', componentKey: 'xmas-hourly' },
    ],
  },
  {
    title: 'Μητρότητα & Συντάξεις',
    icon: 'child_care',
    tools: [
      { name: 'Μητρότητα - Μειωμένο Ωράριο', icon: 'child_care', componentKey: 'maternity' },
      { name: 'Υπολογισμός Εθνικής Σύνταξης', icon: 'account_balance', componentKey: 'national-pension' },
      { name: 'Υπολογισμός Ανταποδοτικής Σύνταξης', icon: 'timeline', componentKey: 'contributory-pension' },
      { name: 'Αποζημίωση Συνταξιοδότησης', icon: 'elderly', componentKey: 'retirement-severance' },
    ],
  },
  {
    title: 'Ανεργία',
    icon: 'work_history',
    tools: [
      { name: 'Υπολογισμός Επιδόματος Ανεργίας', icon: 'work_history', componentKey: 'unemployment' },
    ],
  },
];
