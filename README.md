# Gym Tracker — puesta en marcha

## 1. Supabase (gratis)
1. Crear proyecto en supabase.com.
2. Authentication > Providers > Email: **desactivar "Confirm email"** (obligatorio, no se usan correos reales).
3. SQL Editor: pegar y ejecutar `schema.sql`.
4. Project Settings > API: copiar **Project URL** y la clave **anon public**.
5. En `index.html`, reemplazar `CFG.url` y `CFG.key` con esos valores.
   La clave anon es pública por diseño; la seguridad la dan las políticas RLS del paso 3. Nunca usar la clave `service_role`.

## 2. GitHub Pages
1. Crear repositorio y subir los 7 archivos (`index.html`, `progreso.js`, `sw.js`, `manifest.json`, `icon.svg`, `schema.sql`, `README.md`).
2. Settings > Pages > Source: rama `main`, carpeta `/ (root)`.
3. La app queda en `https://USUARIO.github.io/REPO/`.

## 3. Instalación
- iPhone: abrir en Safari > Compartir > Agregar a pantalla de inicio.
- Android: Chrome > menú > Instalar aplicación.

## 4. Cuentas
- "Crear cuenta": usuario + contraseña de **6 caracteres o más** (mínimo de Supabase Auth). El usuario debe ser único.
- "Ingresar" desde cualquier dispositivo con los mismos datos (usuario y contraseña).
- Cada cuenta ve solo sus datos (RLS por `auth.uid()`). Sin recuperación de contraseña: no hay correo asociado.

## 5. Sincronización
- Rutinas, entrenamiento en curso e historial se guardan en Supabase y se actualizan en los otros dispositivos en tiempo real (y al volver a abrir la app).
- Sin internet: los cambios quedan en el dispositivo y se envían al reconectar. Si hay conflicto en rutina o entrenamiento en curso, gana la modificación más reciente. Los entrenamientos finalizados nunca se pisan (ID único por sesión).
- Respaldo: Historial > Exportar datos (JSON).
