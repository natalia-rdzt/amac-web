# AMAC

## 1. Integrantes y contribuciones

- **Natalia Rodríguez:** creación del repositorio de GitHub, estructura visual base, estilos generales, encabezado y pie de página; desarrollo del flujo de postulación de candidatos y definición de permisos y funcionalidades según el tipo de usuario.
- **Georgina Cavazos:** desarrollo del registro de usuarios y del flujo de empresas, incluyendo la publicación de vacantes y la revisión de solicitudes.
- **Mariana Argüelles:** desarrollo visual de páginas y mensajes de confirmación, elaboración del video explicativo y capturas de pantalla para las versiones móvil y web.

## 2. Tecnologías e instalación local

**Tecnologías utilizadas:** React, Vite, JavaScript, HTML, CSS, Supabase y Vercel.

Para ejecutar el proyecto localmente:

1. Entrar a la carpeta `amac-react`.
2. Instalar las dependencias:

   ```bash
   npm install
   ```

3. Crear el archivo `.env.local` en la raíz del proyecto y agregar las variables de Supabase:

   ```env
   VITE_SUPABASE_URL=tu_url_de_supabase
   VITE_SUPABASE_ANON_KEY=tu_clave_publica_de_supabase
   ```

4. Iniciar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

## 3. Base de datos y políticas RLS

### Diagrama de la base de datos

La base de datos utiliza PostgreSQL mediante Supabase. El modelo contempla las tablas principales de perfiles, vacantes y solicitudes, relacionadas mediante llaves foráneas.

**Diagrama de Supabase Schema Visualizer:**

<img width="1137" height="840" alt="image" src="https://github.com/user-attachments/assets/ccdb0fa9-37b0-49ba-a9d2-c47bde6ee707" />


### Políticas de seguridad RLS

Se utiliza Row Level Security (RLS) para controlar el acceso a los registros según el usuario autenticado y su rol.

| Tabla | Política | Descripción |
|---|---|---|
| `perfiles` | Cada quien ve su perfil | Permite consultar el perfil propio. |
| `perfiles` | Todos ven los perfiles de empresas | Permite consultar los perfiles cuyo rol es empresa. |
| `perfiles` | La empresa ve a quien aplicó a sus vacantes | Permite a las empresas consultar los perfiles de los candidatos que solicitaron sus vacantes. |
| `perfiles` | Cada quien edita su perfil | Permite modificar únicamente el perfil propio. |
| `vacantes` | Ver vacantes activas o las propias | Permite consultar vacantes activas y las publicadas por la empresa autenticada. |
| `vacantes` | El candidato sigue viendo las vacantes a las que aplicó | Permite consultar las vacantes a las que el candidato ya se postuló, aunque estén pausadas. |
| `vacantes` | Solo empresas publican, a su nombre | Restringe la publicación de vacantes a usuarios con rol de empresa y evita publicar a nombre de otra cuenta. |
| `vacantes` | La empresa edita sus vacantes | Permite modificar únicamente las vacantes pertenecientes a la empresa autenticada. |
| `solicitudes` | Candidato ve las suyas; empresa ve las de sus vacantes | Restringe la consulta de solicitudes al candidato correspondiente y a la empresa propietaria de la vacante. |
| `solicitudes` | Solo candidatos aprobados se postulan | Permite insertar solicitudes únicamente a candidatos aprobados. |
| `solicitudes` | Candidato cancela si no está resuelta | Permite cancelar solicitudes enviadas o en revisión. |
| `solicitudes` | Empresa cambia el estatus | Permite a la empresa cambiar el estatus de las solicitudes de sus vacantes a En revisión, Aceptada o Rechazada. |

Además, se restringen los permisos de actualización para evitar que los usuarios modifiquen campos protegidos, como el rol o la aprobación de un candidato.

## 4. Requerimientos funcionales implementados

Los estados se identifican de la siguiente manera:

- ✅ Completo
- ⚠️ Parcial
- ❌ Pendiente

| Requerimientos | Funcionalidad | Estado |
|---|---|---|
| RF-001 | Listado de vacantes activas desde la base de datos |  ✅ Total |
| RF-002, RF-007 | Búsqueda y filtros de vacantes |   ✅ Total |
| RF-003, RF-051 | Detalle de vacante y opción de llamada telefónica |   ✅ Total |
| RF-011, RF-012, RF-013 | Registro de candidatos |   ✅ Total |
| RF-008, RF-009 | Inicio y cierre de sesión |   ✅ Total |
| RF-004, RF-054 | Postulación y aprobación de candidatos | ⚠️ Parcial |
| RF-005, RF-006 | Consulta y cancelación de solicitudes | ⚠️ Parcial |
| RF-015 | Registro de empresas |   ✅ Total |
| RF-019 | Publicación de vacantes |  ✅ Total |
| RF-020, RF-021 | Administración de vacantes de la empresa |  ✅ Total |
| RF-022, RF-024 | Consulta y actualización de solicitudes recibidas |  ✅ Total |
| RF-010 | Protección de rutas y datos mediante roles y RLS |  ✅ Total |<img width="1528" height="752" alt="supabase-schema-bobvqzbophlovshkffqe" src="https://github.com/user-attachments/assets/f8934880-54f7-44cc-969c-102bde089738" />


## 5. Esquema SQL
https://drive.google.com/drive/folders/17ofmR5NpiQ4T-hKUrCgn71V6IkyijTZT?usp=drive_link



## Link Vercel
https://amac-web-rho.vercel.app/
