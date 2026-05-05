/**
 * migrar.js — Importa las propiedades del data.js original a SQLite
 * Ejecutar una sola vez: node migrar.js
 */
require('dotenv').config();
const db = require('./database');

const propiedades = [
  {
    tipo: "apartamento", titulo: "Apartamento moderno con vista al mar",
    precio: 480000000, ubicacion: "El Rodadero Norte", ciudad: "Santa Marta",
    habitaciones: 3, banos: 2, area: 95, parqueadero: 1, piso: 12,
    descripcion: "Amplio apartamento en torre de lujo con vista panorámica al mar Caribe. Acabados de primera, cocina integral con isla, sala-comedor de concepto abierto y balcón privado con brisa permanente. Edificio con vigilancia 24/7, ascensor, gimnasio y piscina en terraza.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80","https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=800&q=80","https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=800&q=80"]),
    destacada: 1, disponible: 1, estrato: 5, administracion: 350000,
    caracteristicas: JSON.stringify(["Vista al mar","Piscina en terraza","Gimnasio","Vigilancia 24/7","Ascensor","Balcón"])
  },
  {
    tipo: "apartaestudio", titulo: "Apartaestudio ejecutivo en el centro",
    precio: 185000000, ubicacion: "Centro Histórico", ciudad: "Santa Marta",
    habitaciones: 1, banos: 1, area: 42, parqueadero: 0, piso: 4,
    descripcion: "Apartaestudio completamente amoblado y equipado, ideal para ejecutivos o inversión en renta corta. Ubicado en el corazón del Centro Histórico, a pasos de restaurantes, parques y la vida cultural de la ciudad. Diseño moderno, cocina americana funcional y excelente iluminación natural.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1555636222-cae831e670b3?auto=format&fit=crop&w=800&q=80","https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"]),
    destacada: 1, disponible: 1, estrato: 4, administracion: 120000,
    caracteristicas: JSON.stringify(["Amoblado","Cocina americana","Cerca al mar","Internet fibra óptica","Aire acondicionado"])
  },
  {
    tipo: "casa", titulo: "Casa campestre con jardín privado",
    precio: 750000000, ubicacion: "Bello Horizonte", ciudad: "Santa Marta",
    habitaciones: 4, banos: 3, area: 240, parqueadero: 1, piso: null,
    descripcion: "Espectacular casa en condominio privado con amplio jardín, zona BBQ y piscina propia. Cuatro habitaciones en suite, sala de entretenimiento independiente y cuarto de servicio. Conjunto residencial con acceso controlado, zonas verdes y cancha de tenis.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80","https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80","https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=800&q=80"]),
    destacada: 1, disponible: 1, estrato: 6, administracion: 680000,
    caracteristicas: JSON.stringify(["Piscina propia","Jardín privado","Zona BBQ","Cancha de tenis","Cuarto de servicio","Condominio"])
  },
  {
    tipo: "renta", titulo: "Apartamento en renta — zona universitaria",
    precio: 1800000, ubicacion: "Mamatoco", ciudad: "Santa Marta",
    habitaciones: 2, banos: 1, area: 65, parqueadero: 0, piso: 3,
    descripcion: "Apartamento funcional en arriendo mensual, perfectamente ubicado para estudiantes y profesionales jóvenes. Cerca a la Universidad del Magdalena y con rutas de transporte directo al centro.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80"]),
    destacada: 0, disponible: 1, estrato: 3, administracion: null,
    caracteristicas: JSON.stringify(["Cerca Universidad","Transporte cercano","Cocina equipada","Zona lavandería"])
  },
  {
    tipo: "apartamento", titulo: "Apartamento de lujo frente a la bahía",
    precio: 1200000000, ubicacion: "Bahía Concha", ciudad: "Santa Marta",
    habitaciones: 4, banos: 4, area: 280, parqueadero: 1, piso: 18,
    descripcion: "Penthouse exclusivo en la torre más icónica de Santa Marta. Doble parqueadero, depósito privado, terraza con jacuzzi y sala de cine. Acabados italianos, cocina de chef, automatización del hogar y servicio de concierge.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80","https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"]),
    destacada: 1, disponible: 1, estrato: 6, administracion: 1200000,
    caracteristicas: JSON.stringify(["Jacuzzi privado","Sala de cine","Home automation","Concierge","Vista 360°","Doble parqueadero"])
  },
  {
    tipo: "apartaestudio", titulo: "Apartaestudio frente al mar en renta",
    precio: 2500000, ubicacion: "El Rodadero", ciudad: "Santa Marta",
    habitaciones: 1, banos: 1, area: 38, parqueadero: 0, piso: 7,
    descripcion: "Apartaestudio en arriendo mensual con vista directa al mar. Totalmente equipado con cocina americana, aire acondicionado, televisor smart y ropa de cama incluida.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80"]),
    destacada: 0, disponible: 1, estrato: 5, administracion: null,
    caracteristicas: JSON.stringify(["Vista al mar","Todo incluido","Aire acondicionado","Smart TV","Disponible ya"])
  },
  {
    tipo: "casa", titulo: "Casa en conjunto residencial con piscina",
    precio: 420000000, ubicacion: "Gaira", ciudad: "Santa Marta",
    habitaciones: 3, banos: 2, area: 160, parqueadero: 1, piso: null,
    descripcion: "Casa de dos plantas en conjunto cerrado con vigilancia y piscina comunal. Primera planta con sala, comedor, cocina abierta y patio de ropas. Segunda planta con tres habitaciones y terraza privada.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=800&q=80","https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80"]),
    destacada: 0, disponible: 1, estrato: 4, administracion: 280000,
    caracteristicas: JSON.stringify(["Piscina comunal","Conjunto cerrado","Vigilancia","Terraza privada","Dos plantas"])
  },
  {
    tipo: "renta", titulo: "Local comercial en zona de alto tráfico",
    precio: 4500000, ubicacion: "Avenida del Ferrocarril", ciudad: "Santa Marta",
    habitaciones: 0, banos: 1, area: 120, parqueadero: 1, piso: 1,
    descripcion: "Local comercial esquinero con dos fachadas y vitrina de alta visibilidad. Área de 120 m² en planta baja, baño de empleados y parqueadero. Ideal para restaurante, local de salud, oficina o retail.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80"]),
    destacada: 0, disponible: 1, estrato: null, administracion: null,
    caracteristicas: JSON.stringify(["Esquinero","Dos fachadas","Alta visibilidad","Parqueadero","Entrega inmediata"])
  },
  {
    tipo: "apartamento", titulo: "Apartamento familiar sector norte",
    precio: 320000000, ubicacion: "La Victoria", ciudad: "Santa Marta",
    habitaciones: 3, banos: 2, area: 88, parqueadero: 1, piso: 5,
    descripcion: "Apartamento en excelente estado, cerca a colegios, centros comerciales y vías principales. Piso laminado, cocina integral y habitación principal con walk-in closet.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&w=800&q=80"]),
    destacada: 0, disponible: 1, estrato: 4, administracion: 220000,
    caracteristicas: JSON.stringify(["Sector tranquilo","Cerca colegios","Walk-in closet","Portería","Valorización alta"])
  },
  {
    tipo: "renta", titulo: "Apartaestudio amoblado para renta corta",
    precio: 3200000, ubicacion: "Taganga", ciudad: "Santa Marta",
    habitaciones: 1, banos: 1, area: 35, parqueadero: 0, piso: 2,
    descripcion: "Apartaestudio completamente amoblado en el pintoresco pueblo de Taganga, a 10 minutos de Santa Marta. Terracita con vista al mar, cocina americana equipada y decoración tropical.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80"]),
    destacada: 0, disponible: 1, estrato: 3, administracion: null,
    caracteristicas: JSON.stringify(["Vista al mar","Amoblado","Terraza","Pueblo pesquero","Ambiente tranquilo"])
  },
  {
    tipo: "apartamento", titulo: "Apartamento con terraza y vista a la Sierra",
    precio: 390000000, ubicacion: "Pozos Colorados", ciudad: "Santa Marta",
    habitaciones: 3, banos: 2, area: 110, parqueadero: 1, piso: 8,
    descripcion: "Amplio apartamento con gran terraza privada y vista privilegiada hacia la Sierra Nevada de Santa Marta. Diseño contemporáneo con sala-comedor en concepto abierto, cocina integral con mesón en cuarzo.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=800&q=80"]),
    destacada: 1, disponible: 1, estrato: 5, administracion: 310000,
    caracteristicas: JSON.stringify(["Terraza privada","Vista a la Sierra","Cocina integral","Vestier","BBQ comunal","Parque infantil"])
  },
  {
    tipo: "casa", titulo: "Casa de playa en condominio exclusivo",
    precio: 980000000, ubicacion: "Ciénaga Grande", ciudad: "Santa Marta",
    habitaciones: 5, banos: 4, area: 320, parqueadero: 1, piso: null,
    descripcion: "Espectacular casa de playa en condominio privado con acceso directo a la orilla del mar. Cinco habitaciones en suite, cocina gourmet y amplia terraza con piscina desbordante.",
    imagenes: JSON.stringify(["https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800&q=80"]),
    destacada: 1, disponible: 1, estrato: 6, administracion: 900000,
    caracteristicas: JSON.stringify(["Acceso directo a la playa","Piscina desbordante","Cocina gourmet","Cuarto de servicio","Seguridad perimetral","Doble parqueadero"])
  },
];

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

const insertar = db.transaction((props) => {
  for (const p of props) stmt.run(p);
});

const existentes = db.prepare('SELECT COUNT(*) as n FROM propiedades').get().n;
if (existentes > 0) {
  console.log(`⚠️  Ya hay ${existentes} propiedades en la BD. No se importó nada para evitar duplicados.`);
  console.log('   Si quieres reimportar, ejecuta: DELETE FROM propiedades; y vuelve a correr este script.');
} else {
  insertar(propiedades);
  console.log(`✅  ${propiedades.length} propiedades importadas correctamente.`);
}
