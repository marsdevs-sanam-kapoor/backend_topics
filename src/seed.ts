import { DataSource } from 'typeorm';
import { Item } from './item.entity';
import { config } from 'dotenv';

// Load environment variables from .env file
(config as () => { error?: Error })();

async function seed() {
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [Item],
    synchronize: process.env.NODE_ENV !== 'production',
    logging: process.env.NODE_ENV === 'development',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });

  try {
    await dataSource.initialize();
    console.log('Database connection established');

    const itemRepository = dataSource.getRepository(Item);

    // Check if items already exist
    const existingItems = await itemRepository.count();
    if (existingItems > 0) {
      console.log(`Found ${existingItems} existing items. Clearing...`);
      await itemRepository.clear();
    }

    // Generate 100+ dummy items
    const dummyItems = Array.from({ length: 120 }, (_, index) => ({
      title: `Item ${index + 1}`,
    }));

    const createdItems = await itemRepository.save(dummyItems);
    console.log(`Successfully created ${createdItems.length} dummy items!`);

    await dataSource.destroy();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed().catch((error) => {
  console.error('Error seeding database:', error);
  process.exit(1);
});
