/**
 * Development seed script — idempotent demo data for the Garage Platform.
 *
 *   npm run seed
 *
 * Creates sample users (admin / mechanic / customer), brands, categories,
 * vehicles, services, a cart, and a review. Existing records are left unchanged.
 */
import mongoose from 'mongoose';
import env from '../src/config/env.js';
import User from '../src/models/User.js';
import Brand from '../src/models/Brand.js';
import Category from '../src/models/Category.js';
import Vehicle from '../src/models/Vehicle.js';
import Service from '../src/models/Service.js';
import Cart from '../src/models/Cart.js';
import Review from '../src/models/Review.js';

const img = (seed) => `https://picsum.photos/seed/${seed}/800/520`;

async function findOrCreate(Model, filter, document) {
  const existing = await Model.findOne(filter);
  return existing || Model.create(document);
}

async function seed() {
  await mongoose.connect(env.MONGO_URI);
  console.log(`Connected to MongoDB: ${mongoose.connection.name}`);

  try {
    // create() runs the User pre-save password hashing hook for new users
    await Promise.all([
      findOrCreate(User, { email: 'admin@garage.local' }, {
        name: 'Platform Admin', email: 'admin@garage.local', password: 'password123',
        role: 'admin', phone: '+91 90000 00001',
      }),
      findOrCreate(User, { email: 'mechanic@garage.local' }, {
        name: 'Ravi Kumar', email: 'mechanic@garage.local', password: 'password123',
        role: 'mechanic', phone: '+91 90000 00002',
      }),
    ]);
    const customer = await findOrCreate(User, { email: 'customer@garage.local' }, {
      name: 'Demo Customer', email: 'customer@garage.local', password: 'password123',
      role: 'customer', phone: '+91 90000 00003',
    });

    const brandNames = ['Maruti Suzuki', 'Hyundai', 'Toyota', 'Honda', 'Tata', 'Mahindra'];
    const brands = await Promise.all(
      brandNames.map((name) => findOrCreate(Brand, { name }, { name }))
    );
    const categoryData = [
      { name: 'SUV', description: 'Sport utility vehicles' },
      { name: 'Sedan', description: 'Comfortable four-door cars' },
      { name: 'Hatchback', description: 'Compact city cars' },
      { name: 'EV', description: 'Electric vehicles' },
      { name: 'Luxury', description: 'Premium vehicles' },
    ];
    const categories = await Promise.all(
      categoryData.map((category) => findOrCreate(Category, { name: category.name }, category))
    );
    const byBrand = Object.fromEntries(brands.map((brand) => [brand.name, brand._id]));
    const byCat = Object.fromEntries(categories.map((category) => [category.name, category._id]));

    const vehicleData = [
      {
        brandName: 'Maruti Suzuki', categoryName: 'Hatchback',
        title: 'Maruti Suzuki Swift ZXi', price: 820000, year: 2022, mileage: 18400,
        fuelType: 'petrol', transmission: 'manual', stock: 3,
        images: [img('swift-1'), img('swift-2')],
        specs: { Engine: '1197 cc', Power: '89 bhp', Color: 'Pearl Arctic White', Seats: '5' },
        description: 'Well-maintained Swift ZXi with full service history, alloy wheels and a peppy 1.2L engine. Ideal city daily driver.',
      },
      {
        brandName: 'Hyundai', categoryName: 'SUV',
        title: 'Hyundai Creta SX(O)', price: 1680000, year: 2023, mileage: 9600,
        fuelType: 'diesel', transmission: 'automatic', stock: 2,
        images: [img('creta-1'), img('creta-2')],
        specs: { Engine: '1493 cc', Power: '113 bhp', Color: 'Phantom Black', Drive: 'FWD' },
        description: 'Top-spec Creta with sunroof, ventilated seats and connected car tech. Single owner, dealer-serviced.',
      },
      {
        brandName: 'Toyota', categoryName: 'Sedan',
        title: 'Toyota Camry Hybrid', price: 2850000, year: 2023, mileage: 7200,
        fuelType: 'hybrid', transmission: 'automatic', stock: 1,
        images: [img('camry-1'), img('camry-2')],
        specs: { Engine: '2487 cc', Power: '215 bhp', Color: 'Attitude Black', Mileage: '19.0 kmpl' },
        description: 'Flagship hybrid sedan. Effortless ride, exceptional fuel economy and Toyota reliability in one package.',
      },
      {
        brandName: 'Tata', categoryName: 'EV',
        title: 'Tata Nexon EV Max', price: 1920000, year: 2023, mileage: 8100,
        fuelType: 'electric', transmission: 'automatic', stock: 2,
        images: [img('nexon-ev-1'), img('nexon-ev-2')],
        specs: { Battery: '40.5 kWh', Range: '437 km', Power: '127 bhp', Charging: 'DC 50 kW' },
        description: 'Zero-emission compact SUV with class-leading range and fast charging. Includes home charger.',
      },
      {
        brandName: 'Honda', categoryName: 'Sedan',
        title: 'Honda City ZX CVT', price: 1390000, year: 2022, mileage: 22500,
        fuelType: 'petrol', transmission: 'automatic', stock: 4,
        images: [img('city-1'), img('city-2')],
        specs: { Engine: '1498 cc', Power: '119 bhp', Color: 'Lunar Silver', Seats: '5' },
        description: 'Refined CVT City with sunroof and Honda Sensing safety suite. Clean title, accident-free.',
      },
      {
        brandName: 'Mahindra', categoryName: 'SUV',
        title: 'Mahindra XUV700 AX7', price: 2260000, year: 2023, mileage: 11000,
        fuelType: 'diesel', transmission: 'automatic', stock: 1,
        images: [img('xuv700-1'), img('xuv700-2')],
        specs: { Engine: '2198 cc', Power: '182 bhp', Color: 'Electric Blue', Drive: 'AWD' },
        description: 'Loaded 7-seater XUV700 with ADAS, dual screens and panoramic sunroof. All-wheel drive.',
      },
    ];
    const vehicles = await Promise.all(
      vehicleData.map(({ brandName, categoryName, ...vehicle }) =>
        findOrCreate(
          Vehicle,
          { title: vehicle.title },
          { ...vehicle, brand: byBrand[brandName], category: byCat[categoryName] }
        )
      )
    );

    const serviceData = [
      {
        name: 'Oil & Filter Change', slug: 'oil-filter-change',
        description: 'Engine oil replacement with a quality filter and a 21-point safety check.',
        priceEstimate: 2499, durationMins: 45, isActive: true,
      },
      {
        name: 'Brake Service', slug: 'brake-service',
        description: 'Inspect pads, discs and fluid; replace worn parts and bleed the hydraulic system.',
        priceEstimate: 3499, durationMins: 90, isActive: true,
      },
      {
        name: 'Full Detailing', slug: 'full-detailing',
        description: 'Interior shampoo, exterior polish, ceramic gloss and tyre dressing.',
        priceEstimate: 4999, durationMins: 180, isActive: true,
      },
      {
        name: 'Diagnostics', slug: 'diagnostics',
        description: 'Computerised engine scan with fault codes decoded and a printed report.',
        priceEstimate: 1499, durationMins: 60, isActive: true,
      },
      {
        name: 'AC Service', slug: 'ac-service',
        description: 'Top-up, sanitisation and performance check for your air-conditioning system.',
        priceEstimate: 1999, durationMins: 75, isActive: true,
      },
    ];
    await Promise.all(
      serviceData.map((service) => findOrCreate(Service, { slug: service.slug }, service))
    );

    await findOrCreate(
      Cart,
      { user: customer._id },
      { user: customer._id, items: [{ vehicle: vehicles[0]._id, qty: 1, price: vehicles[0].price }] }
    );
    await findOrCreate(
      Review,
      { user: customer._id, vehicle: vehicles[0]._id },
      {
        user: customer._id, targetType: 'vehicle', vehicle: vehicles[0]._id,
        rating: 5, comment: 'Smooth purchase, exactly as described. Highly recommended!',
      }
    );

    console.log('Seed complete; existing records were not changed.');
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exitCode = 1;
});
