const path = require('path');
const express = require('express');
const app = express();

const db = require('./db');
require('dotenv').config();

const bodyParser = require('body-parser');

app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;

const uploadsDir = path.join(__dirname, 'uploads');
app.use(
    '/uploads',
    express.static(uploadsDir, {
        maxAge: '1d',
        fallthrough: false,
    }),
);

// Import the route files
const studentRoutes = require('./routes/studentRoutes');

// Use the route files
app.use('/students', studentRoutes);

app.get('/', (req, res) => {
    res.send('Hello World');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});