/* ──────────────────────────────────────────────
   CONFIGURACIÓN GLOBAL DEL SITIO
   Cambia estos valores para personalizar todo
────────────────────────────────────────────── */
const CONFIG = {
  // Cambia por tu número (código país + número, sin +)
  whatsapp: "57XXXXXXXXXX",

  nombreSitio: "Inmobiliaria Santa Marta",
  tagline: "Tu propiedad ideal en el Caribe colombiano",
  ciudad: "Santa Marta",

  email: "info@inmosmarta.co",
  telefono: "+57 300 000 0000",
  direccion: "Calle 22 #4-40, Centro Histórico, Santa Marta",
  horario: "Lun–Vie 8am–6pm | Sáb 9am–2pm",
};


/* ──────────────────────────────────────────────
   FUNCIONES DE UTILIDAD
────────────────────────────────────────────── */

function formatPrecio(precio) {
  if (precio < 10000000) {
    return `$${precio.toLocaleString('es-CO')} / mes`;
  }
  return `$${precio.toLocaleString('es-CO')}`;
}

function formatTipo(tipo) {
  const mapa = {
    apartamento:   "Apartamento",
    apartaestudio: "Apartaestudio",
    casa:          "Casa",
    renta:         "En Renta"
  };
  return mapa[tipo] || tipo;
}

function waLink(propiedad) {
  const msg = `Hola, vi en el portal que está disponible "${propiedad.titulo}" en ${propiedad.ubicacion}. ¿Podrían darme más información?`;
  return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
}

function crearTarjeta(prop, compact = false) {
  const imagen     = prop.imagenes[0] || 'img/placeholder.jpg';
  const tipoLabel  = formatTipo(prop.tipo);
  const precioLabel = formatPrecio(prop.precio);

  return `
    <article class="card" data-id="${prop.id}" data-tipo="${prop.tipo}">
      <a href="propiedad.html?id=${prop.id}" class="card-img-link">
        <div class="card-img-wrap">
          <img src="${imagen}" alt="${prop.titulo}" loading="lazy" />
          <span class="card-tipo">${tipoLabel}</span>
          ${prop.destacada ? '<span class="card-badge">Destacada</span>' : ''}
        </div>
      </a>
      <div class="card-body">
        <div class="card-precio">${precioLabel}</div>
        <h3 class="card-titulo">
          <a href="propiedad.html?id=${prop.id}">${prop.titulo}</a>
        </h3>
        <p class="card-ubicacion">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
          ${prop.ubicacion}, ${prop.ciudad}
        </p>
        ${!compact ? `
        <div class="card-features">
          ${prop.habitaciones > 0 ? `<span title="Habitaciones"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/></svg> ${prop.habitaciones} hab</span>` : ''}
          <span title="Baños"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h16M4 12a8 8 0 008 8m-8-8V6a4 4 0 014-4h4a4 4 0 014 4v6"/></svg> ${prop.banos} baño${prop.banos !== 1 ? 's' : ''}</span>
          <span title="Área"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/></svg> ${prop.area} m²</span>
          ${prop.parqueadero ? `<span title="Parqueadero"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg> Parq.</span>` : ''}
        </div>
        ` : ''}
        <a href="propiedad.html?id=${prop.id}" class="card-cta">Ver propiedad →</a>
      </div>
    </article>
  `;
}
