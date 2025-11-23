const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db'); // adjust if path differs
const app = express();
dotenv.config();
connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({ origin: true, credentials: true }));

// Serve uploads statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

function mountRoute(urlPath, modulePath) {
  try {
    let route = require(modulePath);
    if (route && route.default) route = route.default;
    if (route && typeof route === 'object' && route.router) route = route.router;
    if (typeof route !== 'function') {
      console.error(`Skipping mount ${urlPath} -> ${modulePath}: not a router (typeof=${typeof route})`);
      return;
    }
    app.use(urlPath, route);
    console.log(`Mounted ${urlPath} -> ${modulePath}`);
  } catch (err) {
    console.error(`Error mounting ${urlPath} -> ${modulePath}: ${err.message}`);
  }
}

mountRoute('/api/auth', path.join(__dirname, 'routes', 'authRoutes.js'));
mountRoute('/api/health', path.join(__dirname, 'routes', 'healthRoutes.js'));
mountRoute('/api/doctor', path.join(__dirname, 'routes', 'doctorRoutes.js'));
mountRoute('/api/ngo', path.join(__dirname, 'routes', 'ngoRoutes.js'));
mountRoute('/api/worker', path.join(__dirname, 'routes', 'workerRoutes.js'));
mountRoute('/api/analytics', path.join(__dirname, 'routes', 'analyticsRoutes.js'));
mountRoute('/api/files', path.join(__dirname, 'routes', 'fileRoutes.js'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
