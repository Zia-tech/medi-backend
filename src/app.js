const express= require('express');
const path = require("path");
const cors = require('cors');
const roleRoutes = require("./routes/roleRoutes");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.use('/uploads',express.static(path.join(__dirname, '../uploads')));
app.get('/', (req, res) => {
    res.status(200).json({ message: 'API is running...' });
});
 
app.use('/api/auth', require('../src/routes/user/auth.routes'));
app.use("/api/roles", roleRoutes);
app.use('/api/doctor', require('./routes/doctor/doctor.routes'));
app.use('/api/admin', require('./routes/admin.routes'));


module.exports = app;