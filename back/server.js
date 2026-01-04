require('dotenv').config();
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const { syncDatabase, sequelize } = require('./models');
const { initializeBucket } = require('./config/minio');
const productRoutes = require('./routes/products');
const merchantRoutes = require('./routes/merchants');
const analysesRoutes = require('./routes/analyses');
const adminRoutes = require('./routes/admin');
const { startCronJobs } = require('./utils/cronJobs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS for Swagger and Frontend
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Swagger Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'Kaspi Merchant Tracker API',
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'none',
    filter: true,
    showExtensions: true,
    showCommonExtensions: true,
    tryItOutEnabled: true
  }
}));

// Swagger JSON endpoint
app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Routes
app.use('/api/products', productRoutes);
app.use('/api/merchants', merchantRoutes);
app.use('/api/analyses', analysesRoutes);
app.use('/api/admin', adminRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Check if migrations are needed
async function checkMigrations() {
  try {
    const [results] = await sequelize.query(
      "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'products')"
    );
    
    if (!results[0].exists) {
      console.warn('Please run migrations first: npm run migrate\n');
      return false;
    }
    return true;
  } catch (error) {
    console.error('Error checking migrations:', error.message);
    return false;
  }
}

// Initialize
async function start() {
  try {
    // Store server start time globally
    global.serverStartTime = new Date();
    
    // Test database connection
    await syncDatabase();
    
    // Initialize MinIO bucket
    await initializeBucket();
    
    // Check if migrations have been run
    const migrationsRun = await checkMigrations();
    
    if (!migrationsRun) {
      console.log('App will start without database tables');
      console.log('Run migrations: docker-compose exec app npm run migrate');
    }
    
    // Start cron jobs only if migrations are run
    if (migrationsRun) {
      startCronJobs();
    }
    
    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`API Documentation: http://localhost:${PORT}/api-docs`);
      console.log(`Server started at: ${global.serverStartTime.toISOString()}`);
      if (!migrationsRun) {
        console.log('\nRemember to run: docker-compose exec app npm run migrate\n');
      }
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
