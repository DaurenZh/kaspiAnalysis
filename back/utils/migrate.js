require('dotenv').config();
const { Sequelize } = require('sequelize');
const fs = require('fs');
const path = require('path');

const sequelize = new Sequelize(process.env.DB_URI, {
  dialect: 'postgres',
  logging: console.log
});

async function runMigrations() {
  try {
    console.log('Testing database connection...');
    await sequelize.authenticate();
    console.log('Database connection established');

    // Create SequelizeMeta table if it doesn't exist
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS "SequelizeMeta" (
        "name" VARCHAR(255) NOT NULL PRIMARY KEY
      );
    `);

    // Get already executed migrations
    const [executedMigrations] = await sequelize.query(
      'SELECT name FROM "SequelizeMeta" ORDER BY name'
    );
    const executedNames = executedMigrations.map(m => m.name);

    // Get all migration files
    const migrationsPath = path.join(__dirname, '..', 'migrations');
    
    if (!fs.existsSync(migrationsPath)) {
      console.error('Migrations directory not found:', migrationsPath);
      process.exit(1);
    }

    const migrationFiles = fs.readdirSync(migrationsPath)
      .filter(file => file.endsWith('.js'))
      .sort();

    console.log(`\nFound ${migrationFiles.length} migration files`);
    console.log(`Already executed: ${executedNames.length} migrations\n`);

    // Run pending migrations
    for (const file of migrationFiles) {
      if (executedNames.includes(file)) {
        console.log(`Skipping ${file} (already executed)`);
        continue;
      }

      console.log(`Running ${file}...`);
      const migration = require(path.join(migrationsPath, file));

      await migration.up(sequelize.getQueryInterface(), Sequelize);

      // Record migration
      await sequelize.query(
        'INSERT INTO "SequelizeMeta" (name) VALUES (?)',
        { replacements: [file] }
      );

      console.log(`Completed ${file}\n`);
    }

    console.log('All migrations completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

runMigrations()
  .then(() => process.exit(0))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
