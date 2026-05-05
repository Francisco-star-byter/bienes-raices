require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');

fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true });

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir imágenes subidas
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Servir el panel de administración
app.use('/gestion-inmo', express.static(path.join(__dirname, '../admin')));

// Rutas API
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/propiedades', require('./routes/properties'));

// Servir el sitio público
app.use(express.static(path.join(__dirname, '../sitio')));
app.get('/{*splat}', (req, res) => res.sendFile(path.join(__dirname, '../sitio/index.html')));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
