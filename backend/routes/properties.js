const router  = require('express').Router();
const db      = require('../database');
const auth    = require('../middleware/auth');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');

// Configuración de subida de imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename:    (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp/;
    cb(null, allowed.test(file.mimetype));
  }
});

function toObj(row) {
  if (!row) return null;
  return {
    ...row,
    parqueadero:     !!row.parqueadero,
    destacada:       !!row.destacada,
    disponible:      !!row.disponible,
    imagenes:        JSON.parse(row.imagenes || '[]'),
    caracteristicas: JSON.parse(row.caracteristicas || '[]'),
  };
}

// GET /api/propiedades — públicas (para el frontend)
router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM propiedades WHERE disponible = 1 ORDER BY creado_en DESC').all();
  res.json(rows.map(toObj));
});

// GET /api/propiedades/todas — admin
router.get('/todas', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM propiedades ORDER BY creado_en DESC').all();
  res.json(rows.map(toObj));
});

// GET /api/propiedades/:id
router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM propiedades WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Propiedad no encontrada' });
  res.json(toObj(row));
});

// POST /api/propiedades — crear (admin)
router.post('/', auth, upload.array('fotos', 20), (req, res) => {
  const d = req.body;

  const imagenesSubidas = (req.files || []).map(f => `/uploads/${f.filename}`);
  const imagenesLinks   = d.imagenes_links ? JSON.parse(d.imagenes_links) : [];
  const imagenes        = [...imagenesLinks, ...imagenesSubidas];

  const stmt = db.prepare(`
    INSERT INTO propiedades
      (tipo, titulo, precio, ubicacion, ciudad, habitaciones, banos, area,
       parqueadero, piso, descripcion, imagenes, destacada, disponible,
       estrato, administracion, caracteristicas)
    VALUES
      (@tipo, @titulo, @precio, @ubicacion, @ciudad, @habitaciones, @banos, @area,
       @parqueadero, @piso, @descripcion, @imagenes, @destacada, @disponible,
       @estrato, @administracion, @caracteristicas)
  `);

  const result = stmt.run({
    tipo:            d.tipo,
    titulo:          d.titulo,
    precio:          Number(d.precio),
    ubicacion:       d.ubicacion,
    ciudad:          d.ciudad || 'Santa Marta',
    habitaciones:    Number(d.habitaciones) || 0,
    banos:           Number(d.banos) || 1,
    area:            Number(d.area),
    parqueadero:     d.parqueadero === 'true' ? 1 : 0,
    piso:            d.piso ? Number(d.piso) : null,
    descripcion:     d.descripcion || '',
    imagenes:        JSON.stringify(imagenes),
    destacada:       d.destacada === 'true' ? 1 : 0,
    disponible:      1,
    estrato:         d.estrato ? Number(d.estrato) : null,
    administracion:  d.administracion ? Number(d.administracion) : null,
    caracteristicas: d.caracteristicas || '[]',
  });

  res.status(201).json({ id: result.lastInsertRowid });
});

// PUT /api/propiedades/:id — editar (admin)
router.put('/:id', auth, upload.array('fotos', 20), (req, res) => {
  const existing = db.prepare('SELECT * FROM propiedades WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'No encontrada' });

  const d = req.body;
  const imagenesSubidas  = (req.files || []).map(f => `/uploads/${f.filename}`);
  const imagenesLinks    = d.imagenes_links ? JSON.parse(d.imagenes_links) : [];
  const imagenesActuales = d.imagenes_actuales ? JSON.parse(d.imagenes_actuales) : [];
  const imagenes         = [...imagenesActuales, ...imagenesLinks, ...imagenesSubidas];

  db.prepare(`
    UPDATE propiedades SET
      tipo=@tipo, titulo=@titulo, precio=@precio, ubicacion=@ubicacion,
      ciudad=@ciudad, habitaciones=@habitaciones, banos=@banos, area=@area,
      parqueadero=@parqueadero, piso=@piso, descripcion=@descripcion,
      imagenes=@imagenes, destacada=@destacada, disponible=@disponible,
      estrato=@estrato, administracion=@administracion, caracteristicas=@caracteristicas
    WHERE id=@id
  `).run({
    id:              Number(req.params.id),
    tipo:            d.tipo,
    titulo:          d.titulo,
    precio:          Number(d.precio),
    ubicacion:       d.ubicacion,
    ciudad:          d.ciudad || 'Santa Marta',
    habitaciones:    Number(d.habitaciones) || 0,
    banos:           Number(d.banos) || 1,
    area:            Number(d.area),
    parqueadero:     d.parqueadero === 'true' ? 1 : 0,
    piso:            d.piso ? Number(d.piso) : null,
    descripcion:     d.descripcion || '',
    imagenes:        JSON.stringify(imagenes),
    destacada:       d.destacada === 'true' ? 1 : 0,
    disponible:      d.disponible === 'false' ? 0 : 1,
    estrato:         d.estrato ? Number(d.estrato) : null,
    administracion:  d.administracion ? Number(d.administracion) : null,
    caracteristicas: d.caracteristicas || '[]',
  });

  res.json({ ok: true });
});

// DELETE /api/propiedades/:id (admin)
router.delete('/:id', auth, (req, res) => {
  const row = db.prepare('SELECT imagenes FROM propiedades WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'No encontrada' });

  // Eliminar archivos subidos localmente
  JSON.parse(row.imagenes || '[]').forEach(img => {
    if (img.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '..', img);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
  });

  db.prepare('DELETE FROM propiedades WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// POST /api/propiedades/:id/imagen — subir foto extra (admin)
router.post('/:id/imagen', auth, upload.single('foto'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No se recibió imagen' });
  const row = db.prepare('SELECT imagenes FROM propiedades WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'No encontrada' });

  const imgs = JSON.parse(row.imagenes);
  imgs.push(`/uploads/${req.file.filename}`);
  db.prepare('UPDATE propiedades SET imagenes = ? WHERE id = ?').run(JSON.stringify(imgs), req.params.id);
  res.json({ url: `/uploads/${req.file.filename}` });
});

module.exports = router;
