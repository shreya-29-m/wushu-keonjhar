import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
import { ensureBaselineData } from './seed/seedData.js';

const port = process.env.PORT || 4000;

connectDB(process.env.MONGODB_URI)
  .then(async () => {
    await ensureBaselineData();
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
