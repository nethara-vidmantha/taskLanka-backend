const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const uri = 'mongodb+srv://taskLankaAdmin:admin123Lanka@tasklankacluster.5g8nlkh.mongodb.net/tasklanka?retryWrites=true&w=majority&appName=taskLankaCluster';

async function resetDb() {
  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB Atlas (tasklanka)');

    const db = mongoose.connection.db;
    const usersColl = db.collection('users');

    // 1. Delete all non-admin users
    const delUsersResult = await usersColl.deleteMany({ role: { $ne: 'admin' } });
    console.log(`✓ Deleted ${delUsersResult.deletedCount} non-admin customer & worker user accounts.`);

    // 2. Ensure / Update Admin Account with Known Credentials
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = await usersColl.findOne({ role: 'admin' });

    if (admin) {
      await usersColl.updateOne(
        { _id: admin._id },
        {
          $set: {
            name: 'TaskLanka Administrator',
            email: 'admin@tasklanka.lk',
            password: hashedPassword,
            phone: '0771234567',
            role: 'admin',
            isActive: true,
            profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
            location: {
              district: 'Colombo',
              address: 'TaskLanka HQ, Colombo 03, Sri Lanka',
              latitude: 6.9271,
              longitude: 79.8612
            }
          }
        }
      );
      console.log('✓ Admin account refreshed: admin@tasklanka.lk / admin123');
    } else {
      await usersColl.insertOne({
        name: 'TaskLanka Administrator',
        email: 'admin@tasklanka.lk',
        password: hashedPassword,
        phone: '0771234567',
        role: 'admin',
        isActive: true,
        profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        location: {
          district: 'Colombo',
          address: 'TaskLanka HQ, Colombo 03, Sri Lanka',
          latitude: 6.9271,
          longitude: 79.8612
        },
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log('✓ Admin account created: admin@tasklanka.lk / admin123');
    }

    // 3. Clear all workers
    const workersColl = db.collection('workers');
    const delWorkers = await workersColl.deleteMany({});
    console.log(`✓ Deleted ${delWorkers.deletedCount} worker profiles.`);

    // 4. Clear all bookings
    const bookingsColl = db.collection('bookings');
    const delBookings = await bookingsColl.deleteMany({});
    console.log(`✓ Deleted ${delBookings.deletedCount} bookings.`);

    // 5. Clear all reviews
    const reviewsColl = db.collection('reviews');
    const delReviews = await reviewsColl.deleteMany({});
    console.log(`✓ Deleted ${delReviews.deletedCount} reviews.`);

    // 6. Clear all notifications
    const notifsColl = db.collection('notifications');
    const delNotifs = await notifsColl.deleteMany({});
    console.log(`✓ Deleted ${delNotifs.deletedCount} notifications.`);

    // 7. Verify remaining users
    const remainingUsers = await usersColl.find({}).toArray();
    console.log('\n=============================================');
    console.log('       REMAINING ACCOUNTS IN DATABASE        ');
    console.log('=============================================');
    remainingUsers.forEach((u) => {
      console.log(`• Name: ${u.name}`);
      console.log(`  Email: ${u.email}`);
      console.log(`  Role:  ${u.role}`);
    });
    console.log('=============================================\n');

    await mongoose.disconnect();
    console.log('✓ Database reset completed successfully!');
  } catch (err) {
    console.error('Error during reset:', err);
    process.exit(1);
  }
}

resetDb();
