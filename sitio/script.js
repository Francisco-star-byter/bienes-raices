/**
 * ============================================================
 * SCRIPT.JS — Lógica compartida entre todas las páginas
 * ============================================================
 * Funciones globales:
 *   1. initNavbar()       — scroll + hamburguesa
 *   2. initReveal()       — animaciones al hacer scroll
 *   3. setActiveLink()    — resalta el link actual en navbar
 *   4. initYear()         — año dinámico en footer
 *   5. initGaleria()      — drag-to-scroll galería detalle
 *   6. initFiltros()      — filtrado dinámico propiedades.html
 *   7. initBuscador()     — buscador en index.html
 *   8. initContactForm()  — formulario → WhatsApp
 *   9. renderDetalle()    — página de detalle de propiedad
 * ============================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initReveal();
  setActiveLink();
  initYear();
});


/* ──────────────────────────────────────────────────────────
   1. NAVBAR
────────────────────────────────────────────────────────── */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!navbar) return;

  const hasHero = document.querySelector('.hero');

  function updateNav() {
    const scrolled = window.scrollY > 60;
    if (hasHero) {
      navbar.classList.toggle('solid', scrolled);
      navbar.classList.toggle('transparent', !scrolled);
    } else {
      navbar.classList.add('solid');
      navbar.classList.remove('transparent');
    }
  }

  updateNav();
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(() => { updateNav(); ticking = false; }); ticking = true; }
  });

  // Hamburguesa
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const open = hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });

    // Cerrar al hacer clic en link
    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    // Cerrar con Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }
}


/* ──────────────────────────────────────────────────────────
   2. REVEAL ON SCROLL
────────────────────────────────────────────────────────── */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

  els.forEach(el => obs.observe(el));
}


/* ──────────────────────────────────────────────────────────
   3. ACTIVE LINK
────────────────────────────────────────────────────────── */
function setActiveLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href.includes(path) || (path === '' && href.includes('index'))) {
      link.classList.add('active');
    }
  });
}


/* ──────────────────────────────────────────────────────────
   4. AÑO DINÁMICO
────────────────────────────────────────────────────────── */
function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}


/* ──────────────────────────────────────────────────────────
   5. SLIDER DE GALERÍA
   Llamar desde renderDetalle()
   Para agregar/quitar fotos: edita imagenes[] en data.js
────────────────────────────────────────────────────────── */
function initSlider() {
  const wrap = document.querySelector('.slider-wrap');
  if (!wrap) return;

  const imgs   = wrap.querySelectorAll('.slider-img');
  const thumbs = wrap.querySelectorAll('.slider-thumb');
  const prevBtn  = wrap.querySelector('.slider-prev');
  const nextBtn  = wrap.querySelector('.slider-next');
  const counter  = wrap.querySelector('.slider-counter');
  const total    = imgs.length;
  let current    = 0;

  function goTo(idx) {
    imgs[current].classList.remove('active');
    thumbs[current]?.classList.remove('active');
    current = ((idx % total) + total) % total;
    imgs[current].classList.add('active');
    thumbs[current]?.classList.add('active');
    if (counter) counter.textContent = `${current + 1} / ${total}`;
    thumbs[current]?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
  }

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));
  thumbs.forEach((t, i) => t.addEventListener('click', () => goTo(i)));

  // Teclado
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  goTo(current - 1);
    if (e.key === 'ArrowRight') goTo(current + 1);
  });

  // Swipe táctil
  let touchX = 0;
  const stage = wrap.querySelector('.slider-stage');
  stage.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend',   e => {
    const diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(diff > 0 ? current + 1 : current - 1);
  });
}


