// CLI seeding script — demonstrates process.argv & process.exit (Lecture 6)
// Usage: npm run seed            (import sample data)
//        npm run seed:destroy    (wipe all data)
const env = require('../src/config/env');
const connectDB = require('../src/config/db');
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Order = require('../src/models/Order');
const Cart = require('../src/models/Cart');

const flag = process.argv[2];

const importData = async () => {
  await Promise.all([User.deleteMany(), Product.deleteMany(), Order.deleteMany(), Cart.deleteMany()]);
  await User.create([
    { name: 'Admin', email: 'admin@shopsphere.com', password: 'Admin@123', role: 'admin' },
    { name: 'Tech Hub Store', email: 'seller@shopsphere.com', password: 'Seller@123', role: 'seller' },
    { name: 'Style Lane Co.', email: 'seller2@shopsphere.com', password: 'Seller@123', role: 'seller' },
    { name: 'Riya Customer', email: 'customer@shopsphere.com', password: 'Customer@123', role: 'customer', address: 'Gurugram, Haryana' },
  ]);
  const s1 = await User.findOne({ email: 'seller@shopsphere.com' });   // Tech Hub Store
  const s2 = await User.findOne({ email: 'seller2@shopsphere.com' });  // Style Lane Co.
  const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=70`;
  const p = (seller, brand, name, category, price, mrp, stock, rating, numReviews, photo, description) =>
    ({ seller: seller._id, brand, name, category, price, mrp, stock, rating, numReviews, images: [img(photo)], description });
  await Product.create([
    // Electronics - Tech Hub
    p(s1, 'Auralis', 'Air Pro True Wireless Earbuds', 'electronics', 3499, 5999, 40, 4.5, 2184, '1606841837239-c5a1a4a07af7', 'Active noise cancellation, 30-hour total battery with the wireless charging case, IPX4 sweat resistance and low-latency gaming mode.'),
    p(s1, 'Auralis', 'Studio Wireless Over-Ear Headphones', 'electronics', 4999, 8499, 25, 4.6, 1342, '1505740420928-5e560c06d30e', 'Hybrid ANC, 40mm drivers, 50-hour playtime and plush memory-foam ear cushions for all-day comfort.'),
    p(s1, 'KeyForge', 'K75 Hot-Swappable Mechanical Keyboard', 'electronics', 4299, 5999, 25, 4.7, 864, '1587829741301-dc798b83add3', 'Compact 75% layout with gasket mount, tactile switches, PBT keycaps and Bluetooth, 2.4GHz and USB-C connectivity.'),
    p(s1, 'Pulse', 'Active Smartwatch with AMOLED Display', 'electronics', 2999, 6999, 60, 4.2, 3910, '1546868871-7041f2a55e12', '1.4-inch AMOLED screen, heart-rate and SpO2 tracking, 100+ sport modes, GPS and a 10-day battery.'),
    p(s1, 'Lumen', 'Mirrorless Camera Kit with 18-55mm Lens', 'electronics', 42999, 49999, 6, 4.8, 212, '1526170375885-4d8ecf77b99f', '24.2MP APS-C sensor, 4K video, fast hybrid autofocus, built-in Wi-Fi and a bright vari-angle touchscreen.'),
    p(s1, 'Aero', 'Slate 14 Ultrabook, 16GB RAM / 512GB SSD', 'electronics', 64999, 74999, 9, 4.6, 487, '1496181133206-80ce9b88a853', 'Thin and light 14-inch laptop with a 2.8K display, all-day battery, backlit keyboard and fast charging.'),
    // Fashion - Style Lane
    p(s2, 'Everlane Basics', 'Crew Neck Tee, Organic Cotton', 'fashion', 699, 999, 120, 4.3, 5201, '1521572163474-6864f9cf17ab', 'Soft 180 GSM organic cotton, pre-shrunk, regular fit with a reinforced collar that keeps its shape wash after wash.'),
    p(s2, 'Indigo & Co', 'Slim Tapered Stretch Denim Jeans', 'fashion', 1999, 3299, 45, 4.4, 1876, '1542272604-787c3835535d', 'Mid-rise slim tapered fit in stretch denim with a classic five-pocket design and fade-resistant dye.'),
    p(s2, 'Coastline', 'Polarised UV400 Sunglasses', 'fashion', 1499, 2499, 4, 4.5, 932, '1572635196237-14b3f281503f', 'Lightweight frame with polarised lenses, 100% UV400 protection and a hard travel case included.'),
    // Footwear - Style Lane
    p(s2, 'Stride', 'Velocity Running Sneakers', 'footwear', 3999, 5499, 30, 4.5, 2640, '1542291026-7eec264c27ff', 'Breathable knit upper, responsive foam midsole and a high-traction outsole built for daily runs.'),
    p(s2, 'Court', 'Classic Low-Top Sneakers', 'footwear', 2799, 3999, 35, 4.4, 1102, '1491553895911-0055eca6402d', 'Everyday leather-look sneakers with a cushioned insole and a durable vulcanised rubber sole.'),
    // Accessories
    p(s1, 'Northpeak', '30L Travel Backpack with Laptop Sleeve', 'accessories', 1899, 2999, 35, 4.5, 3018, '1553062407-98eeb64c6a62', 'Water-resistant fabric, padded 16-inch laptop compartment, hidden anti-theft pocket and breathable back panel.'),
    p(s2, 'Heritage', 'Full-Grain Leather Tote Bag', 'accessories', 3499, 5499, 14, 4.6, 644, '1548036328-c9fa89d128fa', 'Hand-finished full-grain leather with a roomy interior, inner zip pocket and reinforced shoulder straps.'),
    p(s1, 'Meridian', 'Classic Analog Wristwatch, Steel Case', 'accessories', 5499, 8999, 18, 4.7, 718, '1523275335684-37898b6baf30', 'Japanese quartz movement, sapphire-coated glass, 5ATM water resistance and a genuine leather strap.'),
  ]);
  await Product.syncIndexes();
  console.log('✅ Sample data imported');
  console.log('   admin@shopsphere.com / Admin@123\n   seller@shopsphere.com / Seller@123\n   customer@shopsphere.com / Customer@123');
};

const destroyData = async () => {
  await Promise.all([User.deleteMany(), Product.deleteMany(), Order.deleteMany(), Cart.deleteMany()]);
  console.log('🗑️  All data removed');
};

(async () => {
  if (!['--import', '--destroy'].includes(flag)) {
    console.log('Usage: node seed/seed.js --import | --destroy');
    process.exit(1);
  }
  await connectDB();
  try {
    flag === '--import' ? await importData() : await destroyData();
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
})();
