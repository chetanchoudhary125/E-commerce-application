import bcrypt from "bcryptjs";
import { OrderStatus, Role } from "../generated/prisma/enums";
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
  const demoCustomer = await prisma.user.upsert({
    where: { email: "customer@ecommerce.local" },
    update: {},
    create: {
      name: "Aarav Sharma",
      email: "customer@ecommerce.local",
      passwordHash: customerPasswordHash,
      role: Role.CUSTOMER,
    },
  });

  const secondCustomer = await prisma.user.upsert({
    where: { email: "maya@ecommerce.local" },
    update: {},
    create: {
      name: "Maya Patel",
      email: "maya@ecommerce.local",
      passwordHash: customerPasswordHash,
      role: Role.CUSTOMER,
    },
  });

  const thirdCustomer = await prisma.user.upsert({
    where: { email: "rohan@ecommerce.local" },
    update: {},
    create: {
      name: "Rohan Verma",
      email: "rohan@ecommerce.local",
      passwordHash: customerPasswordHash,
      role: Role.CUSTOMER,
    },
  });

  const categories = [
    {
      name: "Audio & Headphones",
      slug: "audio-and-headphones",
      description: "Active noise-cancelling headphones, Hi-Res earbuds, and portable speakers.",
    },
    {
      name: "Keyboards & Mice",
      slug: "keyboards-and-mice",
      description: "CNC mechanical keyboards, low-latency wireless mice, and desk mats.",
    },
    {
      name: "Charging & Power",
      slug: "charging-and-power",
      description: "GaN fast wall chargers, MagSafe docks, and high-capacity PD power banks.",
    },
    {
      name: "Displays & Hubs",
      slug: "displays-and-hubs",
      description: "USB-C 4K monitors, multi-port Thunderbolt hubs, and ergonomic stands.",
    },
    {
      name: "Smart Gadgets & Carry",
      slug: "smart-gadgets-and-carry",
      description: "NVMe SSD enclosures, smart item trackers, and weatherproof tech sleeves.",
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categories) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categoryMap.set(cat.slug, record.id);
  }

  const products = [
    // Audio & Headphones
    {
      name: "Studio ANC Wireless Headphones",
      slug: "studio-anc-wireless-headphones",
      description:
        "Hybrid active noise-cancelling over-ear headphones with 40mm dynamic drivers, multipoint Bluetooth 5.3, and 45-hour battery life.",
      price: 1499900,
      stock: 24,
      images: [
        "https://picsum.photos/seed/anc-headphones-1/800/800",
        "https://picsum.photos/seed/anc-headphones-2/800/800",
      ],
      categorySlug: "audio-and-headphones",
    },
    {
      name: "Pulse Pro True Wireless Earbuds",
      slug: "pulse-pro-tws-earbuds",
      description:
        "LDAC Hi-Res wireless earbuds with adaptive transparency mode, 6-mic call clarity, and Qi wireless charging case.",
      price: 699900,
      stock: 32,
      images: [
        "https://picsum.photos/seed/tws-earbuds-1/800/800",
        "https://picsum.photos/seed/tws-earbuds-2/800/800",
      ],
      categorySlug: "audio-and-headphones",
    },
    {
      name: "Pocket Soundbar Bluetooth Speaker",
      slug: "pocket-soundbar-bluetooth-speaker",
      description:
        "IP67 waterproof anodized aluminum portable speaker with dual passive radiators and 18-hour USB-C playback.",
      price: 449900,
      stock: 19,
      images: [
        "https://picsum.photos/seed/bt-speaker-1/800/800",
        "https://picsum.photos/seed/bt-speaker-2/800/800",
      ],
      categorySlug: "audio-and-headphones",
    },
    {
      name: "USB-C Hi-Res Portable DAC Amp",
      slug: "usb-c-hires-portable-dac",
      description:
        "32-bit/384kHz ESS Sabre portable USB-C DAC and headphone amplifier with braided silver-plated cable.",
      price: 299900,
      stock: 14,
      images: [
        "https://picsum.photos/seed/portable-dac-1/800/800",
        "https://picsum.photos/seed/portable-dac-2/800/800",
      ],
      categorySlug: "audio-and-headphones",
    },

    // Keyboards & Mice
    {
      name: "Pro 75% Aluminum Mechanical Keyboard",
      slug: "pro-75-mechanical-keyboard",
      description:
        "Gasket-mounted CNC aluminum 75% mechanical keyboard with hot-swappable tactile switches, PBT keycaps, and tri-mode wireless.",
      price: 899900,
      stock: 16,
      images: [
        "https://picsum.photos/seed/mech-kb-1/800/800",
        "https://picsum.photos/seed/mech-kb-2/800/800",
      ],
      categorySlug: "keyboards-and-mice",
    },
    {
      name: "Precision MX Wireless Ergonomic Mouse",
      slug: "precision-mx-wireless-mouse",
      description:
        "8000 DPI track-on-glass optical sensor mouse with electromagnetic scroll wheel and 3-device Bluetooth switching.",
      price: 549900,
      stock: 28,
      images: [
        "https://picsum.photos/seed/ergo-mouse-1/800/800",
        "https://picsum.photos/seed/ergo-mouse-2/800/800",
      ],
      categorySlug: "keyboards-and-mice",
    },
    {
      name: "Coiled Aviator USB-C Keyboard Cable",
      slug: "coiled-aviator-usb-c-cable",
      description:
        "Double-sleeved paracord coiled mechanical keyboard cable with CNC detachable GX16 aviator connector.",
      price: 159900,
      stock: 0,
      images: [
        "https://picsum.photos/seed/aviator-cable-1/800/800",
        "https://picsum.photos/seed/aviator-cable-2/800/800",
      ],
      categorySlug: "keyboards-and-mice",
    },
    {
      name: "Merino Felt & Leather Desk Mat",
      slug: "merino-felt-desk-mat",
      description:
        "900x400mm anti-fray acoustic wool felt desk pad with stitched full-grain leather mouse zone.",
      price: 219900,
      stock: 35,
      images: [
        "https://picsum.photos/seed/desk-mat-1/800/800",
        "https://picsum.photos/seed/desk-mat-2/800/800",
      ],
      categorySlug: "keyboards-and-mice",
    },

    // Charging & Power
    {
      name: "GaN 100W 4-Port Fast Wall Charger",
      slug: "gan-100w-4-port-charger",
      description:
        "Compact Gallium Nitride PD 3.0 charger with 3x USB-C and 1x USB-A ports capable of fast-charging two laptops simultaneously.",
      price: 399900,
      stock: 42,
      images: [
        "https://picsum.photos/seed/gan-charger-1/800/800",
        "https://picsum.photos/seed/gan-charger-2/800/800",
      ],
      categorySlug: "charging-and-power",
    },
    {
      name: "MagDock 3-in-1 Qi2 Charging Stand",
      slug: "magdock-3-in-1-qi2-stand",
      description:
        "Weighted machined aluminum 15W Qi2 magnetic wireless dock for smartphone, smartwatch, and wireless earbuds.",
      price: 499900,
      stock: 20,
      images: [
        "https://picsum.photos/seed/magdock-1/800/800",
        "https://picsum.photos/seed/magdock-2/800/800",
      ],
      categorySlug: "charging-and-power",
    },
    {
      name: "VoltCore 20000mAh 65W Power Bank",
      slug: "voltcore-20000mah-65w-power-bank",
      description:
        "Airline-safe 20,000mAh portable power bank with OLED wattage readout and 65W USB-C PD laptop output.",
      price: 349900,
      stock: 26,
      images: [
        "https://picsum.photos/seed/powerbank-1/800/800",
        "https://picsum.photos/seed/powerbank-2/800/800",
      ],
      categorySlug: "charging-and-power",
    },
    {
      name: "Kevlar Braided 240W USB-C Cable (2m)",
      slug: "kevlar-braided-240w-usb-c-cable",
      description:
        "E-Marker chipped USB-C to USB-C cable rated for 240W Extended Power Range and tested for 30,000+ bends.",
      price: 89900,
      stock: 60,
      images: [
        "https://picsum.photos/seed/usbc-cable-1/800/800",
        "https://picsum.photos/seed/usbc-cable-2/800/800",
      ],
      categorySlug: "charging-and-power",
    },

    // Displays & Hubs
    {
      name: "UltraSharp 27\" 4K USB-C Studio Monitor",
      slug: "ultrasharp-27-4k-usb-c-monitor",
      description:
        "Factory-calibrated 4K IPS panel with 99% DCI-P3 coverage, matte anti-glare coating, and 90W single-cable USB-C hub.",
      price: 3499900,
      stock: 9,
      images: [
        "https://picsum.photos/seed/4k-studio-monitor-1/800/800",
        "https://picsum.photos/seed/4k-studio-monitor-2/800/800",
      ],
      categorySlug: "displays-and-hubs",
    },
    {
      name: "Apex 8-in-1 USB-C Pro Hub",
      slug: "apex-8-in-1-usb-c-hub",
      description:
        "Space-gray aluminum dongle featuring 4K@60Hz HDMI, Gigabit Ethernet, 100W PD pass-through, SD/microSD UHS-II, and 10Gbps USB-A.",
      price: 279900,
      stock: 38,
      images: [
        "https://picsum.photos/seed/usbc-hub-1/800/800",
        "https://picsum.photos/seed/usbc-hub-2/800/800",
      ],
      categorySlug: "displays-and-hubs",
    },
    {
      name: "LumenBar Monitor Light Bar",
      slug: "lumenbar-monitor-light-bar",
      description:
        "Asymmetric optical desk light that illuminates your keyboard with zero screen glare and comes with a wireless rotary dimmer.",
      price: 329900,
      stock: 22,
      images: [
        "https://picsum.photos/seed/lightbar-1/800/800",
        "https://picsum.photos/seed/lightbar-2/800/800",
      ],
      categorySlug: "displays-and-hubs",
    },
    {
      name: "CNC Aluminum Dual-Axis Laptop Stand",
      slug: "cnc-aluminum-laptop-stand",
      description:
        "Foldable anodized aluminum riser with silicone grips supporting 13\" to 17\" laptops up to 8kg.",
      price: 249900,
      stock: 29,
      images: [
        "https://picsum.photos/seed/laptop-stand-1/800/800",
        "https://picsum.photos/seed/laptop-stand-2/800/800",
      ],
      categorySlug: "displays-and-hubs",
    },

    // Smart Gadgets & Carry
    {
      name: "10Gbps Tool-Free NVMe SSD Enclosure",
      slug: "10gbps-nvme-ssd-enclosure",
      description:
        "Finned thermal aluminum M.2 NVMe USB 3.2 Gen 2 enclosure with silicone heat pad and write-protect switch.",
      price: 199900,
      stock: 31,
      images: [
        "https://picsum.photos/seed/ssd-enclosure-1/800/800",
        "https://picsum.photos/seed/ssd-enclosure-2/800/800",
      ],
      categorySlug: "smart-gadgets-and-carry",
    },
    {
      name: "TagFinder Ultra-Slim Wallet Tracker",
      slug: "tagfinder-wallet-tracker",
      description:
        "1.6mm credit-card sized smart tracker compatible with Find My network, IP68 waterproof with 5-month wireless recharge.",
      price: 179900,
      stock: 44,
      images: [
        "https://picsum.photos/seed/wallet-tracker-1/800/800",
        "https://picsum.photos/seed/wallet-tracker-2/800/800",
      ],
      categorySlug: "smart-gadgets-and-carry",
    },
    {
      name: "Ballistic Nylon Tech Organizer Pouch",
      slug: "ballistic-nylon-tech-pouch",
      description:
        "Accordion-style weatherproof Cordura organizer for chargers, SSDs, dongles, SD cards, and cables with YKK AquaGuard zips.",
      price: 189900,
      stock: 27,
      images: [
        "https://picsum.photos/seed/tech-pouch-1/800/800",
        "https://picsum.photos/seed/tech-pouch-2/800/800",
      ],
      categorySlug: "smart-gadgets-and-carry",
    },
    {
      name: "AirBlower Cordless Desk & Keyboard Duster",
      slug: "airblower-cordless-keyboard-duster",
      description:
        "100,000 RPM brushless motor rechargeable air duster with precision brush nozzles for keyboards, cameras, and PC fans.",
      price: 269900,
      stock: 18,
      images: [
        "https://picsum.photos/seed/air-duster-1/800/800",
        "https://picsum.photos/seed/air-duster-2/800/800",
      ],
      categorySlug: "smart-gadgets-and-carry",
    },
  ];

  const productMap = new Map<string, { id: string; price: number }>();
  for (const prod of products) {
    const categoryId = categoryMap.get(prod.categorySlug);
    if (!categoryId) continue;

    const record = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        description: prod.description,
        price: prod.price,
        stock: prod.stock,
        images: prod.images,
        categoryId,
        isActive: true,
      },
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
    productMap.set(prod.slug, { id: record.id, price: record.price });
  }

  // Seed Reviews
  const reviewSeeds = [
    {
      userId: secondCustomer.id,
      slug: "studio-anc-wireless-headphones",
      rating: 5,
      comment: "Active noise cancellation easily silences metro and office noise.",
    },
    {
      userId: thirdCustomer.id,
      slug: "studio-anc-wireless-headphones",
      rating: 4,
      comment: "Multipoint switching between MacBook and phone works seamlessly.",
    },
    {
      userId: demoCustomer.id,
      slug: "pro-75-mechanical-keyboard",
      rating: 5,
      comment: "Heavy CNC aluminum body and super clean gasket typing feel.",
    },
    {
      userId: secondCustomer.id,
      slug: "gan-100w-4-port-charger",
      rating: 5,
      comment: "Replaced three separate bricks in my travel pouch with this one GaN charger.",
    },
    {
      userId: thirdCustomer.id,
      slug: "apex-8-in-1-usb-c-hub",
      rating: 5,
      comment: "4K 60Hz output plus 100W PD pass-through runs cool all day.",
    },
    {
      userId: secondCustomer.id,
      slug: "10gbps-nvme-ssd-enclosure",
      rating: 4,
      comment: "Sustained 950MB/s transfers when editing 4K footage directly off the drive.",
    },
    {
      userId: demoCustomer.id,
      slug: "ballistic-nylon-tech-pouch",
      rating: 5,
      comment: "Holds my GaN brick, SSD enclosure, hub, and braided cables neatly.",
    },
  ];

  for (const rev of reviewSeeds) {
    const product = productMap.get(rev.slug);
    if (!product) continue;

    await prisma.review.upsert({
      where: { userId_productId: { userId: rev.userId, productId: product.id } },
      update: { rating: rev.rating, comment: rev.comment },
      create: {
        userId: rev.userId,
        productId: product.id,
        rating: rev.rating,
        comment: rev.comment,
      },
    });
  }

  // Seed Demo Customer Cart
  const cart = await prisma.cart.upsert({
    where: { userId: demoCustomer.id },
    update: {},
    create: { userId: demoCustomer.id },
  });

  for (const slug of ["gan-100w-4-port-charger", "kevlar-braided-240w-usb-c-cable"]) {
    const prod = productMap.get(slug);
    if (!prod) continue;
    await prisma.cartItem.upsert({
      where: { cartId_productId: { cartId: cart.id, productId: prod.id } },
      update: {},
      create: { cartId: cart.id, productId: prod.id, quantity: 1 },
    });
  }

  // Seed Demo Customer Wishlist
  const wishlist = await prisma.wishlist.upsert({
    where: { userId: demoCustomer.id },
    update: {},
    create: { userId: demoCustomer.id },
  });

  for (const slug of ["ultrasharp-27-4k-usb-c-monitor", "precision-mx-wireless-mouse"]) {
    const prod = productMap.get(slug);
    if (!prod) continue;
    await prisma.wishlistItem.upsert({
      where: { wishlistId_productId: { wishlistId: wishlist.id, productId: prod.id } },
      update: {},
      create: { wishlistId: wishlist.id, productId: prod.id },
    });
  }

  // Seed Sample Orders (only if none exist yet)
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const headphones = productMap.get("studio-anc-wireless-headphones");
    const cable = productMap.get("kevlar-braided-240w-usb-c-cable");
    const hub = productMap.get("apex-8-in-1-usb-c-hub");
    const pouch = productMap.get("ballistic-nylon-tech-pouch");
    const charger = productMap.get("gan-100w-4-port-charger");

    if (headphones && cable) {
      await prisma.order.create({
        data: {
          userId: demoCustomer.id,
          status: OrderStatus.DELIVERED,
          total: headphones.price + cable.price * 2,
          shippingName: "Aarav Sharma",
          shippingPhone: "+91 9876543210",
          shippingLine1: "42 Indiranagar 100 Feet Road",
          shippingLine2: "Near Metro Station",
          shippingCity: "Bengaluru",
          shippingState: "Karnataka",
          shippingPincode: "560038",
          items: {
            create: [
              { productId: headphones.id, quantity: 1, price: headphones.price },
              { productId: cable.id, quantity: 2, price: cable.price },
            ],
          },
        },
      });
    }

    if (hub && pouch) {
      await prisma.order.create({
        data: {
          userId: demoCustomer.id,
          status: OrderStatus.SHIPPED,
          total: hub.price + pouch.price,
          shippingName: "Aarav Sharma",
          shippingPhone: "+91 9876543210",
          shippingLine1: "42 Indiranagar 100 Feet Road",
          shippingCity: "Bengaluru",
          shippingState: "Karnataka",
          shippingPincode: "560038",
          items: {
            create: [
              { productId: hub.id, quantity: 1, price: hub.price },
              { productId: pouch.id, quantity: 1, price: pouch.price },
            ],
          },
        },
      });
    }

    if (charger) {
      await prisma.order.create({
        data: {
          userId: secondCustomer.id,
          status: OrderStatus.PENDING,
          total: charger.price,
          shippingName: "Maya Patel",
          shippingPhone: "+91 9822011223",
          shippingLine1: "18 Linking Road, Bandra West",
          shippingCity: "Mumbai",
          shippingState: "Maharashtra",
          shippingPincode: "400050",
          items: {
            create: [{ productId: charger.id, quantity: 1, price: charger.price }],
          },
        },
      });
    }
  }

  console.log(
    `Seed complete (Tech Accessories & Gadgets). Admin: ${adminEmail} | Demo customer: customer@ecommerce.local`,
  );
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
