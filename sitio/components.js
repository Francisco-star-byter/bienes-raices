/**
 * ============================================================
 * COMPONENTS.JS — Componentes HTML compartidos (Navbar + Footer)
 * ============================================================
 * Inyecta el navbar y footer en todas las páginas
 * para no repetir código HTML.
 *
 * CÓMO AGREGAR UN LINK AL NAVBAR:
 *   Edita el array `navLinks` abajo con { href, label }
 * ============================================================
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
  injectNavbar();
  injectFooter();
});

/* ── NAVBAR ──────────────────────────────────────────────── */
function injectNavbar() {
  const placeholder = document.getElementById('navbar-placeholder');
  if (!placeholder) return;

  const navLinks = [
    { href: 'index.html',        label: 'Inicio' },
    { href: 'propiedades.html',  label: 'Propiedades' },
    { href: 'nosotros.html',     label: 'Nosotros' },
    { href: 'contacto.html',     label: 'Contacto' },
  ];

  const linksHTML = navLinks.map(l =>
    `<li><a href="${l.href}" class="nav-link">${l.label}</a></li>`
  ).join('');

  const mobileLinksHTML = navLinks.map(l =>
    `<a href="${l.href}">${l.label}</a>`
  ).join('');

  placeholder.outerHTML = `
    <nav class="navbar transparent" id="navbar" role="navigation" aria-label="Navegación principal">
      <div class="nav-inner">
        <a href="index.html" class="nav-logo" aria-label="${CONFIG.nombreSitio} — Inicio">
          ${CONFIG.nombreSitio.split(' ')[0]}<span> ${CONFIG.nombreSitio.split(' ').slice(1).join(' ')}</span>
        </a>
        <ul class="nav-links" role="list">${linksHTML}</ul>
        <a href="propiedades.html" class="nav-cta" aria-label="Ver propiedades">Ver propiedades</a>
        <button class="hamburger" id="hamburger" aria-label="Abrir menú" aria-expanded="false">
          <span class="bar"></span>
          <span class="bar"></span>
          <span class="bar"></span>
        </button>
      </div>
    </nav>
    <div class="mobile-menu" id="mobileMenu" role="dialog" aria-label="Menú móvil" aria-hidden="true">
      ${mobileLinksHTML}
    </div>
  `;
}

/* ── FOOTER ──────────────────────────────────────────────── */
function injectFooter() {
  const placeholder = document.getElementById('footer-placeholder');
  if (!placeholder) return;

  placeholder.outerHTML = `
    <footer class="footer" role="contentinfo">
      <div class="footer-inner">
        <div class="footer-top">
          <div class="footer-brand">
            <p class="footer-logo">${CONFIG.nombreSitio}</p>
            <p class="footer-tagline">${CONFIG.tagline}</p>
          </div>
          <div class="footer-col">
            <h5>Propiedades</h5>
            <ul>
              <li><a href="propiedades.html?tipo=apartamento">Apartamentos</a></li>
              <li><a href="propiedades.html?tipo=apartaestudio">Apartaestudios</a></li>
              <li><a href="propiedades.html?tipo=casa">Casas</a></li>
              <li><a href="propiedades.html?tipo=renta">En Renta</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Navegación</h5>
            <ul>
              <li><a href="index.html">Inicio</a></li>
              <li><a href="propiedades.html">Propiedades</a></li>
              <li><a href="nosotros.html">Nosotros</a></li>
              <li><a href="contacto.html">Contacto</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h5>Contacto</h5>
            <ul>
              <li><a href="tel:${CONFIG.telefono.replace(/\s/g,'')}">${CONFIG.telefono}</a></li>
              <li><a href="mailto:${CONFIG.email}">${CONFIG.email}</a></li>
              <li><a href="https://wa.me/${CONFIG.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li>
              <li><span style="font-size:.8rem;color:rgba(255,255,255,.4)">${CONFIG.horario}</span></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>&copy; <span id="year"></span> ${CONFIG.nombreSitio}. Todos los derechos reservados.</span>
          <span>${CONFIG.direccion}</span>
        </div>
      </div>
    </footer>

    <!-- Botón flotante WhatsApp -->
    <a href="https://wa.me/${CONFIG.whatsapp}?text=Hola%2C%20quiero%20información%20sobre%20propiedades"
       class="wa-float" target="_blank" rel="noopener noreferrer"
       aria-label="Contactar por WhatsApp">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
      </svg>
    </a>
  `;
}
