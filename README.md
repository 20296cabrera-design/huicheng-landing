# HUICHENG V6.3 — Proyecto organizado para Visual Studio Code

**Abre el proyecto completo, no solo el archivo HTML ni el contenido dentro del ZIP.**

## Inicio recomendado (Windows, VS Code)

1. Descarga y **extrae** el ZIP (clic derecho > Extraer todo).
2. Abre Visual Studio Code > **Archivo > Abrir carpeta** > `HUICHENG_V6_3_LISTO_PARA_ABRIR`.
3. Confirma que `index.html` esté al mismo nivel que `assets`, `css`, `js` y `pages`.
4. Si tienes la extensión **Live Server**, haz clic derecho en `index.html` > **Open with Live Server**.
5. Alternativa: si tienes Python, haz doble clic en `ABRIR_HUICHENG.bat` para iniciar un servidor local en el puerto 8000 (la ventana negra debe permanecer abierta mientras usas la página).

**No muevas `index.html` a otra carpeta ni abras el HTML directamente dentro del ZIP:** el sitio usa archivos externos al HTML y necesita las rutas relativas.

## Estructura limpia

- `index.html`: página inicial.
- `pages/`: páginas secundarias.
- `css/`: estilos legibles.
- `js/`: funciones y efectos.
- `assets/`: imágenes locales, logos y recursos.
- `.vscode/`: configuración para VS Code / Live Server.

Las carpetas `documentacion/` y `respaldos/` no se incluyen, tal como solicitaste. No forman parte del sitio activo.

## Importante sobre las fotografías

Las imágenes de logos, marcas, portada y otras secciones están dentro de `assets/` y funcionan sin conexión a Internet cuando la estructura está completa. **Ocho fotos de “Productos destacados”** se enlazan a `huicheng-global.com` y dependen de ese servidor y de la conexión a Internet. Si el servidor las bloquea o las elimina, aparecerá el aviso “Imagen no disponible”. Esas fotografías no se reemplazaron por fotos inventadas.

Este paquete incorpora un acceso local más sencillo, valida las rutas y adelanta la carga de los logos y la imagen principal; no rediseña otras secciones.
