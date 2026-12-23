import "dotenv/config";
import dotenv from "dotenv";
import path from "path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../src/models/Admin";
import WebsiteSettings from "../src/models/WebsiteSettings";
import Banner from "../src/models/Banner";
import Category from "../src/models/Category";
import Product from "../src/models/Product";
import Service from "../src/models/Service";
import Blog from "../src/models/Blog";
import Testimonial from "../src/models/Testimonial";
import Page from "../src/models/Page";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();
  const adminName = process.env.SEED_ADMIN_NAME?.trim() || "Site Administrator";

  if (!mongoUri) {
    throw new Error("MONGODB_URI is required. Set it in .env.local before running seed.");
  }
  if (!adminEmail || !adminPassword || adminPassword.length < 8) {
    throw new Error(
      "SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (min 8 chars) must be set in .env.local or your shell environment."
    );
  }

  console.log("Connecting to MongoDB...");
  await mongoose.connect(mongoUri);

  // 1. Seed super_admin (idempotent)
  let admin = await Admin.findOne({ email: adminEmail });
  if (!admin) {
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(adminPassword, salt);
    admin = await Admin.create({
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "super_admin",
      status: "active",
    });
    console.log(`Created super_admin: ${adminEmail}`);
  } else {
    console.log(`Admin already exists: ${adminEmail}`);
  }

  // 2. Website Settings
  const existingSettings = await WebsiteSettings.findOne({ key: "default" });
  if (!existingSettings) {
    await WebsiteSettings.create({
      key: "default",
      siteName: "Shreejiva",
      tagline: "Precision CNC Wall Cutting & Designer MDF Panel Art — Crafted in India.",
      contactEmail: "hello@shreejiva.in",
      contactPhone: "+91 95860 00395",
      address: "Surat, Gujarat, India",
      businessHours: "Mon – Sat · 10:00 AM – 7:00 PM IST",
      socialLinks: {
        instagram: "https://instagram.com",
      },
      headerNav: [
        { label: "Home", href: "/" },
        { label: "Products", href: "/products" },
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
      ],
      headerCtaText: "Get in Touch",
      headerCtaUrl: "/contact",
      footerDescription:
        "Handcrafted CNC & laser-cut MDF wall panels, 3D mandala art, carved jali panels, and personalized wooden nameplates — designed and crafted in Surat, Gujarat.",
      footerLinks: [
        { label: "Products", href: "/products" },
        { label: "About Us", href: "/about" },
        { label: "Contact", href: "/contact" },
      ],
      copyrightText: "© 2026 Shreejiva. All rights reserved.",
      themeColors: {
        primary: "#1b4332",
        secondary: "#111315",
        accent: "#b45309",
        background: "#faf9f7",
        foreground: "#111315",
      },
      seoDefaults: {
        title: "Shreejiva — CNC Wall Cutting & Designer MDF Panel Art",
        description:
          "Shop precision CNC wall cutting, 3D MDF panel art, mandala wall decor, carved jali panels, and custom wooden nameplates in India. Order easily on WhatsApp!",
        keywords: [
          "shreejiva",
          "cnc wall cutting india",
          "mdf panel art",
          "laser cut wall art",
          "3d mandala wall decor",
          "custom wooden nameplate",
          "cnc jali panel surat",
        ],
        robotsIndex: true,
        robotsFollow: true,
      },
      features: {
        showServices: false,
        showBlogs: false,
        showFloatingInstagram: true,
      },
      whatsapp: {
        enabled: true,
        phoneNumber: "+91 95860 00395",
        buttonLabel: "Inquire on WhatsApp",
        defaultMessage:
          "Hello {{siteName}}, I would like to inquire about your CNC wall art & MDF panel designs.",
        productMessageTemplate: [
          "Hello {{siteName}}, I am interested in *{{productName}}* ({{price}}).",
          "SKU: {{sku}}",
          "Link: {{productUrl}}",
          "Please share size options, finish, and customization details.",
        ].join("\n"),
        showFloatingButton: true,
      },
      analyticsEnabled: true,
    });
    console.log("Seeded WebsiteSettings.");
  }

  // 3. Banners
  if ((await Banner.countDocuments()) === 0) {
    await Banner.insertMany([
      {
        heading: "Precision CNC Wall Art & Designer MDF Panels",
        subheading: "Shreejiva · Crafted in India",
        description:
          "Elevate living rooms, bedrooms, and pooja spaces with finely carved MDF wall panels, 3D mandalas, and modern architectural art.",
        desktopImage:
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&q=85",
        mobileImage: "",
        ctaText: "Explore Collection",
        ctaUrl: "/products",
        secondaryCtaText: "Custom Order",
        secondaryCtaUrl: "/contact",
        displayOrder: 0,
        isActive: true,
      },
      {
        heading: "Custom Sizes, Jali Panels & Signature Nameplates",
        subheading: "Made to Order",
        description:
          "Share your wall dimensions or family name on WhatsApp and get a crisp digital design preview before CNC cutting.",
        desktopImage:
          "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1800&q=85",
        mobileImage: "",
        ctaText: "View Nameplates",
        ctaUrl: "/products?category=nameplates",
        secondaryCtaText: "About Shreejiva",
        secondaryCtaUrl: "/about",
        displayOrder: 1,
        isActive: true,
      },
    ]);
    console.log("Seeded Banners.");
  }

  // 4. Categories
  const categoryDefs = [
    {
      name: "Mandala & Spiritual Art",
      slug: "mandala-wall-art",
      type: "product" as const,
      description: "Multi-layer 3D lotus mandalas, sacred motifs, and pooja room wall art.",
      image:
        "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=800&q=80",
      displayOrder: 0,
    },
    {
      name: "3D MDF Wall Panels",
      slug: "mdf-wall-panels",
      type: "product" as const,
      description: "Carved CNC architectural wall panels, wave textures, and jali partitions.",
      image:
        "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
      displayOrder: 1,
    },
    {
      name: "Modern Geometric Art",
      slug: "geometric-wall-art",
      type: "product" as const,
      description: "Minimalist triptych sets and clean line-art CNC panels for modern interiors.",
      image:
        "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
      displayOrder: 2,
    },
    {
      name: "Custom Nameplates",
      slug: "nameplates",
      type: "product" as const,
      description: "Personalized entrance nameplates crafted in weather-sealed MDF & acrylic.",
      image:
        "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80",
      displayOrder: 3,
    },
  ];

  const catMap: Record<string, mongoose.Types.ObjectId> = {};
  for (const def of categoryDefs) {
    let cat = await Category.findOne({ slug: def.slug });
    if (!cat) {
      cat = await Category.create({ ...def, isActive: true });
    }
    catMap[def.slug] = cat._id as mongoose.Types.ObjectId;
  }

  // 5. Products
  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany([
      {
        name: "3D Lotus Mandala MDF Wall Art",
        slug: "3d-lotus-mandala-mdf-wall-art",
        sku: "SJ-MA-101",
        shortDescription:
          "Intricate multi-layer CNC laser-cut lotus mandala panel for living rooms, pooja corners, and foyers.",
        description:
          "<p>Bring serene depth to your walls with our signature 3D Lotus Mandala wall art. Precision-cut from high-density MDF with crisp detailing and a smooth matte finish.</p><h3>Highlights</h3><ul><li>Clean splinter-free CNC &amp; laser finish</li><li>Lightweight &amp; wall-mounting ready</li><li>Custom sizes &amp; paint colors available on WhatsApp</li></ul>",
        price: 1899,
        compareAtPrice: 2499,
        currency: "INR",
        stock: 25,
        category: catMap["mandala-wall-art"],
        images: [
          {
            url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1000&q=85",
            alt: "3D Lotus Mandala MDF Wall Art by Shreejiva",
          },
        ],
        specifications: [
          { label: "Material", value: "6mm + 6mm High-Density MDF" },
          { label: "Size", value: "24 × 24 inches" },
          { label: "Finish", value: "Matte Deco / Custom Color" },
        ],
        featured: true,
        status: "published",
        seo: {
          title: "3D Lotus Mandala MDF Wall Art — Shreejiva",
          description:
            "Shop 24×24 inch 3D Lotus Mandala CNC laser-cut MDF wall art for living rooms and pooja rooms. Pan-India delivery.",
          keywords: ["lotus mandala wall art", "mdf wall art", "shreejiva"],
        },
      },
      {
        name: "Minimalist Geometric Wall Panels (Set of 3)",
        slug: "minimalist-geometric-wall-panels-set-3",
        sku: "SJ-GA-102",
        shortDescription:
          "Architectural 3-piece CNC-cut MDF triptych crafted for modern sofas, bedrooms, and office walls.",
        description:
          "<p>A refined contemporary wall art trio featuring clean geometric lines and subtle shadow depth. Pairs effortlessly with neutral interiors and warm lighting.</p>",
        price: 2199,
        compareAtPrice: 2899,
        currency: "INR",
        stock: 18,
        category: catMap["geometric-wall-art"],
        images: [
          {
            url: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=85",
            alt: "Minimalist geometric MDF wall panel trio",
          },
        ],
        specifications: [
          { label: "Set Contents", value: "3 Matching Panels" },
          { label: "Each Panel", value: "12 × 24 inches" },
          { label: "Thickness", value: "6mm Solid MDF" },
        ],
        featured: true,
        status: "published",
      },
      {
        name: "Personalized Family Wooden Nameplate",
        slug: "personalized-family-wooden-nameplate",
        sku: "SJ-NP-201",
        shortDescription:
          "Custom CNC-cut dual-tone MDF entrance nameplate with raised acrylic lettering and warm finish.",
        description:
          "<p>Give your home entrance a distinguished signature with a personalized nameplate. Share your text on WhatsApp to receive a free digital preview before production.</p>",
        price: 1299,
        compareAtPrice: 1699,
        currency: "INR",
        stock: 40,
        category: catMap["nameplates"],
        images: [
          {
            url: "https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1000&q=85",
            alt: "Personalized wooden family nameplate",
          },
        ],
        specifications: [
          { label: "Material", value: "Weather-Sealed MDF + Acrylic Letters" },
          { label: "Size", value: "18 × 10 inches (Customizable)" },
          { label: "Preview", value: "Free Design Preview on WhatsApp" },
        ],
        featured: true,
        status: "published",
      },
      {
        name: "Carved CNC Jali Decorative Wall Panel",
        slug: "carved-cnc-jali-decorative-wall-panel",
        sku: "SJ-WP-301",
        shortDescription:
          "Full-height precision CNC carved jali panel ideal for living room partitions, mandirs, and backdrop walls.",
        description:
          "<p>Designed for interior architects and homeowners seeking crisp geometric or floral symmetry. Available in raw paint-ready MDF or finished matte deco shades.</p>",
        price: 3499,
        compareAtPrice: 4299,
        currency: "INR",
        stock: 15,
        category: catMap["mdf-wall-panels"],
        images: [
          {
            url: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1000&q=85",
            alt: "Carved CNC jali MDF wall panel",
          },
        ],
        specifications: [
          { label: "Material", value: "12mm HDHMR / High-Density MDF" },
          { label: "Size", value: "4 × 2 feet (Custom Sizes Available)" },
          { label: "Finish", value: "Raw / Primer / Painted" },
        ],
        featured: true,
        status: "published",
      },
      {
        name: "Sacred Om & Floral Pooja Room Panel",
        slug: "sacred-om-floral-pooja-room-panel",
        sku: "SJ-MA-105",
        shortDescription:
          "Graceful CNC-cut Om centerpiece framed in delicate lotus petals — tailored for modern home mandirs.",
        description:
          "<p>Crafted to elevate home temples and serene meditation spaces. Backlit LED mounting compatible for a warm ambient halo glow.</p>",
        price: 1599,
        compareAtPrice: 2099,
        currency: "INR",
        stock: 22,
        category: catMap["mandala-wall-art"],
        images: [
          {
            url: "https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1000&q=85",
            alt: "Sacred Om floral pooja room wall panel",
          },
        ],
        specifications: [
          { label: "Material", value: "8mm High-Density MDF" },
          { label: "Size", value: "18 × 18 inches" },
          { label: "Backlight Ready", value: "Yes (LED strip compatible)" },
        ],
        featured: false,
        status: "published",
      },
      {
        name: "Modern Wave Texture 3D Wall Panel",
        slug: "modern-wave-texture-3d-wall-panel",
        sku: "SJ-WP-304",
        shortDescription:
          "Sculpted flowing CNC wave panel creating refined light-and-shadow rhythm across feature walls.",
        description:
          "<p>Ideal for TV unit backdrops, bed headboards, reception lobbies, and boutique interiors. Custom multi-panel sizing supported.</p>",
        price: 2699,
        compareAtPrice: 3299,
        currency: "INR",
        stock: 14,
        category: catMap["mdf-wall-panels"],
        images: [
          {
            url: "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=1000&q=85",
            alt: "Modern wave texture 3D MDF wall panel",
          },
        ],
        specifications: [
          { label: "Material", value: "18mm Fluted HDHMR / MDF" },
          { label: "Size", value: "3 × 2 feet per panel" },
          { label: "Application", value: "TV Wall / Headboard / Lobby" },
        ],
        featured: false,
        status: "published",
      },
    ]);
    console.log("Seeded Products.");
  }

  // 6. Testimonials (Customer Reviews)
  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.insertMany([
      {
        customerName: "Neha Patel",
        designation: "Homeowner",
        company: "Surat",
        rating: 5,
        review:
          "Ordered the 3D Lotus Mandala wall art for our living room — the CNC cutting finish is super clean and smooth. Everyone who visits asks where we got it from!",
        featured: true,
        isActive: true,
        displayOrder: 0,
      },
      {
        customerName: "Rohan Desai",
        designation: "Architect",
        company: "Ahmedabad",
        rating: 5,
        review:
          "The carved jali MDF panels we sourced from Shreejiva had razor-sharp symmetry and smooth edges ready for painting. Great craftsmanship and reliable delivery.",
        featured: true,
        isActive: true,
        displayOrder: 1,
      },
      {
        customerName: "Kavita Shah",
        designation: "Interior Stylist",
        company: "Vadodara",
        rating: 5,
        review:
          "Ordering a custom family nameplate on WhatsApp was effortless. They shared a preview quickly and the final wooden finish matched our entryway perfectly.",
        featured: true,
        isActive: true,
        displayOrder: 2,
      },
    ]);
    console.log("Seeded Testimonials.");
  }

  // 7. System Pages
  const existingHome = await Page.findOne({ slug: "home" });
  if (!existingHome) {
    await Page.create({
      title: "Home",
      slug: "home",
      summary: "Precision CNC wall cutting, 3D MDF panel art, and custom wooden nameplates.",
      status: "published",
      isSystem: true,
      showInNav: false,
      navOrder: 0,
      sections: [
        {
          id: "home-features",
          type: "features",
          order: 0,
          enabled: true,
          heading: "Why choose Shreejiva",
          subheading: "Precision Craftsmanship",
          data: {
            items: [
              {
                icon: "Palette",
                title: "Razor-Sharp CNC Detailing",
                description:
                  "Intricate patterns cut cleanly from high-density MDF and HDHMR with smooth sanded edges.",
              },
              {
                icon: "Layers",
                title: "Made-to-Measure Panels",
                description:
                  "Custom sizes, thickness, and matte deco finishes matched seamlessly to your interior walls.",
              },
              {
                icon: "Sparkles",
                title: "Preview Before Cutting",
                description:
                  "Share your wall size or name on WhatsApp and approve a digital design preview before we craft it.",
              },
            ],
          },
        },
        {
          id: "home-products",
          type: "products",
          order: 1,
          enabled: true,
          heading: "Signature CNC Wall Art",
          subheading: "Featured Collection",
          data: {
            limit: 4,
            featuredOnly: true,
            categorySlug: "",
            showCta: true,
            ctaText: "View all designs",
            ctaUrl: "/products",
          },
        },
        {
          id: "home-story",
          type: "text_image",
          order: 2,
          enabled: true,
          heading: "Architectural warmth carved into every wall",
          subheading: "Our Craft",
          data: {
            body: "Every Shreejiva panel begins with balanced artistic proportion and high-precision CNC cutting. From calm pooja room mandalas and fluted 3D backdrops to personalized entrance nameplates, we transform blank walls into timeless statements.",
            image:
              "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=1200&q=80",
            imageAlt: "Modern textured MDF feature wall design",
            imagePosition: "right",
            ctaText: "Read our story",
            ctaUrl: "/about",
            highlights: [
              "High-density MDF & moisture-resistant HDHMR options",
              "Custom sizes for living rooms, mandirs & commercial spaces",
              "Direct WhatsApp design approval & safe pan-India shipping",
            ],
          },
        },
        {
          id: "home-testimonials",
          type: "testimonials",
          order: 3,
          enabled: true,
          heading: "What our customers say",
          subheading: "Customer Reviews",
          data: { limit: 3, featuredOnly: true },
        },
        {
          id: "home-cta",
          type: "cta",
          order: 4,
          enabled: true,
          heading: "Planning a custom CNC wall panel or nameplate?",
          subheading:
            "Send your wall size, design reference, or text directly on WhatsApp for a quick preview and quote.",
          data: {
            primaryCtaText: "Get a Custom Quote",
            primaryCtaUrl: "/contact",
            secondaryCtaText: "Browse designs",
            secondaryCtaUrl: "/products",
            variant: "dark",
          },
        },
      ],
      seo: {
        title: "Shreejiva — CNC Wall Cutting & Designer MDF Panel Art",
        description:
          "Shop precision CNC wall cutting, 3D MDF panel art, mandala wall decor, carved jali panels, and custom wooden nameplates in India.",
        keywords: [
          "shreejiva",
          "cnc wall art",
          "mdf wall panels",
          "laser cut wall decor",
        ],
      },
    });
  }

  const existingAbout = await Page.findOne({ slug: "about" });
  if (!existingAbout) {
    await Page.create({
      title: "About Us",
      slug: "about",
      summary: "Precision CNC wall cutting and designer MDF panel art crafted in Surat, Gujarat.",
      status: "published",
      isSystem: true,
      showInNav: false,
      navOrder: 1,
      sections: [
        {
          id: "about-hero",
          type: "hero",
          order: 0,
          enabled: true,
          heading: "Precision CNC wall art crafted for modern Indian spaces",
          subheading:
            "Shreejiva blends fine artistic design with high-precision CNC & laser cutting to create 3D MDF wall panels, mandalas, jali partitions, and personalized entrance nameplates.",
          data: {
            badge: "About Shreejiva",
            primaryCtaText: "Explore Collection",
            primaryCtaUrl: "/products",
            secondaryCtaText: "Contact Us",
            secondaryCtaUrl: "/contact",
            image:
              "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
            imageAlt: "Designer wall decor living room by Shreejiva",
            alignment: "left",
          },
        },
        {
          id: "about-faq",
          type: "faq",
          order: 1,
          enabled: true,
          heading: "Frequently Asked Questions",
          subheading: "Good to know",
          data: {
            items: [
              {
                question: "Can I order a custom size or design for my wall?",
                answer:
                  "Yes! Click the WhatsApp button on any design or contact us with your wall dimensions and we will share a digital preview before CNC cutting.",
              },
              {
                question: "What material thickness and finishes do you offer?",
                answer:
                  "We work with 6mm, 8mm, 12mm, and 18mm high-density MDF and HDHMR — available in raw paint-ready, primed, or matte deco painted finishes.",
              },
              {
                question: "Do you deliver CNC panels across India?",
                answer:
                  "Yes, every panel is packed securely with protective corner cushioning and shipped pan-India from Surat, Gujarat.",
              },
            ],
          },
        },
      ],
      seo: {
        title: "About Us — Shreejiva CNC Wall Art Studio",
        description:
          "Discover Shreejiva — precision CNC wall cutting, 3D MDF panels, mandala decor, and custom nameplates crafted in Surat, Gujarat.",
      },
    });
  }

  void Service;
  void Blog;

  console.log("Seed completed successfully!");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
