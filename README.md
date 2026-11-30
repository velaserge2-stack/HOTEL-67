# 🏨 Hotel 67: Caos y Corazón

![Portada Hotel 67](assets/banner.jpg)

Juego incremental/clicker de gestión hotelera con estética **PlayStation 1/2 low-poly** y estilo interactivo arcade de la era Flash, listo para ejecutarse en cualquier navegador moderno o desplegarse directamente en **GitHub Pages**.

## ✨ Características Principales

* **Escenario 3D Low-Poly Interactivo:** Vestíbulo ilustrado con huéspedes animados, estrellas VIP clickeables, partículas poligonales y efecto opcional de líneas CRT.
* **Regla del 67 y Combos:** Encadena 67 clics en la campana de recepción (o con la barra espaciadora) para activar el modo **Frenesí x67** y multiplica tus ganancias con golpes críticos basados en tu estadística de Suerte.
* **Economía de 10 Niveles y Compras Masivas (`x1`, `x10`, `x67`, `MAX`):** Desde la *Suite Fantasma Estándar* hasta la *Franquicia Multiversal 67*.
* **4 Minijuegos Interactivos:** Tragamonedas Cósmica 67, Cacería de Mapaches, Calibrador de Tuberías Cuánticas y Ruleta de Don Sesenta y Siete.
* **Árbol de Habilidades, VIPs y Logros:** 9 talentos cósmicos, 5 huéspedes VIP con historia y 7 logros permanentes (+8% producción global cada uno).
* **Sistema de Prestigio y Persistencia:** Vende el hotel a alienígenas por **Tokens de Gerencia** (+67% multiplicador permanente c/u), con autoguardado en `localStorage`, ganancias offline y exportación/importación de partida.
* **Audio Procedural Retro:** Efectos de sonido generados en vivo con Web Audio API (sin archivos MP3 externos).

## 📂 Estructura del Repositorio

```text
hotel-67/
├── index.html                    # Punto de entrada principal
├── css/
│   └── styles.css                # Interfaz responsiva neón + filtro CRT
├── js/
│   ├── audio.js                  # Sintetizador retro Web Audio API
│   ├── state.js                  # Motor económico, fórmulas, logros y guardado
│   ├── minigames.js              # Tragamonedas, Mapaches, Tuberías y Ruleta
│   ├── stage.js                  # Escenario Canvas, huéspedes y partículas
│   └── main.js                   # Controlador UI, eventos narrativos y game loop
├── assets/
│   ├── banner.jpg                # Arte de portada estilo PS1/PS2
│   ├── lobby_bg.jpg              # Fondo 3D low-poly del vestíbulo
│   └── bell_icon.jpg             # Ícono 3D low-poly de la campana dorada
├── .github/workflows/pages.yml   # Despliegue automático en GitHub Pages
├── .gitignore
├── LICENSE
└── README.md
```

## 🚀 Cómo subirlo a GitHub y publicarlo en GitHub Pages

1. Descomprime el archivo `hotel-67-github-repo.zip` y abre una terminal dentro de la carpeta.
2. Inicializa el repositorio y haz tu primer commit:

```bash
git init
git add .
git commit -m "feat: lanzamiento inicial de Hotel 67: Caos y Corazón"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/hotel-67.git
git push -u origin main
```

3. En tu repositorio de GitHub, ve a **Settings → Pages → Build and deployment → Source** y selecciona **GitHub Actions**. El flujo `.github/workflows/pages.yml` publicará el juego automáticamente.

## 🎮 Ejecución Local

Solo abre `index.html` en tu navegador, o inicia un servidor local rápido:

```bash
python3 -m http.server 8000
```

Luego visita `http://localhost:8000`.
