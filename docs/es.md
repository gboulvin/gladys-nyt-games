# NYT Games

Estadísticas NYT de Wordle, Spelling Bee y Connections: rachas y partidas jugadas.

Integración en la nube, utilizable en todo el mundo. Lee sus estadísticas del servicio de juegos del New York Times, como la integración «NYT Games» de Home Assistant.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **NYT Games** y pulse **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

1. Inicie sesión en [nytimes.com](https://www.nytimes.com) en su navegador.
2. Abra las herramientas de desarrollo (F12), luego **Almacenamiento** (o **Aplicación**) > **Cookies** > `https://www.nytimes.com`, y copie el valor de la cookie `NYT-S`.
3. Péguelo en el campo **Cookie NYT-S** de la integración y guarde. El valor se guarda como secreto y nunca se escribe en los registros.
4. Pulse **Probar la conexión**. La cookie acaba caducando: pegue una nueva cuando la integración indique que fue rechazada.

El **intervalo de actualización** (mínimo 5 minutos, 15 por defecto) fija la frecuencia de lectura de las estadísticas.

## Uso

Abra la pestaña Descubrimiento y añada los tres dispositivos: **NYT Wordle**, **NYT Spelling Bee** y **NYT Connections**. Sus características son contadores de solo lectura:

- Wordle y Connections: racha actual, mejor racha, partidas jugadas, partidas ganadas.
- Spelling Bee: puzles empezados, palabras encontradas, pangramas encontrados.

## Escenas y paneles

- **Disparadores**: _Partida jugada_ (se vio una nueva partida, con `game`, `games_played`, `current_streak`) y _Racha perdida_ (la racha de Wordle o Connections bajó, con `game`, `previous_streak`). Se disparan en la actualización que ve el cambio, nunca justo después de un reinicio.
- **Acción**: _Actualizar estadísticas de NYT Games_ lee un juego o todos ahora y devuelve el número de juegos actualizados y las dos rachas. No dispara disparadores: lo hace la siguiente actualización regular.
- **Widget**: _NYT Games_ muestra en directo las rachas de Wordle y Connections y las palabras de Spelling Bee, con un botón de actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-nyt-games/issues).
