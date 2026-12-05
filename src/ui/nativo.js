// Botón «Atrás», barra de estado y pantalla de arranque de la app Android. En la web no hace nada.
// Los plugins se importan al vuelo para que las pruebas puedan cargar este módulo en Node.

// Qué hace «Atrás» en la página de un caso: primero cierra lo que tape, después retrocede.
export function decidirAtras({ dialogoAbierto, panelAbierto, vista }) {
  if (dialogoAbierto) return 'cerrar-dialogo';
  if (panelAbierto) return 'cerrar-panel';
  if (vista === 'grupo' || vista === 'acusacion') return 'al-capitulo';
  if (vista === 'final') return 'a-portada';
  return 'preguntar-salida';
}

export async function conectarNativo(alPulsarAtras) {
  const { Capacitor } = await import('@capacitor/core');
  if (!Capacitor.isNativePlatform()) return;

  const [{ App }, { StatusBar, Style }, { SplashScreen }] = await Promise.all([
    import('@capacitor/app'),
    import('@capacitor/status-bar'),
    import('@capacitor/splash-screen'),
  ]);
  await App.addListener('backButton', () => alPulsarAtras(App));
  // Style.Dark significa fondo oscuro: iconos claros.
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  StatusBar.setBackgroundColor({ color: '#0c1118' }).catch(() => {});
  SplashScreen.hide({ fadeOutDuration: 300 }).catch(() => {});
}
