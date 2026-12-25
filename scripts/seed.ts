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
      tagline:
        "Handcrafted Devotional Poshak, CNC Creations & Custom Decor — Made in India.",
      contactEmail: "hello@shreejiva.in",
      contactPhone: "+91 99258 96748",
      address:
        "Shed No. 11, Silver Farm, Near Jivan Jyot Circle, Punagam, Varacha, Surat - 395011, Gujarat, India",
      businessHours: "Mon – Sat · 10:00 AM – 7:00 PM IST",
      socialLinks: {
        instagram: "https://www.instagram.com/shree_jiva_/",
      },
      headerNav: [
        { label: "Home", href: "/" },
        { label: "Products", href: "/products" },
        { label: "Pricing", href: "/pricing" },
        { label: "About", href: "/about" },
        { label: "Contact", href: "/contact" },
      ],
      headerCtaText: "Get in Touch",
      headerCtaUrl: "/contact",
      footerDescription:
        "Handcrafted Laddu Gopal Poshak, precision CNC & laser-cut creations, custom nameplates, and home & mandir essentials — crafted with care in Surat, Gujarat.",
      footerLinks: [
        { label: "Products", href: "/products" },
        { label: "Pricing", href: "/pricing" },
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
        title: "Shreejiva — Devotional Poshak, CNC Creations & Handcrafted Decor",
        description:
          "Shop handcrafted Laddu Gopal Poshak (Vagha), precision CNC & laser-cut products, custom nameplates, mandir decor, and unique gifts in India. Order easily on WhatsApp!",
        keywords: [
          "shreejiva",
          "laddu gopal poshak",
          "cnc cutting india",
          "laser cut products",
          "custom wooden nameplate",
          "mandir decor india",
          "handcrafted gifts surat",
        ],
        robotsIndex: true,
        robotsFollow: true,
      },
      features: {
        showServices: false,
        showBlogs: false,
        showFloatingInstagram: true,
        showFloatingCall: true,
      },
      whatsapp: {
        enabled: true,
        phoneNumber: "+91 99258 96748",
        buttonLabel: "Inquire on WhatsApp",
        defaultMessage:
          "Hello {{siteName}}, I would like to inquire about your products.",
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
        heading: "Handcrafted Creations & Precision CNC Craft",
        subheading: "Shreejiva · Made in India",
        description:
          "Explore Laddu Gopal Poshak, precision CNC & laser-cut products, custom nameplates, and timeless essentials for your home and mandir.",
        desktopImage:
          "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1800&q=85",
        mobileImage: "",
        ctaText: "Explore Products",
        ctaUrl: "/products",
        secondaryCtaText: "Custom Order",
        secondaryCtaUrl: "/contact",
        displayOrder: 0,
        isActive: true,
      },
      {
        heading: "Custom Sizes, Personalized Gifts & Devotional Poshak",
        subheading: "Made to Order",
        description:
          "Choose your preferred size or share your custom requirements on WhatsApp for quick pricing, previews, and easy ordering.",
        desktopImage:
          "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1800&q=85",
        mobileImage: "",
        ctaText: "Browse Collection",
        ctaUrl: "/products",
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
      summary:
        "Handcrafted Laddu Gopal Poshak, custom CNC & laser-cut creations, and thoughtful decor made in India.",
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
          subheading: "Crafted with Care",
          data: {
            items: [
              {
                icon: "Palette",
                title: "Fine Handcrafted Quality",
                description:
                  "Every piece — from intricate CNC creations to handmade devotional poshak — is finished with careful attention to detail.",
              },
              {
                icon: "Layers",
                title: "Made-to-Order & Custom Sizes",
                description:
                  "Choose from ready sizes or request custom dimensions, finishes, and designs tailored to your requirement.",
              },
              {
                icon: "Sparkles",
                title: "Easy WhatsApp Ordering",
                description:
                  "Get quick answers, pricing, custom previews, and direct order support right on WhatsApp.",
              },
            ],
          },
        },
        {
          id: "home-products",
          type: "products",
          order: 1,
          enabled: true,
          heading: "Signature Collection",
          subheading: "Featured Products",
          data: {
            limit: 4,
            featuredOnly: true,
            categorySlug: "",
            showCta: true,
            ctaText: "View all products",
            ctaUrl: "/products",
          },
        },
        {
          id: "home-cnc-pricing",
          type: "pricing",
          order: 2,
          enabled: true,
          heading: "Custom CNC Cutting Price List",
          subheading: "3D HDHMR Raw · Per Sq. Ft.",
          data: {
            materialLabel:
              "Get any custom design crafted in 3D HDHMR Raw at transparent per-square-foot rates",
            noteTitle: "Custom Color Finish Available — Extra Charge",
            noteDescription:
              "Prices shown above are for 3D HDHMR Raw finish only. Color & painting charges are extra — matte, gloss, textured, or metallic shades are customized exactly the way you want.",
            whatsappButtonLabel: "Inquire on WhatsApp",
            showEstimator: true,
            currency: "INR",
            tiers: [
              {
                label: "25 mm",
                price: 1000,
                unit: "sq. ft.",
                badge: "Slim 3D",
                popular: false,
                depthPercent: 30,
                description:
                  "Crisp low-relief 3D carving ideal for subtle highlights, mandir backdrops & sleek decor.",
                highlights: [
                  "3D HDHMR Raw material & CNC cutting",
                  "Any custom size & design supported",
                  "Clean sanded edges ready for finish",
                ],
              },
              {
                label: "50 mm",
                price: 2000,
                unit: "sq. ft.",
                badge: "Most Popular",
                popular: true,
                depthPercent: 60,
                description:
                  "Rich dimensional depth with dramatic light-and-shadow play for feature walls & statements.",
                highlights: [
                  "3D HDHMR Raw material & CNC cutting",
                  "Any custom size & design supported",
                  "Balanced depth for bold 3D appeal",
                ],
              },
              {
                label: "100 mm",
                price: 4000,
                unit: "sq. ft.",
                badge: "Deep Sculpted",
                popular: false,
                depthPercent: 100,
                description:
                  "Deep architectural 3D carving for luxury interiors, grand temples & signature installations.",
                highlights: [
                  "3D HDHMR Raw material & CNC cutting",
                  "Any custom size & design supported",
                  "Maximum 3D depth & bold presence",
                ],
              },
            ],
          },
        },
        {
          id: "home-what-we-do",
          type: "what_we_do",
          order: 3,
          enabled: true,
          heading: "Everything We Make at Shreejiva — Explained Simply",
          subheading: "About Our Work",
          data: {
            introParagraphs: [
              "Shreejiva is a Surat-based studio dedicated to custom CNC & laser-cut creations and handmade devotional poshak. Whether you are decorating your home, setting up a mandir, upgrading a shop or office, or dressing Laddu Gopal Ji, we craft quality pieces tailored to your exact requirement.",
              "We keep everything simple and transparent — no confusing steps or hidden prices. Pick any ready product from our catalog, or simply message us your size, reference photo, and preferred color on WhatsApp to get it custom-made.",
            ],
            categories: [
              {
                icon: "Layers",
                title: "CNC & 3D HDHMR Cutting Work",
                subtitle: "Custom Machine Carving",
                description:
                  "Using precision CNC machines, we carve any design deeply and cleanly into strong HDHMR, MDF, wood, and acrylic sheets — ideal for modern homes, temples, showrooms, and offices.",
                bullets: [
                  "3D HDHMR Raw rates: 25 mm (₹1,000), 50 mm (₹2,000), and 100 mm (₹4,000) per sq. ft.",
                  "Custom panels, TV backdrops, headboards, carved jali, and decorative partitions",
                  "Smooth sanded edges ready for raw use or paint finish",
                  "Custom color & painting available as per your choice (extra charge)",
                ],
                ctaText: "Explore Products",
                ctaUrl: "/products",
              },
              {
                icon: "Palette",
                title: "Laddu Gopal Poshak & Devotional Vagha",
                subtitle: "Handmade Shringar",
                description:
                  "We offer beautifully handmade Laddu Gopal / Thakorji Poshak (Vagha) with traditional embroidery, pearl work, stones, and festive detailing — thoughtfully crafted for daily darshan and special occasions.",
                bullets: [
                  "Multiple sizes available (Size 0, 1, 2, 3, 4, 6 & more) with clear size-wise pricing",
                  "Peacock feather, festive, floral, and designer seasonal styles",
                  "Rich hand finishing made with devotion and care",
                  "Choose your exact size on the product page and order easily on WhatsApp",
                ],
                ctaText: "Browse Laddu Gopal Poshak",
                ctaUrl: "/products?category=laddu-gopal-poshak",
              },
              {
                icon: "Award",
                title: "Mandir Art, Nameplates & Custom Decor",
                subtitle: "Personalized Creations",
                description:
                  "From serene pooja room designs to personalized entrance nameplates, we craft pieces that bring identity and warmth to your space — made to match your exact size and style.",
                bullets: [
                  "Sacred mandir back panels, Om & lotus motifs, and 3D mandalas",
                  "Custom home, flat, office, and shop nameplates in wood, MDF, or acrylic",
                  "Made-to-measure sizing so every piece fits neatly",
                  "Digital design preview shared before cutting for peace of mind",
                ],
                ctaText: "Request Custom Work",
                ctaUrl: "/contact",
              },
              {
                icon: "Cpu",
                title: "Custom Orders, Color Finishing & Bulk Work",
                subtitle: "Flexible & Growing Range",
                description:
                  "Our work goes beyond one category — we keep adding new CNC-machine products, utility items, and unique gift pieces. Share any idea with us and we help turn it into a finished product.",
                bullets: [
                  "Bring your own photo, sketch, or reference design for custom creation",
                  "Matte, gloss, textured, or metallic custom color finishes (charges extra)",
                  "Single custom pieces as well as bulk orders for designers, events & dealers",
                  "Protective packaging and reliable pan-India shipping from Surat, Gujarat",
                ],
                ctaText: "Contact Our Team",
                ctaUrl: "/contact",
              },
            ],
          },
        },
        {
          id: "home-how-it-works",
          type: "process",
          order: 4,
          enabled: true,
          heading: "How Ordering Works — Simple & Clear",
          subheading: "Four easy steps from your idea to safe doorstep delivery.",
          data: {
            steps: [
              {
                title: "Choose or Share",
                description:
                  "Pick a product from our website or send your size, photo, or idea directly on WhatsApp.",
              },
              {
                title: "Confirm Price & Preview",
                description:
                  "We share exact pricing (raw or with custom color) and a clear preview before work begins.",
              },
              {
                title: "Crafted with Care",
                description:
                  "Your piece is precision-cut or hand-finished, quality-checked, and colored if requested.",
              },
              {
                title: "Packed & Delivered",
                description:
                  "Every order is packed with protective cushioning and delivered safely across India.",
              },
            ],
            audienceTitle: "Who We Work For",
            audiences: [
              "Homeowners",
              "Interior Designers",
              "Architects",
              "Temples & Mandirs",
              "Shops & Showrooms",
              "Offices",
              "Devotees & Gift Buyers",
              "Bulk Buyers",
            ],
            noteHeading: "Not sure what size, thickness, or design to pick?",
            noteBody:
              "Just message us on WhatsApp in Gujarati, Hindi, or English — we will explain everything simply and suggest the best option for your budget.",
            ctaText: "Browse All Products",
            ctaUrl: "/products",
            showWhatsAppButton: true,
            whatsappButtonLabel: "Ask Us on WhatsApp",
          },
        },
        {
          id: "home-story",
          type: "text_image",
          order: 5,
          enabled: true,
          heading: "Thoughtful craftsmanship for every home & occasion",
          subheading: "Our Craft",
          data: {
            body: "At Shreejiva, every product is crafted with care — bringing together precision CNC & laser cutting, custom wooden & acrylic creations, and traditional handmade Laddu Gopal Poshak. From everyday home essentials to festive gifting, we focus on clean finish and reliable quality.",
            image:
              "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=1200&q=80",
            imageAlt: "Handcrafted decor and custom creations by Shreejiva",
            imagePosition: "right",
            ctaText: "Read our story",
            ctaUrl: "/about",
            highlights: [
              "Handcrafted devotional poshak in multiple sizes",
              "Custom CNC & laser-cut products, decor & nameplates",
              "Direct WhatsApp support & safe pan-India shipping",
            ],
          },
        },
        {
          id: "home-testimonials",
          type: "testimonials",
          order: 6,
          enabled: true,
          heading: "What our customers say",
          subheading: "Customer Reviews",
          data: { limit: 3, featuredOnly: true },
        },
        {
          id: "home-cta",
          type: "cta",
          order: 7,
          enabled: true,
          heading: "Looking for a custom order or bulk requirement?",
          subheading:
            "Message us on WhatsApp with your size, design reference, or quantity for quick pricing and order details.",
          data: {
            primaryCtaText: "Get a Custom Quote",
            primaryCtaUrl: "/contact",
            secondaryCtaText: "Browse products",
            secondaryCtaUrl: "/products",
            variant: "dark",
          },
        },
      ],
      seo: {
        title: "Shreejiva — Devotional Poshak, CNC Creations & Handcrafted Decor",
        description:
          "Explore handcrafted Laddu Gopal Poshak, precision CNC & laser-cut creations, custom nameplates, and home & mandir essentials from Shreejiva, Surat.",
        keywords: [
          "shreejiva",
          "laddu gopal poshak",
          "cnc products india",
          "laser cut creations",
          "handcrafted decor",
        ],
      },
    });
  }

  const existingAbout = await Page.findOne({ slug: "about" });
  if (!existingAbout) {
    await Page.create({
      title: "About Us",
      slug: "about",
      summary:
        "Handcrafted devotional poshak and precision CNC & laser-cut creations from Surat, Gujarat.",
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
          heading: "Handcrafted creations & precision CNC craftsmanship from Surat",
          subheading:
            "Shreejiva brings together traditional artistry and modern CNC & laser cutting to offer Laddu Gopal Poshak, custom nameplates, mandir & home decor, and made-to-order creations for Indian homes.",
          data: {
            badge: "About Shreejiva",
            primaryCtaText: "Explore Collection",
            primaryCtaUrl: "/products",
            secondaryCtaText: "Contact Us",
            secondaryCtaUrl: "/contact",
            image:
              "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1200&q=80",
            imageAlt: "Curated creations by Shreejiva",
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
                question: "Can I request a custom size or personalized product?",
                answer:
                  "Yes! Tap the WhatsApp button on any product or contact us with your size, text, or reference image and our team will share options and pricing.",
              },
              {
                question: "What types of products does Shreejiva offer?",
                answer:
                  "We offer handmade Laddu Gopal Poshak (Vagha) in multiple sizes along with precision CNC & laser-cut products, custom wooden/acrylic nameplates, jali decor, mandir essentials, and custom gifts.",
              },
              {
                question: "Do you deliver across India?",
                answer:
                  "Yes, every order is packed securely with protective cushioning and shipped pan-India from Surat, Gujarat.",
              },
            ],
          },
        },
      ],
      seo: {
        title: "About Us — Shreejiva",
        description:
          "Discover Shreejiva — handcrafted Laddu Gopal Poshak, precision CNC & laser-cut creations, custom nameplates, and decor made in Surat, Gujarat.",
      },
    });
  }

  const existingPricing = await Page.findOne({ slug: "pricing" });
  if (!existingPricing) {
    await Page.create({
      title: "Pricing",
      slug: "pricing",
      summary:
        "Transparent per-sq.ft. 3D HDHMR Raw CNC cutting rates (25 mm, 50 mm, 100 mm) with custom color options and instant price estimator.",
      status: "published",
      isSystem: false,
      showInNav: true,
      navOrder: 2,
      sections: [
        {
          id: "pricing-cnc-rates",
          type: "pricing",
          order: 0,
          enabled: true,
          heading: "Custom CNC Cutting Price List",
          subheading: "3D HDHMR Raw · Per Sq. Ft.",
          data: {
            materialLabel:
              "Get any custom design crafted in 3D HDHMR Raw at transparent per-square-foot rates",
            noteTitle: "Custom Color Finish Available — Extra Charge",
            noteDescription:
              "Prices shown above are for 3D HDHMR Raw finish only. Color & painting charges are extra — matte, gloss, textured, or metallic shades are customized exactly the way you want.",
            whatsappButtonLabel: "Inquire on WhatsApp",
            showEstimator: true,
            currency: "INR",
            tiers: [
              {
                label: "25 mm",
                price: 1000,
                unit: "sq. ft.",
                badge: "Slim 3D",
                popular: false,
                depthPercent: 30,
                description:
                  "Crisp low-relief 3D carving ideal for subtle highlights, mandir backdrops & sleek decor.",
                highlights: [
                  "3D HDHMR Raw material & CNC cutting",
                  "Any custom size & design supported",
                  "Clean sanded edges ready for finish",
                ],
              },
              {
                label: "50 mm",
                price: 2000,
                unit: "sq. ft.",
                badge: "Most Popular",
                popular: true,
                depthPercent: 60,
                description:
                  "Rich dimensional depth with dramatic light-and-shadow play for feature walls & statements.",
                highlights: [
                  "3D HDHMR Raw material & CNC cutting",
                  "Any custom size & design supported",
                  "Balanced depth for bold 3D appeal",
                ],
              },
              {
                label: "100 mm",
                price: 4000,
                unit: "sq. ft.",
                badge: "Deep Sculpted",
                popular: false,
                depthPercent: 100,
                description:
                  "Deep architectural 3D carving for luxury interiors, grand temples & signature installations.",
                highlights: [
                  "3D HDHMR Raw material & CNC cutting",
                  "Any custom size & design supported",
                  "Maximum 3D depth & bold presence",
                ],
              },
            ],
          },
        },
        {
          id: "pricing-faq",
          type: "faq",
          order: 1,
          enabled: true,
          heading: "Pricing & Custom Order FAQs",
          subheading: "Good to Know",
          data: {
            items: [
              {
                question: "Are color and painting charges included in these rates?",
                answer:
                  "No, the per sq. ft. prices shown above (25 mm ₹1,000, 50 mm ₹2,000, 100 mm ₹4,000) are for 3D HDHMR Raw finish only. Custom color, matte, gloss, textured, or metallic finishing charges are quoted extra as per your choice.",
              },
              {
                question: "How do I calculate the estimated price for my size?",
                answer:
                  "Multiply Width (ft) × Height (ft) to get total square feet, then multiply by your chosen thickness rate. You can also use the Quick Estimate Calculator above and send it directly on WhatsApp.",
              },
              {
                question: "Can I send my own design photo or custom size?",
                answer:
                  "Yes! Share your design reference, sketch, or required dimensions on WhatsApp. We will confirm exact pricing and share a digital preview before starting CNC cutting.",
              },
              {
                question: "Do you offer bulk pricing or pan-India shipping?",
                answer:
                  "Yes, we welcome single custom pieces as well as bulk orders for interior designers, architects, and showrooms. Every order is securely packed and shipped pan-India from Surat, Gujarat.",
              },
            ],
          },
        },
      ],
      seo: {
        title: "CNC Cutting Price List — 3D HDHMR Raw Rates | Shreejiva",
        description:
          "Check transparent per-square-foot 3D HDHMR Raw CNC cutting rates at Shreejiva: 25 mm ₹1,000, 50 mm ₹2,000, and 100 mm ₹4,000 per sq. ft. Custom color available extra.",
        keywords: [
          "shreejiva pricing",
          "cnc cutting price per sq ft",
          "3d hdhmr raw price",
          "25mm 50mm 100mm cnc price india",
          "cnc cutting surat rate",
        ],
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
