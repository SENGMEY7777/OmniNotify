const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');


dotenv.config();
const app = express();

const port = process.env.PORT || 3000;
app.use(express.json());
app.use(cors());


const authRoutes = require('./routes/admin/authRoute');
const templateRoutes = require('./routes/admin/templateRoute');
const notificationRoutes = require('./routes/admin/notificationRoute');
const userRoutes = require('./routes/user/authRoutes');


app.use('/api/auth/admin', authRoutes);
app.use('/api/admin/template', templateRoutes);
app.use('/api/admin/notification', notificationRoutes);
app.use('/api/auth/user', userRoutes);
app.use('/api/auth/users', userRoutes);


app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
