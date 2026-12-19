const sequelize = require('../config/database');

const User = require('./User');
const Permission = require('./Permission');
const UserPermission = require('./UserPermission');
const Category = require('./Category');
const Product = require('./Product');
const ProductImage = require('./ProductImage');
const Table = require('./Table');
const Customer = require('./Customer');
const Cart = require('./Cart');
const CartItem = require('./CartItem');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Payment = require('./Payment');
const Expense = require('./Expense');
const InventoryTransaction = require('./InventoryTransaction');

/* ---------------------------- User & Permission --------------------------- */
User.belongsToMany(Permission, { through: UserPermission, foreignKey: 'userId', otherKey: 'permissionId', as: 'permissions' });
Permission.belongsToMany(User, { through: UserPermission, foreignKey: 'permissionId', otherKey: 'userId', as: 'users' });
User.hasMany(UserPermission, { foreignKey: 'userId', as: 'userPermissions' });
UserPermission.belongsTo(User, { foreignKey: 'userId' });
UserPermission.belongsTo(Permission, { foreignKey: 'permissionId' });

/* -------------------------------- Category -------------------------------- */
Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

/* -------------------------------- Product ---------------------------------- */
Product.hasMany(ProductImage, { foreignKey: 'productId', as: 'images', onDelete: 'CASCADE' });
ProductImage.belongsTo(Product, { foreignKey: 'productId' });

Product.hasMany(InventoryTransaction, { foreignKey: 'productId', as: 'inventoryTransactions' });
InventoryTransaction.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

/* -------------------------------- Customer ---------------------------------- */
Customer.hasMany(Order, { foreignKey: 'customerId', as: 'orders' });
Order.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

Customer.hasMany(Cart, { foreignKey: 'customerId', as: 'carts' });
Cart.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

/* ---------------------------------- Table ------------------------------------ */
Table.hasMany(Order, { foreignKey: 'tableId', as: 'orders' });
Order.belongsTo(Table, { foreignKey: 'tableId', as: 'table' });

Table.hasMany(Cart, { foreignKey: 'tableId', as: 'carts' });
Cart.belongsTo(Table, { foreignKey: 'tableId', as: 'table' });

/* ---------------------------------- Cart -------------------------------------- */
Cart.hasMany(CartItem, { foreignKey: 'cartId', as: 'items', onDelete: 'CASCADE' });
CartItem.belongsTo(Cart, { foreignKey: 'cartId' });

CartItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
Product.hasMany(CartItem, { foreignKey: 'productId' });

/* ---------------------------------- Order -------------------------------------- */
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });
Product.hasMany(OrderItem, { foreignKey: 'productId' });

Order.hasOne(Payment, { foreignKey: 'orderId', as: 'payment' });
Payment.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

/* --------------------------------- Expense -------------------------------------- */
Expense.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
User.hasMany(Expense, { foreignKey: 'createdBy', as: 'expenses' });

/* --------------------------- Inventory Transaction -------------------------------- */
InventoryTransaction.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

module.exports = {
  sequelize,
  User,
  Permission,
  UserPermission,
  Category,
  Product,
  ProductImage,
  Table,
  Customer,
  Cart,
  CartItem,
  Order,
  OrderItem,
  Payment,
  Expense,
  InventoryTransaction,
};
