# 🌦️ Aplicación del Clima – React + CSS (Turquesa Edition)

Una aplicación web interactiva que permite consultar el **clima actual y pronóstico de 5 días** para cualquier ciudad del mundo, usando la **API gratuita de Open-Meteo** (sin necesidad de API key).

Diseñada con **React + Vite** y **CSS puro**, con una interfaz moderna en tonos **turquesa**.

---

## 🚀 Características principales

✅ Búsqueda de ciudades (API de Geocoding de Open-Meteo)  
✅ Clima actual (temperatura, sensación, humedad, viento, descripción)  
✅ Pronóstico extendido de 5 días  
✅ Manejo de carga y errores con mensajes amigables  
✅ Diseño adaptable (responsive)  
✅ Paleta turquesa con buen contraste y accesibilidad  
✅ No necesita clave API  
✅ Incluye fallback de íconos meteorológicos (nunca más “?”)

---

## 🧠 Tecnologías usadas

- **React 18** (con Vite)
- **CSS puro** (sin frameworks)
- **API pública:** [Open-Meteo](https://open-meteo.com/)
- **HTML semántico y accesibilidad básica (roles ARIA)**

---

## 🧩 Estructura del proyecto
//
clima/
├─ src/
│ ├─ App.jsx # Lógica principal y render de la app
│ ├─ App.css # Estilos turquesa y layout responsive
│ ├─ main.jsx # Punto de entrada React/Vite
│ └─ index.css # Estilos globales mínimos
├─ index.html
└─ package.json
//

---

💡 Cómo usar la app

Escribe el nombre de una ciudad (ej. Santiago, Madrid, Cancún).

Pulsa Enter o el botón Buscar.

Selecciona la ciudad correcta de la lista.

Se mostrará:

El clima actual (emoji + datos principales).

El pronóstico de 5 días (temperaturas e iconos).

Si aparece un “?”, significa que el código de clima no está en la lista (muy poco común).

---

🧭 API usada (Open-Meteo)

Endpoints principales:

https://geocoding-api.open-meteo.com/v1/search

https://api.open-meteo.com/v1/forecast

Ambos permiten acceso libre sin autenticación y devuelven resultados JSON.