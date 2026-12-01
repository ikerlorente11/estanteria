/**
 * What changed in each version of the apps, for «Ajustes → Acerca de» (the newest first). Kept by hand: every
 * version that goes out (a build for the stores or an update over the air) gets its entry here, in the same
 * commit that gets it ready, and its number where the app says it (Android: app/web/src/release.ts; the
 * desktop: its tauri.conf.json).
 */
export interface Release {
  version: string
  /** yyyy-mm-dd */
  date: string
  notes: { es: string; en: string }[]
}

export type ChangelogPlatform = 'android' | 'desktop'

export const CHANGELOG: Record<ChangelogPlatform, Release[]> = {
  android: [
    {
      version: '0.6.3',
      date: '2026-12-01',
      notes: [
        { es: 'Cada cosa en su pestaña: lo que está en una carpeta «Cómics» sale en Cómics aunque sea un PDF, y lo de una carpeta «Manga» en la pestaña nueva Manga. Lo demás, por su formato, como hasta ahora.',
          en: 'Everything in its tab: what is in a «Comics» folder shows in Comics even if it is a PDF, and what is in a «Manga» folder in the new Manga tab. The rest, by its format, as until now.' },
      ],
    },
    {
      version: '0.6.2',
      date: '2026-12-01',
      notes: [
        { es: 'El icono, centrado: el libro inclinado lo llevaba hacia la derecha (se notaba sobre todo al abrir la app).',
          en: 'The icon, centred: the leaning book pulled it to the right (it showed most when opening the app).' },
      ],
    },
    {
      version: '0.6.1',
      date: '2026-12-01',
      notes: [
        { es: 'Lo abierto desde otra app ya no desaparece al cerrar la estantería: se guarda una copia (o se usa el de tus carpetas si ya está en ellas).',
          en: 'What you open from another app no longer disappears when the shelf closes: a copy is kept (or the one in your folders is used, if it is there).' },
        { es: 'Lo que descargas (de Telegram o de un catálogo) sale al momento en la estantería, en la carpeta donde va a quedar, sin recargar; cuando llega a tu servidor, esa copia y la del servidor son la misma: no te ofrece descargarlo otra vez y se lee de aquí.',
          en: 'What you download (from Telegram or a catalog) shows at once on the shelf, in the folder it will be in, without reloading; once it reaches your server, that copy and the server’s are the same: it does not offer to download it again and it is read from here.' },
        { es: 'Un solo «Borrar»: si está aquí y en tu servidor te pregunta si lo quitas solo de este dispositivo o de todos lados; en las carpetas también. Las preguntas salen con el aspecto de la app, no con el aviso del sistema.',
          en: 'One «Delete»: if it is here and on your server it asks whether to remove it only from this device or from everywhere; in folders too. Questions show in the app’s look, not the system’s dialog.' },
        { es: 'Lo que abres desde otra app («Abrir con») se queda en tu estantería y te pregunta si lo subes a tu servidor.',
          en: 'What you open from another app («Open with») stays on your shelf, and it asks whether to upload it to your server.' },
        { es: 'Entrar en Telegram desde el mismo móvil: «Entrar con el teléfono» te lleva al chat donde llega el código y, al volver, se pone solo.',
          en: 'Signing in to Telegram from the same phone: «Sign in with your phone» takes you to the chat where the code arrives and, when you come back, it is filled in by itself.' },
      ],
    },
    {
      version: '0.6.0',
      date: '2026-11-30',
      notes: [
        { es: 'Icono nuevo: libros en una balda sobre el ámbar de la app, también con los iconos temáticos de Android.',
          en: 'New icon: books on a shelf on the app’s amber, also with Android’s themed icons.' },
      ],
    },
    {
      version: '0.5.5',
      date: '2026-11-25',
      notes: [
        { es: 'Tu servidor propio se conecta con tu contraseña de siempre: la app se crea una contraseña de aplicación para este móvil y no guarda la tuya. Si la que tenías caduca, vuelve a conectarlo en Bibliotecas con tu contraseña.',
          en: 'Your own server connects with your usual password: the app makes itself an app password for this phone and does not keep yours. If the one you had expires, connect it again in Libraries with your password.' },
      ],
    },
    {
      version: '0.5.4',
      date: '2026-11-17',
      notes: [
        { es: 'Lo guardado en el dispositivo que no llegó a tu servidor (sin conexión, el servidor caído o uno que aún no guardaba vídeos) se sube solo en cuanto vuelve a contestar.',
          en: 'What was kept on the device and did not get to your server (offline, the server down, or one that did not keep videos yet) goes up by itself as soon as it answers again.' },
      ],
    },
    {
      version: '0.5.3',
      date: '2026-11-17',
      notes: [
        { es: 'La barra de abajo, con cuatro pestañas: Inicio, Estantería, Favoritos y Catálogos. Colecciones va dentro de Estantería, y Bibliotecas y Ajustes arriba a la derecha.',
          en: 'The bar at the bottom, with four tabs: Home, Shelf, Favorites and Catalogs. Collections are inside Shelf, and Libraries and Settings at the top right.' },
        { es: 'Catálogos: los que has añadido (MangaDex, textos.info…) van en su propio grupo plegable, «Tus catálogos», como los demás.',
          en: 'Catalogs: the ones you added (MangaDex, textos.info…) go in a foldable group of their own, “Your catalogs”, like the rest.' },
      ],
    },
    {
      version: '0.5.2',
      date: '2026-11-17',
      notes: [
        { es: 'Borrar una serie entera desde su página: quitar de este dispositivo sus copias o borrarla de todos lados (de tu servidor, de tus favoritos y colecciones).',
          en: 'Delete a whole series from its page: remove its copies from this device or delete it everywhere (from your server, your favorites and collections).' },
      ],
    },
    {
      version: '0.5.1',
      date: '2026-11-17',
      notes: [
        { es: 'Borrar desde la ficha: «Quitar de este dispositivo» (lo descargado o guardado para leer sin conexión) o «Borrar de todos lados», también de tu servidor (queda un tiempo en su papelera), de tus colecciones y favoritos.',
          en: 'Delete from an item’s page: “Remove from this device” (what was downloaded or kept to read offline) or “Delete everywhere”, also from your server (it stays a while in its trash), your collections and favorites.' },
        { es: 'Telegram solo sale en los dispositivos donde has entrado; en otro, añádelo otra vez y vuelve tu misma biblioteca.',
          en: 'Telegram only shows on the devices where you signed in; on another one, add it again and your same library comes back.' },
      ],
    },
    {
      version: '0.5.0',
      date: '2026-11-17',
      notes: [
        { es: 'Telegram: tu cuenta como una biblioteca más (Bibliotecas › Añadir › Telegram, con un QR o con tu teléfono, una vez en cada dispositivo). En Catálogos salen tus canales y grupos con su foto; «Elegir canales» deja solo los que te interesan.',
          en: 'Telegram: your account as one more library (Libraries › Add › Telegram, with a QR code or your phone, once on each device). Catalogs shows your channels and groups with their picture; “Choose channels” keeps only the ones you care about.' },
        { es: 'Cada canal con sus Archivos, Imágenes y Vídeos: las imágenes se leen como un cómic y los vídeos se ven al momento, sin guardar nada. Con «Seleccionar» guardas lo que quieras: archivos y vídeos tal cual, imágenes juntas como un cómic.',
          en: 'Each channel with its Files, Images and Videos: images are read like a comic and videos play right away, without keeping anything. With “Select” you keep what you want: files and videos as they are, images together as a comic.' },
        { es: 'Colecciones: agrupa lo que quieras de tu biblioteca (series, archivos, series de catálogos, lo guardado de Telegram) en colecciones tuyas, una misma cosa en varias. Con tu servidor, en todos tus dispositivos.',
          en: 'Collections: group whatever you want from your library (series, files, catalog series, what you kept from Telegram) in collections of your own, the same thing in several. With your server, on all your devices.' },
        { es: 'Vídeos en la estantería: se ven en la app (filtro «Vídeos»), también los de este dispositivo y sin conexión.',
          en: 'Videos on the shelf: they play in the app (“Videos” filter), also the ones on this device and offline.' },
      ],
    },
    {
      version: '0.4.5',
      date: '2026-11-16',
      notes: [
        { es: 'Invitaciones: si alguien te invita a su catálogo, pega el enlace en Bibliotecas › «Unirse con una invitación». Instalas tus propias extensiones y lo que descargas se queda en tu dispositivo; «Otro dispositivo» da un enlace para usarla también en otro tuyo.',
          en: 'Invitations: if someone invites you to their catalog, paste the link in Libraries › “Join with an invitation”. You install your own extensions and what you download stays on your device; “Another device” gives a link to use it on another one of yours.' },
        { es: 'Si administras el servidor, Bibliotecas › Invitados: invita a amigos a tu catálogo de Suwayomi, mira su uso y quítales el acceso cuando quieras.',
          en: 'If you run the server, Libraries › Guests: invite friends to your Suwayomi catalog, see their use and take away their access whenever you want.' },
      ],
    },
    {
      version: '0.4.4',
      date: '2026-11-13',
      notes: [
        { es: 'En Estantería → Todas, las carpetas del móvil salen bajo «En este dispositivo» (ponía «En este PC»).',
          en: 'In Shelf → All, the phone’s folders now show under “On this device” (it said “On this PC”).' },
      ],
    },
    {
      version: '0.4.3',
      date: '2026-11-13',
      notes: [
        { es: 'Con tu servidor conectado, las fuentes de tus bibliotecas Suwayomi ya salen en Catálogos aunque las bibliotecas lleguen del servidor después de abrir la página (salían 0).',
          en: 'With your server connected, the sources of your Suwayomi libraries now show in Catalogs even when the libraries arrive from the server after the page opens (they showed 0).' },
      ],
    },
    {
      version: '0.4.2',
      date: '2026-11-12',
      notes: [
        { es: 'Komga, Kavita, catálogos OPDS y carpetas WebDAV se vuelven a conectar en Bibliotecas, ahora sin servidor: se navegan en Catálogos («Tus bibliotecas») y lo que abres se descarga para leerlo.',
          en: 'Komga, Kavita, OPDS catalogs and WebDAV folders can be connected again in Libraries, now without a server: browse them in Catalogs («Your libraries») and what you open is downloaded to read.' },
        { es: 'Internet Archive vuelve como catálogo preparado: cómics clásicos y libros digitalizados de dominio público.',
          en: 'The Internet Archive is back as a ready-made catalog: classic comics and scanned public-domain books.' },
        { es: '«Mantenerme al día» también en una serie de un catálogo OPDS (un Komga, un Kavita…): tu servidor descarga cada libro nuevo.',
          en: '«Keep me up to date» also on a series of an OPDS catalog (a Komga, a Kavita…): your server downloads each new book.' },
        { es: 'Los desplegables (tipo de biblioteca, orden, idioma, letra…) se abren junto a su campo; en la tableta salían arriba de la pantalla, de lado a lado.',
          en: 'Drop-downs (library type, order, language, font…) open next to their field; on the tablet they came out at the top of the screen, edge to edge.' },
      ],
    },
    {
      version: '0.4.1',
      date: '2026-11-12',
      notes: [
        { es: 'Las marcas, notas y subrayados de tus archivos del dispositivo pasan también a tus otros dispositivos que tengan el mismo archivo.',
          en: 'The bookmarks, notes and highlights of your files on this device also reach your other devices that have the same file.' },
        { es: 'Si usas más de un servidor, lo que queda pendiente de enviar sin conexión ya no se mezcla entre cuentas.',
          en: 'If you use more than one server, what is left to send while offline no longer mixes between accounts.' },
      ],
    },
    {
      version: '0.4.0',
      date: '2026-11-12',
      notes: [
        { es: 'Favoritos: marca con la estrella series, archivos y series de los catálogos, y tenlos juntos en «Favoritos»; con tu servidor, en todos tus dispositivos.',
          en: 'Favourites: star series, files and catalog series and find them together in «Favoritos»; with your server, on all your devices.' },
        { es: '«Mantenerme al día» en una serie de MangaDex o Suwayomi: tu servidor descarga cada capítulo nuevo según sale, y lo que el catálogo retire se queda en tu nube.',
          en: '«Keep me up to date» on a MangaDex or Suwayomi series: your server downloads each new chapter as it comes out, and what the catalog takes down stays in your cloud.' },
        { es: 'Con tu servidor conectado, lo que descargas de un catálogo se queda en el dispositivo y además se guarda en tu nube; lo que bajó el servidor sale marcado.',
          en: 'With your server connected, what you download from a catalog stays on the device and is also saved to your cloud; what the server fetched shows as downloaded.' },
        { es: 'Sigue donde ibas en otro dispositivo: «Ibas por la página 45 en el móvil · Ir allí»; gana siempre lo último que leíste, aunque un dispositivo estuviera sin conexión.',
          en: 'Pick up where you were on another device: «You were on page 45 on the phone · Go there»; what you read last always wins, even if a device was offline.' },
        { es: 'Tus bibliotecas Suwayomi y catálogos son los mismos en todos tus dispositivos, y el progreso de archivos sueltos y capítulos leídos en línea también viaja.',
          en: 'Your Suwayomi libraries and catalogs are the same on all your devices, and the progress of loose files and chapters read online travels too.' },
      ],
    },
    {
      version: '0.3.0',
      date: '2026-11-12',
      notes: [
        { es: 'Descargas para leer sin conexión mucho más rápidas: el cómic (CBZ, CBR, CB7, CBT) o el PDF baja entero y el móvil saca las páginas; varias a la vez.',
          en: 'Much faster downloads for reading offline: the comic (CBZ, CBR, CB7, CBT) or the PDF comes whole and the phone takes its pages out; several at once.' },
        { es: 'Cancelar corta ya lo que va: la subida al servidor o la descarga de un catálogo en curso se paran al momento.',
          en: 'Cancelling now cuts what is going: an upload to the server or a catalog download in progress stops at once.' },
      ],
    },
    {
      version: '0.2.1',
      date: '2026-11-12',
      notes: [
        { es: 'Lector: las barras solo salen o se esconden al tocar el centro de la página; en los libros, los márgenes también pasan página.',
          en: 'Reader: the bars only show or hide with a tap in the middle of the page; in books, the margins turn the page too.' },
        { es: 'Catálogos: los idiomas, en un desplegable de selección múltiple; en Extensiones eliges qué idiomas de cada extensión se ven (al instalar una con muchos, solo el tuyo y el inglés).',
          en: 'Catalogs: languages in a multi-choice drop-down; in Extensions you choose which languages of each extension show (installing one with many, only yours and English).' },
        { es: 'Subidas al servidor: varias a la vez, solo lo que falta (si ya está, te lo dice en vez de dar error), en la carpeta de su serie, y se pueden cancelar.',
          en: 'Uploads to the server: several at once, only what is missing (if it is there already, it says so instead of failing), in the folder of its series, and they can be cancelled.' },
        { es: 'Descargas: botón «Cancelar» a la vista, «Parar todo» en Descargas y cancelar las de los catálogos (una o toda la serie).',
          en: 'Downloads: a visible «Cancel» button, «Stop all» in Downloads, and cancelling catalog downloads (one or the whole series).' },
        { es: 'Al conectar un servidor, una dirección mal escrita ya no se guarda: dice que no se pudo conectar.',
          en: 'Connecting a server, a mistyped address is no longer kept: it says it could not connect.' },
        { es: 'Ajustes enseña la versión y sus novedades.', en: 'Settings shows the version and what is new in it.' },
      ],
    },
    {
      version: '0.2.0',
      date: '2026-11-11',
      notes: [
        { es: 'Primera versión para Google Play: lector local de cómics, manga y libros (CBZ, CBR, CB7, PDF, EPUB, MOBI, FB2, DjVu…), catálogos y bibliotecas (servidor propio, OPDS, Komga, Kavita, WebDAV, Suwayomi).',
          en: 'First version for Google Play: a local reader of comics, manga and books (CBZ, CBR, CB7, PDF, EPUB, MOBI, FB2, DjVu…), catalogs and libraries (own server, OPDS, Komga, Kavita, WebDAV, Suwayomi).' },
        { es: 'Pantalla de inicio clara u oscura y el sentido de lectura como ajuste para todo.', en: 'A light or dark splash screen, and the reading direction as one setting for everything.' },
      ],
    },
  ],
  desktop: [
    {
      version: '0.6.9',
      date: '2026-12-01',
      notes: [
        { es: 'Cada cosa en su pestaña: lo que está en una carpeta «Cómics» sale en Cómics aunque sea un PDF, y lo de una carpeta «Manga» en la pestaña nueva Manga. Lo demás, por su formato, como hasta ahora.',
          en: 'Everything in its tab: what is in a «Comics» folder shows in Comics even if it is a PDF, and what is in a «Manga» folder in the new Manga tab. The rest, by its format, as until now.' },
      ],
    },
    {
      version: '0.6.8',
      date: '2026-12-01',
      notes: [
        { es: 'El icono, centrado: el libro inclinado lo llevaba hacia la derecha.',
          en: 'The icon, centred: the leaning book pulled it to the right.' },
      ],
    },
    {
      version: '0.6.7',
      date: '2026-12-01',
      notes: [
        { es: 'Lo que descargas (de Telegram o de un catálogo) sale al momento en la estantería, en la carpeta donde va a quedar, sin recargar; cuando llega a tu servidor, esa copia y la del servidor son la misma: no te ofrece descargarlo otra vez y se lee de aquí.',
          en: 'What you download (from Telegram or a catalog) shows at once on the shelf, in the folder it will be in, without reloading; once it reaches your server, that copy and the server’s are the same: it does not offer to download it again and it is read from here.' },
        { es: 'Un solo «Borrar»: si está aquí y en tu servidor te pregunta si lo quitas solo de este dispositivo o de todos lados; en las carpetas también. Las preguntas salen con el aspecto de la app, no con el aviso del sistema.',
          en: 'One «Delete»: if it is here and on your server it asks whether to remove it only from this device or from everywhere; in folders too. Questions show in the app’s look, not the system’s dialog.' },
        { es: 'Lo que abres desde otra app («Abrir con») se queda en tu estantería y te pregunta si lo subes a tu servidor.',
          en: 'What you open from another app («Open with») stays on your shelf, and it asks whether to upload it to your server.' },
      ],
    },
    {
      version: '0.6.6',
      date: '2026-11-30',
      notes: [
        { es: 'Icono nuevo: libros en una balda sobre el ámbar de la app, también en la barra de tareas y la bandeja.',
          en: 'New icon: books on a shelf on the app’s amber, also on the taskbar and in the tray.' },
      ],
    },
    {
      version: '0.6.5',
      date: '2026-11-25',
      notes: [
        { es: 'Tu servidor propio se conecta con tu contraseña de siempre: la app se crea una contraseña de aplicación para este equipo y no guarda la tuya.',
          en: 'Your own server connects with your usual password: the app makes itself an app password for this computer and does not keep yours.' },
        { es: 'Se actualiza sola si no la instalaste con PC Toolkit: baja la versión nueva y la instala al cerrar (o al pulsar «Reiniciar ahora»).',
          en: 'It updates itself if you did not install it with PC Toolkit: it downloads the new version and installs it on closing (or on “Restart now”).' },
      ],
    },
    {
      version: '0.6.4',
      date: '2026-11-17',
      notes: [
        { es: 'Lo guardado en el dispositivo que no llegó a tu servidor (sin conexión, el servidor caído o uno que aún no guardaba vídeos) se sube solo en cuanto vuelve a contestar.',
          en: 'What was kept on the device and did not get to your server (offline, the server down, or one that did not keep videos yet) goes up by itself as soon as it answers again.' },
      ],
    },
    {
      version: '0.6.3',
      date: '2026-11-17',
      notes: [
        { es: 'Catálogos: los que has añadido (MangaDex, textos.info…) van en su propio grupo plegable, «Tus catálogos», como los demás.',
          en: 'Catalogs: the ones you added (MangaDex, textos.info…) go in a foldable group of their own, “Your catalogs”, like the rest.' },
      ],
    },
    {
      version: '0.6.2',
      date: '2026-11-17',
      notes: [
        { es: 'Borrar una serie entera desde su página: quitar de este dispositivo sus copias o borrarla de todos lados (de tu servidor, de tus favoritos y colecciones).',
          en: 'Delete a whole series from its page: remove its copies from this device or delete it everywhere (from your server, your favorites and collections).' },
      ],
    },
    {
      version: '0.6.1',
      date: '2026-11-17',
      notes: [
        { es: 'Borrar desde la ficha: «Quitar de este dispositivo» (lo descargado o guardado para leer sin conexión) o «Borrar de todos lados», también de tu servidor (queda un tiempo en su papelera), de tus colecciones y favoritos.',
          en: 'Delete from an item’s page: “Remove from this device” (what was downloaded or kept to read offline) or “Delete everywhere”, also from your server (it stays a while in its trash), your collections and favorites.' },
        { es: 'Telegram solo sale en los dispositivos donde has entrado; en otro, añádelo otra vez y vuelve tu misma biblioteca.',
          en: 'Telegram only shows on the devices where you signed in; on another one, add it again and your same library comes back.' },
      ],
    },
    {
      version: '0.6.0',
      date: '2026-11-17',
      notes: [
        { es: 'Telegram: tu cuenta como una biblioteca más (Bibliotecas › Añadir › Telegram, con un QR o con tu teléfono, una vez en cada dispositivo). En Catálogos salen tus canales y grupos con su foto; «Elegir canales» deja solo los que te interesan.',
          en: 'Telegram: your account as one more library (Libraries › Add › Telegram, with a QR code or your phone, once on each device). Catalogs shows your channels and groups with their picture; “Choose channels” keeps only the ones you care about.' },
        { es: 'Cada canal con sus Archivos, Imágenes y Vídeos: las imágenes se leen como un cómic y los vídeos se ven al momento, sin guardar nada. Con «Seleccionar» guardas lo que quieras: archivos y vídeos tal cual, imágenes juntas como un cómic.',
          en: 'Each channel with its Files, Images and Videos: images are read like a comic and videos play right away, without keeping anything. With “Select” you keep what you want: files and videos as they are, images together as a comic.' },
        { es: 'Colecciones: agrupa lo que quieras de tu biblioteca (series, archivos, series de catálogos, lo guardado de Telegram) en colecciones tuyas, una misma cosa en varias. Con tu servidor, en todos tus dispositivos.',
          en: 'Collections: group whatever you want from your library (series, files, catalog series, what you kept from Telegram) in collections of your own, the same thing in several. With your server, on all your devices.' },
        { es: 'Vídeos en la estantería: se ven en la app (filtro «Vídeos»), también los de este dispositivo y sin conexión.',
          en: 'Videos on the shelf: they play in the app (“Videos” filter), also the ones on this device and offline.' },
      ],
    },
    {
      version: '0.5.3',
      date: '2026-11-16',
      notes: [
        { es: 'Invitaciones: si alguien te invita a su catálogo, pega el enlace en Bibliotecas › «Unirse con una invitación». Instalas tus propias extensiones y lo que descargas se queda en tu dispositivo; «Otro dispositivo» da un enlace para usarla también en otro tuyo.',
          en: 'Invitations: if someone invites you to their catalog, paste the link in Libraries › “Join with an invitation”. You install your own extensions and what you download stays on your device; “Another device” gives a link to use it on another one of yours.' },
        { es: 'Si administras el servidor, Bibliotecas › Invitados: invita a amigos a tu catálogo de Suwayomi, mira su uso y quítales el acceso cuando quieras.',
          en: 'If you run the server, Libraries › Guests: invite friends to your Suwayomi catalog, see their use and take away their access whenever you want.' },
      ],
    },
    {
      version: '0.5.2',
      date: '2026-11-12',
      notes: [
        { es: 'Komga, Kavita, catálogos OPDS y carpetas WebDAV se vuelven a conectar en Bibliotecas, ahora sin servidor: se navegan en Catálogos («Tus bibliotecas») y lo que abres se descarga para leerlo.',
          en: 'Komga, Kavita, OPDS catalogs and WebDAV folders can be connected again in Libraries, now without a server: browse them in Catalogs («Your libraries») and what you open is downloaded to read.' },
        { es: 'Internet Archive vuelve como catálogo preparado: cómics clásicos y libros digitalizados de dominio público.',
          en: 'The Internet Archive is back as a ready-made catalog: classic comics and scanned public-domain books.' },
        { es: '«Mantenerme al día» también en una serie de un catálogo OPDS (un Komga, un Kavita…): tu servidor descarga cada libro nuevo.',
          en: '«Keep me up to date» also on a series of an OPDS catalog (a Komga, a Kavita…): your server downloads each new book.' },
        { es: 'Los desplegables (tipo de biblioteca, orden, idioma, letra…) se abren junto a su campo; en la tableta salían arriba de la pantalla, de lado a lado.',
          en: 'Drop-downs (library type, order, language, font…) open next to their field; on the tablet they came out at the top of the screen, edge to edge.' },
      ],
    },
    {
      version: '0.5.1',
      date: '2026-11-12',
      notes: [
        { es: 'Las marcas, notas y subrayados de tus archivos del PC pasan también a tus otros dispositivos que tengan el mismo archivo.',
          en: 'The bookmarks, notes and highlights of your files on this PC also reach your other devices that have the same file.' },
        { es: 'Si usas más de un servidor, lo que queda pendiente de enviar sin conexión ya no se mezcla entre cuentas.',
          en: 'If you use more than one server, what is left to send while offline no longer mixes between accounts.' },
      ],
    },
    {
      version: '0.5.0',
      date: '2026-11-12',
      notes: [
        { es: 'Favoritos: marca con la estrella series, archivos y series de los catálogos, y tenlos juntos en «Favoritos»; con tu servidor, en todos tus dispositivos.',
          en: 'Favourites: star series, files and catalog series and find them together in «Favoritos»; with your server, on all your devices.' },
        { es: '«Mantenerme al día» en una serie de MangaDex o Suwayomi: tu servidor descarga cada capítulo nuevo según sale, y lo que el catálogo retire se queda en tu nube.',
          en: '«Keep me up to date» on a MangaDex or Suwayomi series: your server downloads each new chapter as it comes out, and what the catalog takes down stays in your cloud.' },
        { es: 'Con tu servidor conectado, lo que descargas de un catálogo se queda en el PC y además se guarda en tu nube; lo que bajó el servidor sale marcado.',
          en: 'With your server connected, what you download from a catalog stays on the device and is also saved to your cloud; what the server fetched shows as downloaded.' },
        { es: 'Sigue donde ibas en otro dispositivo: «Ibas por la página 45 en el móvil · Ir allí»; gana siempre lo último que leíste, aunque un dispositivo estuviera sin conexión.',
          en: 'Pick up where you were on another device: «You were on page 45 on the phone · Go there»; what you read last always wins, even if a device was offline.' },
        { es: 'Tus bibliotecas Suwayomi y catálogos son los mismos en todos tus dispositivos, y el progreso de archivos sueltos y capítulos leídos en línea también viaja.',
          en: 'Your Suwayomi libraries and catalogs are the same on all your devices, and the progress of loose files and chapters read online travels too.' },
      ],
    },
    {
      version: '0.4.0',
      date: '2026-11-12',
      notes: [
        { es: 'Lector local por defecto: tus carpetas y archivos, formatos nuevos (DjVu, MOBI/AZW3, FB2, CBT, AVIF, JPEG XL), catálogos y bibliotecas (servidor propio, OPDS, Komga, Kavita, WebDAV, Suwayomi).',
          en: 'A local reader by default: your folders and files, new formats (DjVu, MOBI/AZW3, FB2, CBT, AVIF, JPEG XL), catalogs and libraries (own server, OPDS, Komga, Kavita, WebDAV, Suwayomi).' },
        { es: 'Descargas para leer sin conexión mucho más rápidas: el cómic o el PDF baja entero y varias a la vez; se pueden cancelar.',
          en: 'Much faster downloads for reading offline: the comic or PDF comes whole and several at once; they can be cancelled.' },
        { es: 'Carpeta de descargas a elegir en Ajustes, con los nombres de siempre (EL archivador/Comics/Korra/…); al cambiarla se mueve todo.',
          en: 'A downloads folder of your choice in Settings, with the usual names (EL archivador/Comics/Korra/…); changing it moves everything.' },
        { es: 'Lector: las barras solo salen o se esconden al hacer clic en el centro; en los libros, los márgenes también pasan página. F5 actualiza.',
          en: 'Reader: the bars only show or hide with a click in the middle; in books, the margins turn the page too. F5 refreshes.' },
        { es: 'Catálogos: idiomas en un desplegable; en Extensiones eliges qué idiomas de cada extensión se ven.',
          en: 'Catalogs: languages in a drop-down; in Extensions you choose which languages of each extension show.' },
        { es: 'Subidas al servidor: varias a la vez, solo lo que falta, en la carpeta de su serie, y se pueden cancelar.',
          en: 'Uploads to the server: several at once, only what is missing, in the folder of its series, and they can be cancelled.' },
        { es: 'Al conectar un servidor, una dirección mal escrita ya no se guarda.', en: 'Connecting a server, a mistyped address is no longer kept.' },
      ],
    },
  ],
}

/** The entries of a platform, from the version it runs (that one first) back. */
export function releasesUpTo(platform: ChangelogPlatform, version: string): Release[] {
  const all = CHANGELOG[platform] || []
  const at = all.findIndex((r) => r.version === version)
  return at < 0 ? all : all.slice(at)
}
