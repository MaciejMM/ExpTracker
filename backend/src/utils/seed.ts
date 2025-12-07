import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/database';
import Month from '../models/Month';
import Expense from '../models/Expense';

const seed = async () => {
  try {
    await connectDatabase();

    // Clear existing data
    await Month.deleteMany({});
    await Expense.deleteMany({});

    console.log('🌱 Seeding database...');

    // Create months
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;

    const months = [];
    for (let i = 0; i < 3; i++) {
      const month = currentMonth - i;
      let year = currentYear;
      let monthNum = month;
      
      if (month <= 0) {
        monthNum = 12 + month;
        year = currentYear - 1;
      }

      const monthDoc = await Month.create({
        year,
        month: monthNum,
      });
      months.push(monthDoc);
      console.log(`✅ Created month: ${year}-${monthNum.toString().padStart(2, '0')}`);
    }

    // Create expenses for the first month
    if (months.length > 0) {
      const firstMonth = months[0];
      const expenses = [
        {
          monthId: firstMonth._id,
          name: 'Groceries',
          amount: 150.50,
          category: 'Food',
          date: new Date(currentYear, currentMonth - 1, 5),
          completed: true,
        },
        {
          monthId: firstMonth._id,
          name: 'Gas',
          amount: 60.00,
          category: 'Transportation',
          date: new Date(currentYear, currentMonth - 1, 10),
          completed: true,
        },
        {
          monthId: firstMonth._id,
          name: 'Netflix Subscription',
          amount: 15.99,
          category: 'Entertainment',
          date: new Date(currentYear, currentMonth - 1, 1),
          completed: false,
        },
        {
          monthId: firstMonth._id,
          name: 'Restaurant',
          amount: 45.00,
          category: 'Food',
          date: new Date(currentYear, currentMonth - 1, 15),
          completed: false,
        },
        {
          monthId: firstMonth._id,
          name: 'Coffee',
          amount: 25.00,
          category: 'Food',
          date: new Date(currentYear, currentMonth - 1, 20),
          completed: false,
        },
      ];

      await Expense.insertMany(expenses);
      console.log(`✅ Created ${expenses.length} expenses for month ${firstMonth.year}-${firstMonth.month}`);
    }

    console.log('✅ Seeding completed!');
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    await disconnectDatabase();
    process.exit(1);
  }
};

seed();




