const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const seedAdmin = require('./seeders/userSeeder');
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
mongoose.connect("")
.then(async () => {

  await seedAdmin();
})
.catch(err => console.error('MongoDB connection error:', err));

app.use('/Images', express.static('public/Images'));



// Import routes
const productRoutes = require('./routes/products');
const materialRoutes = require('./routes/materials');
const agentRoutes = require('./routes/agents');
const roleRoutes = require('./routes/roles');
const orderRoutes = require('./routes/orders');
const nfcTagRoutes = require('./routes/nfcTags');  
const parameterRoutes = require('./routes/parameters');
const loginRoutes = require('./routes/auth');
const productionRoutes = require('./routes/production');
const kpiRoutes = require('./routes/kpi');





// Use routes
app.use('/', loginRoutes);
app.use('/', productRoutes);
app.use('/', materialRoutes);
app.use('/', agentRoutes);
app.use('/', roleRoutes);
app.use('/', orderRoutes);
app.use('/', nfcTagRoutes);
app.use('/', parameterRoutes);
app.use('/',productionRoutes);
app.use('/',kpiRoutes);

app.listen(3001, () => {
  console.log("Server is running on port 3001");
});
