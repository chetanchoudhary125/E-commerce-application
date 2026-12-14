import bcrypt from "bcryptjs";
import { Role } from "../generated/prisma/enums";
import { prisma } from "../src/config/prisma";

async function seed() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@ecommerce.local";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "Admin@1234";

  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: "Store Admin",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  const customerPasswordHash = await bcrypt.hash("Customer@1234", 10);
  await prisma.user.upsert({
    where: { email: "customer@ecommerce.local" },
    update: {},
    create: {
      name: "Demo Customer",
      email: "customer@ecommerce.local",
      passwordHash: customerPasswordHash,
      role: Role.CUSTOMER,
    },
  });

  const categories = [
    {
      name: "Electronics",
      slug: "electronics",
      description: "Gadgets, audio gear, and everyday tech accessories",
    },
    {
      name: "Apparel",
      slug: "apparel",
      description: "Comfortable everyday clothing and essentials",
    },
    {
      name: "Home & Living",
      slug: "home-and-living",
      description: "Desk, kitchen, and home organization essentials",
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categories) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoryMap.set(cat.slug, record.id);
  }

  const products = [
    {
      name: "Wireless Bluetooth Headphones",
      slug: "wireless-bluetooth-headphones",
      description: "Over-ear wireless headphones with 30-hour battery life and USB-C charging.",
      price: 299900, // Rs 2,999.00 in paise
      stock: 25,
      images: ["https://placehold.co/600x600?text=Headphones"],
      categorySlug: "electronics",
    },
    {
      name: "Mechanical Keyboard",
      slug: "mechanical-keyboard",
      description: "Compact 75% mechanical keyboard with tactile switches and white backlight.",
      price: 449900, // Rs 4,499.00 in paise
      stock: 15,
      images: ["https://placehold.co/600x600?text=Keyboard"],
      categorySlug: "electronics",
    },
    {
      name: "Classic Cotton T-Shirt",
      slug: "classic-cotton-t-shirt",
      description: "100% combed cotton crew-neck t-shirt for everyday wear.",
      price: 79900, // Rs 799.00 in paise
      stock: 50,
      images: ["https://placehold.co/600x600?text=Cotton+Tee"],
      categorySlug: "apparel",
    },
    {
      name: "Ceramic Coffee Mug",
      slug: "ceramic-coffee-mug",
      description: "Matte-finish 350ml ceramic mug, microwave and dishwasher safe.",
      price: 49900, // Rs 499.00 in paise
      stock: 40,
      images: ["https://placehold.co/600x600?text=Coffee+Mug"],
      categorySlug: "home-and-living",
    },
  ];

  for (const prod of products) {
    const categoryId = categoryMap.get(prod.categorySlug);
    if (!categoryId) continue;

    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {},
      create: {
        name: prod.name,
        slug: prod.slug,
        description: prod.description,
        price: prod.price,
        stock: prod.stock,
        images: prod.images,
        categoryId,
      },
    });
  }

  console.log(`Seed complete. Admin: ${adminEmail}`);
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