/* ──────────────────────────────────────────────────────────
   6. FILTRO DINÁMICO (propiedades.html)

   CÓMO MODIFICAR FILTROS:
   - Para agregar un tipo nuevo: agrega un botón con data-tipo="nuevo"
     en el HTML y asegúrate de que el objeto de propiedad tenga
     ese mismo valor en el campo `tipo`.
   - Para filtrar por precio: modifica la función filtraYRenderiza()
     abajo para incluir la lógica de rango de precios.
────────────────────────────────────────────────────────── */
function initFiltros() {
  if (!document.getElementById('gridPropiedades')) return;

  let tipoActivo = 'todos';
  let ordenActivo = 'default';

  const filterBtns = document.querySelectorAll('.filter-btn[data-tipo]');
  const ordenSelect = document.getElementById('ordenSelect');
  const countEl = document.getElementById('propCount');

  // Click en botones de tipo
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      tipoActivo = btn.dataset.tipo;
      filtraYRenderiza();
    });
  });

  // Cambio de orden
  if (ordenSelect) {
    ordenSelect.addEventListener('change', () => {
      ordenActivo = ordenSelect.value;
      filtraYRenderiza();
    });
  }

  function filtraYRenderiza() {
    let resultado = [...PROPIEDADES];

    // Filtrar por tipo
    if (tipoActivo !== 'todos') {
      resultado = resultado.filter(p => p.tipo === tipoActivo);
    }

    // Ordenar
    if (ordenActivo === 'precio-asc') {
      resultado.sort((a, b) => a.precio - b.precio);
    } else if (ordenActivo === 'precio-desc') {
      resultado.sort((a, b) => b.precio - a.precio);
    } else if (ordenActivo === 'area-desc') {
      resultado.sort((a, b) => b.area - a.area);
    }

    // Actualizar contador
    if (countEl) {
      countEl.textContent = `${resultado.length} propiedad${resultado.length !== 1 ? 'es' : ''}`;
    }

    // Renderizar
    const grid = document.getElementById('gridPropiedades');
    if (!resultado.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>Sin resultados</h3>
          <p>No hay propiedades con ese filtro. Intenta con otra categoría.</p>
        </div>`;
      return;
    }

    grid.innerHTML = resultado.map(p => crearTarjeta(p, false)).join('');
    // Re-aplicar reveal a las nuevas tarjetas
    grid.querySelectorAll('.card').forEach(el => {
      el.classList.add('reveal');
      setTimeout(() => el.classList.add('visible'), 50);
    });
  }

  // Render inicial
  filtraYRenderiza();
}


/* ──────────────────────────────────────────────────────────
   7. BUSCADOR (index.html)
   Al hacer submit redirige a propiedades.html
   con query params que propiedades.html lee y aplica.
────────────────────────────────────────────────────────── */
function initBuscador() {
  const form = document.getElementById('searchForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const tipo = document.getElementById('searchTipo')?.value || '';
    const precio = document.getElementById('searchPrecio')?.value || '';
    const ubicacion = document.getElementById('searchUbicacion')?.value || '';

    const params = new URLSearchParams();
    if (tipo)     params.set('tipo', tipo);
    if (precio)   params.set('precio', precio);
    if (ubicacion) params.set('ubicacion', ubicacion.trim());

    window.location.href = `propiedades.html?${params.toString()}`;
  });
}


/* ──────────────────────────────────────────────────────────
   8. FORMULARIO DE CONTACTO → WHATSAPP

   🔴 El número se toma de CONFIG.whatsapp en data.js
────────────────────────────────────────────────────────── */
function initContactForm() {
  const form = document.getElementById('formContacto');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const nombre   = (document.getElementById('cNombre')?.value   || '').trim();
    const telefono = (document.getElementById('cTelefono')?.value || '').trim();
    const email    = (document.getElementById('cEmail')?.value    || '').trim();
    const interes  = (document.getElementById('cInteres')?.value  || '');
    const mensaje  = (document.getElementById('cMensaje')?.value  || '').trim();

    if (!nombre)   { alert('Por favor ingresa tu nombre.'); return; }
    if (!telefono) { alert('Por favor ingresa tu teléfono.'); return; }

    const interesMap = {
      comprar: 'Comprar', arrendar: 'Arrendar',
      vender: 'Vender', invertir: 'Invertir'
    };

    let msg = `Hola, llegué desde el portal web.\n\n`;
    msg += `👤 *Nombre:* ${nombre}\n`;
    msg += `📱 *Teléfono:* ${telefono}\n`;
    if (email)   msg += `📧 *Email:* ${email}\n`;
    if (interes) msg += `🏠 *Interés:* ${interesMap[interes] || interes}\n`;
    if (mensaje) msg += `💬 *Mensaje:* ${mensaje}\n`;

    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    form.reset();
  });
}


/* ──────────────────────────────────────────────────────────
   9. PÁGINA DE DETALLE (propiedad.html)
   Lee el `?id=` de la URL, busca en el backend y renderiza
────────────────────────────────────────────────────────── */
async function renderDetalle() {
  const params = new URLSearchParams(window.location.search);
  const id = parseInt(params.get('id'));
  const wrap = document.getElementById('detalleWrap');
  if (!wrap) return;

  const prop = await getPropiedad(id);

  if (!prop) {
    wrap.innerHTML = `
      <div class="not-found">
        <h2>Propiedad no encontrada</h2>
        <p>El inmueble que buscas no existe o ya no está disponible.</p>
        <a href="propiedades.html" class="btn btn-primary">Ver todas las propiedades</a>
      </div>`;
    return;
  }

  // Actualizar título de la página
  document.title = `${prop.titulo} | ${CONFIG.nombreSitio}`;

  const precioLabel = formatPrecio(prop.precio);
  const tipoLabel   = formatTipo(prop.tipo);

  // Construir slider de galería
  // Para agregar/quitar fotos: edita imagenes[] en data.js
  const sliderHTML = `
    <div class="slider-wrap" data-count="${prop.imagenes.length}">
      <div class="slider-stage">
        <button class="slider-btn slider-prev" aria-label="Foto anterior">&#8249;</button>
        <div class="slider-images">
          ${prop.imagenes.map((img, i) => `
            <img src="${img}"
                 alt="${prop.titulo} — foto ${i + 1}"
                 class="slider-img${i === 0 ? ' active' : ''}"
                 loading="${i === 0 ? 'eager' : 'lazy'}" />
          `).join('')}
        </div>
        <button class="slider-btn slider-next" aria-label="Foto siguiente">&#8250;</button>
        <div class="slider-counter">1 / ${prop.imagenes.length}</div>
      </div>
      ${prop.imagenes.length > 1 ? `
      <div class="slider-thumbs">
        ${prop.imagenes.map((img, i) => `
          <button class="slider-thumb${i === 0 ? ' active' : ''}" aria-label="Ver foto ${i + 1}">
            <img src="${img}" alt="Miniatura ${i + 1}" loading="lazy" />
          </button>
        `).join('')}
      </div>` : ''}
    </div>
  `;

  // Características
  const fichaItems = [
    prop.habitaciones > 0 ? { label: 'Habitaciones', val: prop.habitaciones } : null,
    { label: 'Baños', val: prop.banos },
    { label: 'Área', val: `${prop.area} m²` },
    prop.parqueadero ? { label: 'Parqueadero', val: 'Sí' } : { label: 'Parqueadero', val: 'No' },
    prop.piso   ? { label: 'Piso', val: prop.piso } : null,
    prop.estrato ? { label: 'Estrato', val: prop.estrato } : null,
    prop.administracion ? { label: 'Administración', val: `$${prop.administracion.toLocaleString('es-CO')}/mes` } : null,
  ].filter(Boolean);

  const fichaHTML = fichaItems.map(item => `
    <div class="ficha-item">
      <div class="ficha-item-label">${item.label}</div>
      <div class="ficha-item-val">${item.val}</div>
    </div>
  `).join('');

  const tagsHTML = prop.caracteristicas.map(c => `<span class="detalle-tag">${c}</span>`).join('');

  // Propiedades relacionadas (mismo tipo, excluye la actual, máx 3)
  if (!PROPIEDADES.length) await cargarPropiedades();
  const relacionadas = PROPIEDADES
    .filter(p => p.tipo === prop.tipo && p.id !== prop.id)
    .slice(0, 3);

  const relacionadasHTML = relacionadas.length
    ? `<section style="padding:60px 0 80px;background:var(--gray-100);">
        <div class="container">
          <div class="section-header reveal">
            <span class="eyebrow">También te puede interesar</span>
            <h2 class="section-title">Propiedades similares</h2>
            <div class="divider"></div>
          </div>
          <div class="grid-propiedades reveal">
            ${relacionadas.map(p => crearTarjeta(p)).join('')}
          </div>
        </div>
      </section>`
    : '';

  wrap.innerHTML = `
    <div class="detalle-wrap">
      <!-- Breadcrumb -->
      <nav class="detalle-breadcrumb" aria-label="Breadcrumb">
        <a href="index.html">Inicio</a>
        <span class="sep">›</span>
        <a href="propiedades.html">Propiedades</a>
        <span class="sep">›</span>
        <span>${prop.titulo}</span>
      </nav>

      <!-- Galería -->
      <div class="galeria-section">
        <p class="galeria-label">Galería — ${prop.imagenes.length} foto${prop.imagenes.length !== 1 ? 's' : ''}</p>
        ${sliderHTML}
      </div>

      <!-- Grid principal: info + sidebar -->
      <div class="detalle-grid">

        <!-- Columna izquierda -->
        <div class="detalle-main">
          <div class="detalle-header">
            <span class="detalle-tipo-badge">${tipoLabel}</span>
            <h1 class="detalle-titulo">${prop.titulo}</h1>
            <p class="detalle-ubicacion">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
              ${prop.ubicacion}, ${prop.ciudad}
            </p>
          </div>

          <!-- Ficha técnica -->
          <div class="detalle-ficha">${fichaHTML}</div>

          <!-- Descripción -->
          <p class="detalle-desc">${prop.descripcion}</p>

          <!-- Características especiales -->
          <div class="detalle-tags">${tagsHTML}</div>
        </div>

        <!-- Sidebar derecho -->
        <aside class="detalle-sidebar">
          <div class="sidebar-card">
            <div class="sidebar-precio">${precioLabel}</div>
            <p class="sidebar-precio-sub">${prop.tipo === 'renta' ? 'Precio mensual de arriendo' : 'Precio de venta'}</p>

            <div class="sidebar-actions">
              <a href="${waLink(prop)}" target="_blank" rel="noopener noreferrer" class="btn btn-wa">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                Consultar por WhatsApp
              </a>
              <a href="contacto.html" class="btn btn-outline">Dejar mis datos</a>
            </div>

            <div class="sidebar-asesor">
              <p class="sidebar-asesor-label">Asesor asignado</p>
              <p class="sidebar-asesor-name">${CONFIG.nombreSitio}</p>
              <p class="sidebar-asesor-role">Asesoría personalizada gratuita</p>
            </div>
          </div>
        </aside>

      </div><!-- /detalle-grid -->
    </div><!-- /detalle-wrap -->

    ${relacionadasHTML}
  `;

  // Inicializar slider y reveals
  initSlider();
  initReveal();
}
