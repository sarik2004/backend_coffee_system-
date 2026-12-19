require("dotenv").config();
const bcrypt = require("bcrypt");
const {
  sequelize,
  User,
  Permission,
  Category,
  Product,
  Table,
} = require("../models");
const PERMISSIONS = require("../utils/permissionsList");

const STAFF_PERMISSION_NAMES = [
  "product_view",
  "order_view",
  "order_create",
  "order_update",
  "customer_view",
  "customer_create",
  "payment_view",
  "payment_create",
];

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync(); // creates tables if they don't already exist

    console.log("Seeding database...");

    // ---- Permissions ----
    const createdPermissions = {};
    for (const perm of PERMISSIONS) {
      const [permission] = await Permission.findOrCreate({
        where: { name: perm.name },
        defaults: { description: perm.description },
      });
      createdPermissions[perm.name] = permission;
    }
    console.log(`✅ Seeded ${PERMISSIONS.length} permissions`);

    // ---- Admin user ----
    const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
    const [admin] = await User.findOrCreate({
      where: { email: "admin@coffee.com" },
      defaults: {
        name: "System Admin",
        email: "admin@coffee.com",
        password: adminPasswordHash,
        role: "admin",
        status: "active",
      },
    });
    // Admin gets all permissions for completeness (role check already bypasses individual checks).
    await admin.setPermissions(
      Object.values(createdPermissions).map((p) => p.id),
    );
    console.log("✅ Seeded Admin user (admin@coffee.com / Admin123!)");

    // ---- Staff user ----
    const staffPasswordHash = await bcrypt.hash("Staff123!", 10);
    const [staff] = await User.findOrCreate({
      where: { email: "staff@coffee.com" },
      defaults: {
        name: "Coffee Staff",
        email: "staff@coffee.com",
        password: staffPasswordHash,
        role: "staff",
        status: "active",
      },
    });
    const staffPermissionIds = STAFF_PERMISSION_NAMES.map(
      (name) => createdPermissions[name].id,
    );
    await staff.setPermissions(staffPermissionIds);
    console.log("✅ Seeded Staff user (staff@coffee.com / Staff123!)");

    // ---- Categories ----
    const categoryNames = [
      { name: "Hot Coffee", description: "Freshly brewed hot coffee drinks" },
      { name: "Iced Coffee", description: "Chilled and iced coffee drinks" },
      { name: "Pastries", description: "Baked goods and snacks" },
      { name: "Tea", description: "Hot and iced tea beverages" },
    ];
    const categories = {};
    for (const c of categoryNames) {
      const [category] = await Category.findOrCreate({
        where: { name: c.name },
        defaults: c,
      });
      categories[c.name] = category;
    }
    console.log(`✅ Seeded ${categoryNames.length} categories`);

    // ---- Products ----
    const products = [
      {
        name: "Espresso",
        description: "Rich and bold single shot",
        price: 2.5,
        costPrice: 0.8,
        stock: 100,
        category: "Hot Coffee",
      },
      {
        name: "Cappuccino",
        description: "Espresso with steamed milk foam",
        price: 3.5,
        costPrice: 1.2,
        stock: 100,
        category: "Hot Coffee",
      },
      {
        name: "Latte",
        description: "Espresso with steamed milk",
        price: 3.75,
        costPrice: 1.3,
        stock: 100,
        category: "Hot Coffee",
      },
      {
        name: "Americano",
        description: "Espresso with hot water",
        price: 3.0,
        costPrice: 0.9,
        stock: 100,
        category: "Hot Coffee",
      },
      {
        name: "Iced Latte",
        description: "Chilled espresso and milk over ice",
        price: 4.0,
        costPrice: 1.4,
        stock: 80,
        category: "Iced Coffee",
      },
      {
        name: "Cold Brew",
        description: "Slow-steeped cold coffee",
        price: 4.25,
        costPrice: 1.5,
        stock: 80,
        category: "Iced Coffee",
      },
      {
        name: "Croissant",
        description: "Buttery, flaky pastry",
        price: 2.75,
        costPrice: 1.0,
        stock: 40,
        category: "Pastries",
      },
      {
        name: "Blueberry Muffin",
        description: "Moist muffin with blueberries",
        price: 3.0,
        costPrice: 1.1,
        stock: 40,
        category: "Pastries",
      },
      {
        name: "Green Tea",
        description: "Classic hot green tea",
        price: 2.5,
        costPrice: 0.6,
        stock: 60,
        category: "Tea",
      },
      {
        name: "Iced Lemon Tea",
        description: "Refreshing iced tea with lemon",
        price: 3.0,
        costPrice: 0.8,
        stock: 60,
        category: "Tea",
      },
    ];
    for (const p of products) {
      await Product.findOrCreate({
        where: { name: p.name },
        defaults: {
          name: p.name,
          description: p.description,
          price: p.price,
          costPrice: p.costPrice,
          stock: p.stock,
          lowStockLimit: 10,
          status: "active",
          categoryId: categories[p.category].id,
        },
      });
    }
    console.log(`✅ Seeded ${products.length} products`);

    // ---- Tables ----
    for (let i = 1; i <= 8; i += 1) {
      await Table.findOrCreate({
        where: { tableNumber: `T${i}` },
        defaults: {
          tableNumber: `T${i}`,
          capacity: i % 2 === 0 ? 4 : 2,
          status: "available",
        },
      });
    }
    console.log("✅ Seeded 8 tables");
    console.log("\n🎉 Seeding complete!");
    console.log(
      "   Admin login -> email: admin@coffee.com | password: Admin123!",
    );
    console.log(
      "   Staff login -> email: staff@coffee.com | password: Staff123!",
    );
    process.exit(0);
  } catch (err) {
    console.error("❌ Seeding failed:", err);
    process.exit(1);
  }
}
seed();
