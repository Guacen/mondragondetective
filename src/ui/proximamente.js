import { conectarNativo } from './nativo.js';

// Formulario de aviso de las páginas «próximamente»: arma un mailto.
const formulario = document.querySelector('form[data-asunto]');

formulario?.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const correo = formulario.querySelector('input[type="email"]').value;
  if (!correo) return;
  const { asunto, cuerpo } = formulario.dataset;
  location.href = `mailto:mondragón@ejemplo.com?subject=${asunto}&body=${cuerpo}${encodeURIComponent(correo)}`;
});

conectarNativo(() => { location.href = '../index.html'; }).catch((error) => console.warn('[Nativo]', error));
