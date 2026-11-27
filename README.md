# ACTISIS Web — Plataforma de Gestión de Actividades del Programa

Plataforma web para el seguimiento, registro, visualización y evaluación de actividades académicas y administrativas del **Programa de Ingeniería de Sistemas** de la **Universidad Francisco de Paula Santander (UFPS)**, diseñada para respaldar los procesos de autoevaluación y acreditación de alta calidad institucional conforme al Acuerdo 02-2020 del CNA.

---

## 🏛️ Información del Proyecto

* **Institución:** Universidad Francisco de Paula Santander (UFPS) — Cúcuta, Colombia.
* **Cliente / Directora del Programa:** Ing. Judith del Pilar Rodríguez Tenjo.
* **Desarrollador (2026-2):** Jeisson Javier Chacón Parada — Código `1151594`.
* **URL de Despliegue (Producción — Vercel):** https://actisis-web.vercel.app
* **Repositorio GitHub:** https://github.com/JeissonChacon23/actisis-web.git
* **Stack Tecnológico:**
  * **Frontend:** React 18 + Vite 5 (Tema claro institucional con acentos en rojo UFPS `#C8102E`).
  * **Backend Serverless:** Google Firebase (Firebase Authentication, Cloud Firestore, Firebase Hosting).
  * **Evidencias:** Enlaces validados a carpetas y documentos en Google Drive (`AD-CCA-07_03`).
  * **Reportes:** Exportación a PDF mediante `jsPDF` y `jsPDF-AutoTable`.
  * **Pruebas:** Suite automatizada nativa en Node.js (`node --test`).

---

## ✨ Funcionalidades Principales (v2.0)

* **Dashboard Interactivo:** Tarjetas superiores compactas y navegables hacia cada módulo (*Total Actividades*, *Docentes*, *Convenios*, *Conferencistas*), panel de *Próximos Eventos* con acceso rápido al calendario y gráfica de *Distribución de Actividades por Tipo*.
* **Gestión de Actividades (`RF003`):**
  * Selector de **horario militar (`HH:MM`, 00–23 / 00–59)** con entrada manual exacta, scroll con rueda del mouse / teclado y panel desplegable.
  * Categorías: *Académica*, *Autoevaluación*, *Investigación*, *Extensión*, *Capacitación* y ***Otros***.
  * Cálculo automático de semestre según la fecha y validación estricta **N18** (fecha vs. semestre).
  * Validación visual por campo con mensajes específicos y despliegue condicional de campos opcionales (*Conferencista* y *Convenio*).
  * Regla **AC08**: si un docente edita una actividad aprobada, retorna automáticamente a estado *Pendiente*.
* **Calendario Operativo (`RF009`):** Vistas *Mensual*, *Semanal* y *Diaria*, con creación directa desde cualquier día, edición y eliminación desde el modal de detalle y cálculo exacto de fecha local.
* **Conferencistas, Docentes y Registro Internacional (`RF001`, `RF005`):**
  * Selector de **Tipo de Documento** (`CC`, `CE`, `PA` Pasaporte, `TI`) con validación alfanumérica para pasaportes y cédulas de extranjería.
  * Selector internacional de **indicativo telefónico con bandera** y buscador rápido (+50 países).
  * Invitación de docentes por enlace único temporal de 24 horas (`/registro/:token`).
* **Convenios Institucionales (`RF004`):** Registro y control con enlace de respaldo en Google Drive.
* **Reportes PDF y Bitácora de Auditoría CNA (`RNF006`):** Generación de reportes filtrados en PDF y bitácora inmutable con fecha/hora ISO real, acción, entidad, usuario y rol.
* **Portal Público (`RF008`) y Centro de Ayuda / FAQs (`USW27–29`).**

---

## 💻 Requisitos Previos para Ejecutar en Otro Ordenador

1. **Node.js** versión `18` o superior (recomendado `Node.js 20+` o `24+`). Verificar con:
   ```bash
   node -v
   npm -v
   ```
2. **Git** (opcional, para clonar el repositorio).
3. Un **navegador web moderno** (Google Chrome, Edge, Firefox o Safari) con conexión a internet para comunicarse con Firebase.

---

## 🚀 Instalación y Ejecución Local (Paso a Paso)

### 1. Obtener el proyecto
Clona el repositorio o descomprime la carpeta `actisis-web` en tu ordenador:
```bash
git clone https://github.com/JeissonChacon23/actisis-web.git
cd actisis-web
```

### 2. Instalar dependencias del frontend
```bash
cd frontend
npm install
```

### 3. Iniciar el servidor de desarrollo
```bash
npm run dev
```
En la consola verás la dirección local (por defecto):
```text
http://localhost:5173
```
Abre esa URL en tu navegador para utilizar ACTISIS.

---

## 🧪 Ejecutar Pruebas Automatizadas y Compilación

Desde la carpeta `actisis-web/frontend`:

* **Ejecutar la suite de pruebas (`CP-01` a `CP-18`):**
  ```bash
  node --test tests/actisis.test.mjs
  ```
* **Generar compilación de producción (`dist/`):**
  ```bash
  npm run build
  ```
* **Previsualizar la compilación de producción localmente:**
  ```bash
  npm run preview
  ```

---

## ☁️ Despliegue en Firebase Hosting (Opcional)

El proyecto está configurado para el proyecto Firebase `actisis-ufps` (ver `.firebaserc` y `firebase.json`).

```bash
# 1. Instalar Firebase CLI (solo la primera vez)
npm install -g firebase-tools

# 2. Iniciar sesión en Google/Firebase
firebase login

# 3. Compilar el frontend
cd frontend && npm run build && cd ..

# 4. Desplegar Hosting y reglas de Firestore
firebase deploy
```

> **Nota sobre configuración de Firebase:** Las credenciales cliente del SDK de Firebase se encuentran en `frontend/src/config/firebase.js`. Si deseas conectar tu propia instancia de Firebase, reemplaza el objeto `firebaseConfig` en ese archivo y habilita **Authentication (Email/Password)** y **Cloud Firestore** en Firebase Console.

---

## 📁 Estructura del Repositorio

```text
actisis-web/
├── frontend/                              # Aplicación cliente React + Vite
│   ├── src/
│   │   ├── components/                    # Módulos UI (Dashboard, Actividades, Calendario,
│   │   │                                  # Conferencistas, Docentes, Convenios, Auditoría,
│   │   │                                  # PhoneCountryInput, ActivityFormModal, etc.)
│   │   ├── services/                      # Servicios Firestore, Auth, Auditoría y PDF
│   │   ├── helpers/                       # Constantes, formateadores, validadores e íconos
│   │   ├── config/firebase.js             # Configuración del SDK de Firebase
│   │   └── index.css                      # Tema institucional UFPS
│   ├── tests/actisis.test.mjs             # Suite automatizada de 18 casos de prueba
│   └── package.json
├── Documentacion_ACTISIS_2026-2/          # Entregables de cambios, pruebas y manual de usuario
│   ├── Control_de_Cambios/                # AD-CCA-07 (.xlsx, .docx) e Informe de Cambios
│   ├── Pruebas/                           # Documento Técnico de Pruebas (.docx)
│   ├── Evidencias_Pruebas/                # Log real de ejecución de pruebas
│   └── Manuales/                          # Manual de Usuario v2.0 (.docx)
├── firestore.rules                        # Reglas de seguridad de Cloud Firestore
├── firestore.indexes.json                 # Índices de base de datos
├── firebase.json                          # Configuración de Firebase Hosting
└── .firebaserc                            # Identificador del proyecto Firebase
```
