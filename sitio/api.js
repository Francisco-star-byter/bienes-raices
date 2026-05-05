/**
 * api.js — Conexión con el backend
 * Reemplaza el array estático de data.js con datos reales del servidor.
 * Para cambiar el servidor: edita API_URL.
 */

const API_URL = window.location.origin;

// Variable global compartida con todo el frontend
var PROPIEDADES = [];

async function cargarPropiedades() {
  try {
    const res = await fetch(`${API_URL}/api/propiedades`);
    if (!res.ok) throw new Error('Error del servidor');
    PROPIEDADES = await res.json();
    return PROPIEDADES;
  } catch (e) {
    console.warn('Backend no disponible:', e.message);
    PROPIEDADES = [];
    return [];
  }
}

async function getPropiedad(id) {
  try {
    const res = await fetch(`${API_URL}/api/propiedades/${id}`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
