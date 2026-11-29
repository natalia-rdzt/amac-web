
import { Routes, Route } from "react-router-dom";

import Encabezado from "./componentes/encabezado";
import PiePagina from "./componentes/piePagina";

// Páginas generales
import Inicio from "./pages/inicio";
import Login from "./pages/login";
import NoEncontrada from "./pages/noEncontrada";

// Recuperación de contraseña
import RecuperarContrasena from "./pages/recuperarContrasena";
import RestablecerContrasena from "./pages/restablecerContrasena";

// Vacantes y solicitudes
import DetalleVacante from "./pages/detalleVacante";
import PreferenciaContacto from "./pages/preferenciaContacto";
import MisSolicitudes from "./pages/misSolicitudes";
import MisFavoritos from "./pages/misFavoritos";

// Registro de candidatos
import RegistroCandidato from "./pages/registrarCandidato";
import RegistroCandidatoExperencia from "./pages/registroCandidatoExperiencia";
import RegistroCandidatoContrasena from "./pages/registroCandidatoContrasena";
import MiPerfil from "./pages/miPerfil";

// Registro y panel empresarial
import RegistroEmpresa from "./pages/registroEmpresa";
import MiPerfilEmpresa from "./pages/miPerfilEmpresa";
import RegistroEmpresaContacto from "./pages/registroEmpresaContacto";
import RegistroEmpresaContrasena from "./pages/registroEmpresaContrasena";
import PanelEmpresa from "./pages/panelEmpresa";
import PublicarVacante from "./pages/publicarVacante";
import SolicitudesVacante from "./pages/solicitudesVacante";

function App() {
  return (
    <>
      <Encabezado />

      <Routes>
        {/* Inicio y acceso */}
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />

        {/* Recuperación de contraseña */}
        <Route
          path="/recuperar-contrasena"
          element={<RecuperarContrasena />}
        />

        <Route
          path="/restablecer-contrasena"
          element={<RestablecerContrasena />}
        />

        {/* Vacantes y solicitudes */}
        <Route path="/vacante/:id" element={<DetalleVacante />} />

        <Route
          path="/vacante/:id/solicitudes"
          element={<SolicitudesVacante />}
        />

        <Route
          path="/preferencia-contacto/:id"
          element={<PreferenciaContacto />}
        />

        <Route
          path="/mis-solicitudes"
          element={<MisSolicitudes />}
        />

        <Route
          path="/mis-favoritos"
          element={<MisFavoritos />}
        />

        {/* Perfil del candidato */}
        <Route path="/mi-perfil" element={<MiPerfil />} />

        {/* Registro de candidato */}
        <Route
          path="/registro-candidato"
          element={<RegistroCandidato />}
        />

        <Route
          path="/registro-candidato-experiencia"
          element={<RegistroCandidatoExperencia />}
        />

        <Route
          path="/registro-candidato-contrasena"
          element={<RegistroCandidatoContrasena />}
        />

        {/* Registro de empresa: tres etapas */}
        <Route
          path="/registro-empresa"
          element={<RegistroEmpresa />}
        />

        <Route
          path="/registro-empresa-contacto"
          element={<RegistroEmpresaContacto />}
        />

        <Route
          path="/registro-empresa-contrasena"
          element={<RegistroEmpresaContrasena />}
        />

        {/* Panel empresarial */}
        <Route
          path="/panel-empresa"
          element={<PanelEmpresa />}
        />

        <Route
          path="/mi-perfil-empresa"
          element={<MiPerfilEmpresa />}
        />

        <Route
          path="/publicar-vacante"
          element={<PublicarVacante />}
        />

        {/* Página no encontrada */}
        <Route path="*" element={<NoEncontrada />} />
      </Routes>

      <PiePagina />
    </>
  );
}

export default App;
