import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { validateStartupEnv } from './config/env.js';
import { ensureBaselineData } from './seed/seedData.js';

let envConfig;
try {
  envConfig = validateStartupEnv(process.env);
} catch (err) {
  console.error('Environment validation failed:', err.message);
  process.exit(1);
}

connectDB(envConfig.mongodbUri)
  .then(async () => {
    await ensureBaselineData();
    app.listen(envConfig.port, () => {
      console.log(`Server running on http://localhost:${envConfig.port}`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
