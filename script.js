// ═══════════════════════════════════════════
//  PORTAFOLIO · Daniel Olavarría
// ═══════════════════════════════════════════

// ── Tema claro / oscuro ──────────────────────
const botonTema = document.getElementById('botonTema');

function aplicarTema(modoClaro) {
  document.body.classList.toggle('claro', modoClaro);
  botonTema.setAttribute('aria-label', modoClaro ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro');
}

let modoClaro = localStorage.getItem('tema') === 'claro';
aplicarTema(modoClaro);

botonTema.addEventListener('click', () => {
  modoClaro = !modoClaro;
  aplicarTema(modoClaro);
  localStorage.setItem('tema', modoClaro ? 'claro' : 'oscuro');
});

// ── Menú en móvil ────────────────────────────
const botonMenu = document.getElementById('botonMenu');
const menu = document.getElementById('menu');
const barra = document.getElementById('barra');

function cerrarMenu() {
  menu.classList.remove('abierto');
  botonMenu.setAttribute('aria-expanded', 'false');
}

botonMenu.addEventListener('click', () => {
  const abierto = menu.classList.toggle('abierto');
  botonMenu.setAttribute('aria-expanded', String(abierto));
});

menu.querySelectorAll('a').forEach((enlace) => enlace.addEventListener('click', cerrarMenu));

// cerrar al tocar fuera de la barra
document.addEventListener('click', (evento) => {
  if (!barra.contains(evento.target)) cerrarMenu();
});

// ── Aparición suave al hacer scroll ──────────
const observadorAparicion = new IntersectionObserver((entradas) => {
  entradas.forEach((entrada) => {
    if (entrada.isIntersecting) {
      entrada.target.classList.add('visible');
      observadorAparicion.unobserve(entrada.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.aparecer').forEach((elemento) => observadorAparicion.observe(elemento));

// ── Enlace activo del menú según la sección ──
const enlacesMenu = [...menu.querySelectorAll('a')];
const secciones = enlacesMenu.map((enlace) => document.querySelector(enlace.getAttribute('href')));

function marcarEnlaceActivo() {
  let actual = secciones[0].id;
  secciones.forEach((seccion) => {
    if (seccion && window.scrollY >= seccion.offsetTop - 160) actual = seccion.id;
  });
  enlacesMenu.forEach((enlace) => {
    enlace.classList.toggle('activo', enlace.getAttribute('href') === '#' + actual);
  });
}

// ── Botón volver arriba ──────────────────────
const botonSubir = document.getElementById('volverArriba');

window.addEventListener('scroll', () => {
  marcarEnlaceActivo();
  botonSubir.classList.toggle('visible', window.scrollY > 600);
}, { passive: true });
marcarEnlaceActivo();

botonSubir.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// ── Copiar correo / teléfono + aviso ─────────
const aviso = document.getElementById('aviso');
const avisoTexto = document.getElementById('avisoTexto');
let temporizadorAviso;

function mostrarAviso(mensaje) {
  avisoTexto.textContent = mensaje;
  aviso.classList.add('visible');
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => aviso.classList.remove('visible'), 2500);
}

async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    // plan B para navegadores sin la API moderna
    const areaTexto = document.createElement('textarea');
    areaTexto.value = texto;
    areaTexto.style.position = 'fixed';
    areaTexto.style.opacity = '0';
    document.body.appendChild(areaTexto);
    areaTexto.select();
    document.execCommand('copy');
    areaTexto.remove();
  }
}

// cualquier botón con data-copiar copia su valor
document.querySelectorAll('[data-copiar]').forEach((boton) => {
  boton.addEventListener('click', async () => {
    await copiarTexto(boton.dataset.copiar);
    mostrarAviso(boton.dataset.etiqueta + ' copiado al portapapeles');
  });
});

// ── Formulario de contacto (FormSubmit) ──────
const formulario = document.getElementById('formularioContacto');
const estadoFormulario = document.getElementById('estadoFormulario');

formulario.addEventListener('submit', async (evento) => {
  evento.preventDefault();

  const botonEnviar = formulario.querySelector('.boton-enviar');
  const textoBoton = botonEnviar.querySelector('span');
  const datos = Object.fromEntries(new FormData(formulario));

  botonEnviar.disabled = true;
  textoBoton.textContent = 'Enviando…';
  estadoFormulario.textContent = '';
  estadoFormulario.className = 'formulario-estado';

  try {
    const respuesta = await fetch(formulario.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(datos)
    });
    if (!respuesta.ok) throw new Error('Envío rechazado');

    formulario.reset();
    estadoFormulario.textContent = '¡Mensaje enviado! Te responderé lo antes posible.';
    estadoFormulario.classList.add('exito');
  } catch {
    estadoFormulario.textContent = 'No se pudo enviar. Inténtalo otra vez o escríbeme al correo.';
    estadoFormulario.classList.add('error');
  } finally {
    botonEnviar.disabled = false;
    textoBoton.textContent = 'Enviar mensaje';
  }
});

// ── Año actual en el pie ─────────────────────
document.getElementById('anioActual').textContent = new Date().getFullYear();
