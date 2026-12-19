/**
 * Master list of all permission names available in the system.
 * Used by the seeder to populate the `permissions` table, and can be
 * imported anywhere a canonical list of permission strings is needed.
 */
const PERMISSIONS = [
  { name: 'product_view', description: 'View products' },
  { name: 'product_create', description: 'Create products' },
  { name: 'product_update', description: 'Update products' },
  { name: 'product_delete', description: 'Delete products' },

  { name: 'category_view', description: 'View categories' },
  { name: 'category_create', description: 'Create categories' },
  { name: 'category_update', description: 'Update categories' },
  { name: 'category_delete', description: 'Delete categories' },

  { name: 'inventory_view', description: 'View inventory' },
  { name: 'inventory_create', description: 'Create inventory transactions (stock in)' },
  { name: 'inventory_update', description: 'Adjust inventory' },

  { name: 'order_view', description: 'View orders' },
  { name: 'order_create', description: 'Create orders' },
  { name: 'order_update', description: 'Update order status' },
  { name: 'order_cancel', description: 'Cancel orders' },

  { name: 'customer_view', description: 'View customers' },
  { name: 'customer_create', description: 'Create customers' },
  { name: 'customer_update', description: 'Update customers' },

  { name: 'payment_view', description: 'View payments' },
  { name: 'payment_create', description: 'Create/process payments' },

  { name: 'expense_view', description: 'View expenses' },
  { name: 'expense_create', description: 'Create expenses' },
  { name: 'expense_update', description: 'Update expenses' },

  { name: 'report_view', description: 'View reports' },

  { name: 'user_view', description: 'View users' },
  { name: 'user_create', description: 'Create users' },
  { name: 'user_update', description: 'Update users' },
  { name: 'user_delete', description: 'Delete users' },

  { name: 'settings_manage', description: 'Manage system settings' },
];

module.exports = PERMISSIONS;
