(() => {
  const nombresVistas = ['inicio','catalogo','detalle','registro','acceso','perfil','publicar','partidas','comunidad','ayuda'];
  const vistas = new Map(nombresVistas.map(nombre => [nombre, document.getElementById('vista-' + nombre)]));
  const aviso = document.getElementById('aviso');
  const menu = document.getElementById('menu-movil');
  const botonMenu = document.querySelector('.boton-menu');
  let temporizadorAviso;

  function mostrarVista(nombre, actualizarDireccion = true) {
    const vistaElegida = vistas.get(nombre) || vistas.get('inicio');
    vistas.forEach((elemento, clave) => {
      if (!elemento) return;
      const activa = elemento === vistaElegida;
      elemento.classList.toggle('activa', activa);
      elemento.setAttribute('aria-hidden', String(!activa));
    });
    if (actualizarDireccion) history.replaceState(null, '', '#' + nombre);
    if (menu) menu.hidden = true;
    if (botonMenu) botonMenu.setAttribute('aria-expanded', 'false');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function mostrarAviso(mensaje) {
    aviso.textContent = mensaje || 'Esta es una vista de prototipo. La función se implementará en un hito posterior.';
    aviso.hidden = false;
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => { aviso.hidden = true; }, 3600);
  }

  document.addEventListener('click', evento => {
    const activadorVista = evento.target.closest('[data-vista]');
    if (activadorVista) {
      evento.preventDefault();
      mostrarVista(activadorVista.dataset.vista);
      return;
    }
    const activadorAviso = evento.target.closest('[data-aviso]');
    if (activadorAviso) {
      evento.preventDefault();
      mostrarAviso(activadorAviso.dataset.aviso);
      return;
    }
    const enlace = evento.target.closest('a[href^="#"]');
    if (enlace) {
      const destino = enlace.getAttribute('href').slice(1);
      if (vistas.has(destino)) {
        evento.preventDefault();
        mostrarVista(destino);
      }
    }
  });

  document.querySelectorAll('[data-formulario-demo]').forEach(formulario => {
    formulario.addEventListener('submit', evento => {
      evento.preventDefault();
      mostrarAviso('Prototipo académico: esta acción se conectará al servidor en los hitos posteriores.');
    });
  });

  if (botonMenu) {
    botonMenu.addEventListener('click', () => {
      const abrir = menu.hidden;
      menu.hidden = !abrir;
      botonMenu.setAttribute('aria-expanded', String(abrir));
    });
  }

  const vistaInicial = location.hash.slice(1);
  mostrarVista(vistas.has(vistaInicial) ? vistaInicial : 'inicio', false);
})();
