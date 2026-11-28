# Football Tournament Manager

Aplicación web y Android para administrar torneos de fútbol.

- Backend: Java 21, Spring Boot 4.1.2, MongoDB Atlas.
- Frontend web: React 19, Vite, CSS.
- Android: Capacitor 8.

## Ejecución local

Backend:

```bash
./run-backend.sh
```

Frontend:

```bash
./run-frontend.sh
```

- Web: http://localhost:5173
- API: http://localhost:8081/api
- Salud: http://localhost:8081/api/health

## Variables de entorno

Backend (`.env`):

```env
MONGODB_URI='mongodb+srv://USUARIO:CONTRASENA@cluster.mongodb.net/football_tournament_db?retryWrites=true&w=majority'
MONGODB_DATABASE=football_tournament_db
CORS_ALLOWED_ORIGINS='http://localhost:5173,https://localhost,http://localhost,capacitor://localhost,https://*.vercel.app'
APP_AUTH_USERNAME='USUARIO_ADMIN'
APP_AUTH_PASSWORD='CONTRASENA_ADMIN'
```

Frontend web/Android (`frontend/.env.development`, `frontend/.env.production` o variable de compilación):

```env
VITE_API_URL=http://localhost:8081/api
```

No subir los archivos `.env` reales al repositorio.

## Acceso al panel

El panel requiere autenticación Basic. Las credenciales se configuran con las variables de entorno `APP_AUTH_USERNAME` y `APP_AUTH_PASSWORD`; no se guardan en el repositorio.

La sesión se conserva en `sessionStorage`, por lo que se cierra al cerrar la pestaña o la aplicación.

## Despliegue en Render

El repositorio incluye `Dockerfile` y `render.yaml`.

Configuración del servicio:

- Repositorio: `ElJovenxD/football-tournament-manager`
- Rama: `main`
- Runtime: Docker
- Dockerfile: `Dockerfile`
- Health Check Path: `/api/health`
- Región sugerida: Ohio

Variables:

```env
MONGODB_URI=CADENA_DE_ATLAS
MONGODB_DATABASE=football_tournament_db
CORS_ALLOWED_ORIGINS=https://*.vercel.app,https://localhost,http://localhost,capacitor://localhost
JAVA_TOOL_OPTIONS=-XX:MaxRAMPercentage=75.0
```

En MongoDB Atlas, Network Access debe permitir las IPs de Render. En el plan gratuito se suele usar `0.0.0.0/0`.

## Despliegue en Vercel

- Root Directory: `frontend`
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

Variable:

```env
VITE_API_URL=https://TU-BACKEND.onrender.com/api
```

Después de cambiar la variable, vuelve a desplegar porque Vite la incorpora en tiempo de compilación.

## Android

Después de tener la URL pública del backend:

```bash
cd frontend
VITE_API_URL=https://TU-BACKEND.onrender.com/api npm run android:debug
```

APK:

```text
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

Para instalar en un dispositivo conectado:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

El tráfico HTTP sin cifrar solo está permitido en compilaciones debug. Producción debe usar HTTPS.

## URLs desplegadas

- Frontend: https://football-tournament-manager-alpha.vercel.app
- Backend: https://football-tournament-manager-api.onrender.com
- Salud del backend: https://football-tournament-manager-api.onrender.com/api/health
