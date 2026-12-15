export const CREATE_EXPENSE_TOOLTIPS = {
  name: 'Required. Enter a clear name for your expense (e.g., Groceries, Rent, Fuel). Must be 3–100 characters.',
  short_description: 'Optional. Add extra details or notes about this expense. Maximum 250 characters.',
  amount:
    'Required. Enter the total amount spent in INR (₹). Numbers only (no scientific notation), must be greater than 0.',
  payment_mode:
    'Required. Select how you paid for this expense (Cash, UPI, Credit Card, Debit Card, Net Banking, or Bank Transfer).',
  payment_account_id:
    'Optional. Link this expense to one of your saved bank accounts or cards. Disabled when Payment Mode is Cash.',
  payment_account_id_cash: 'Disabled for Cash payments. Select a non-Cash payment mode to link a bank account or card.',
  transaction_ref_no:
    'Optional. Enter the transaction ID, UTR, or UPI reference number (max 100 characters). Disabled when Payment Mode is Cash.',
  transaction_ref_no_cash:
    'Disabled for Cash payments. Select a non-Cash payment mode to enter a transaction or UPI reference number.',
  is_cc_payment:
    'Optional. Check this if this expense is a payment toward your pending Credit Card bill (not applicable when Payment Mode is Credit Card).',
  category_id: 'Optional. Choose a category to organize and track this expense. Defaults to "Not Defined" if left blank.',
  type: 'Required. Select "Fixed Expense" for recurring bills (e.g., Rent) or "Variable Expense" for day-to-day spending.',
  expense_date: 'Optional. Select the date when this expense occurred (YYYY-MM-DD). Defaults to today if left blank.',
};
