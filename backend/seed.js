require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedData = async () => {
  try {
    await connectDB();

    // Seed at least 3 hubs (including one with isOperational: false)
    const hubsToSeed = [
      {
        name: 'Ahmedabad Central Hub',
        city: 'Ahmedabad',
        pincode: '380001',
        isOperational: true,
      },
      {
        name: 'Vadodara Express Hub',
        city: 'Vadodara',
        pincode: '390001',
        isOperational: true,
      },
      {
        name: 'Surat South Hub',
        city: 'Surat',
        pincode: '395003',
        isOperational: false,
      },
      {
        name: 'Anand Regional Hub',
        city: 'Anand',
        pincode: '388001',
        isOperational: true,
      },
    ];

    for (const hubData of hubsToSeed) {
      await Hub.findOneAndUpdate(
        { name: hubData.name },
        { $setOnInsert: hubData },
        { upsert: true, returnDocument: 'after' }
      );
    }

    // Seed one delivery agent account directly in MongoDB (since /auth/register always creates role: 'customer')
    const agentEmail = 'agent@swiftparcel.in';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const hashedPassword = await bcrypt.hash('agent123', 10);
      await Customer.create({
        name: 'Ravi Delivery Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded delivery agent: agent@swiftparcel.in / agent123');
    }

    // Seed one demo customer account
    const customerEmail = 'customer@swiftparcel.in';
    const existingCustomer = await Customer.findOne({ email: customerEmail });
    if (!existingCustomer) {
      const hashedPassword = await bcrypt.hash('customer123', 10);
      await Customer.create({
        name: 'Gunja Bhatt',
        email: customerEmail,
        password: hashedPassword,
        phone: '9123456789',
        role: 'customer',
      });
      console.log('Seeded demo customer: Gunja Bhatt (customer@swiftparcel.in / customer123)');
    }

    const allHubs = await Hub.find().lean();
    console.log(`Seed complete. Total hubs in DB: ${allHubs.length}`);
    allHubs.forEach((h) => {
      console.log(` - ${h.name} (${h.city}, ${h.pincode}) | Operational: ${h.isOperational} | ID: ${h._id}`);
    });
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedData();
