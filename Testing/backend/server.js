require('dotenv').config();
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
require('./config/redis'); // инициализирует клиент и логирует подключение

const testRoutes = require('./routes/testRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS не разрешён для этого источника'));
    },
    credentials: true,
  })
);

app.use(express.json());

// Тестовый маршрут для проверки, что backend доступен
app.get('/', (req, res) => {
  res.json({ message: 'Backend работает' });
});

app.use('/api', testRoutes);
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✅ Сервер: http://localhost:${PORT}`);
  });
});