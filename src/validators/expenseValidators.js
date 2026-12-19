const CATEGORIES = ['Ingredients', 'Utilities', 'Salary', 'Rent', 'Supplies', 'Maintenance', 'Other'];

function createExpense(req) {
  const errors = [];
  const { category, amount, expenseDate } = req.body;
  if (!category || !CATEGORIES.includes(category)) {
    errors.push(`category must be one of: ${CATEGORIES.join(', ')}`);
  }
  if (amount === undefined || Number(amount) < 0) errors.push('amount must be a non-negative number');
  if (!expenseDate) errors.push('expenseDate is required');
  return errors;
}

module.exports = { createExpense, CATEGORIES };
