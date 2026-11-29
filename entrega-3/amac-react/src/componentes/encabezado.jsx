
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Encabezado() {
  const { usuario, perfil } = useAuth();

  return (
    <header className="encabezado">
      <div className="contenedor encabezado__interior">
        <Link to="/" className="logo">
          <img src="/img/logo.svg" alt="Logo de AMAC" />
        </Link>

        <nav>
          {!usuario && (
            <>
              <Link to="/">Trabajos</Link>
              <Link to="/login">Iniciar sesión</Link>
            </>
          )}

          {usuario && perfil?.rol === "candidato" && (
            <>
              <Link to="/">Trabajos</Link>
              <Link to="/mis-solicitudes">Mis solicitudes</Link>
              <Link to="/mi-perfil">Mi perfil</Link>
            </>
          )}

          {usuario && perfil?.rol === "empresa" && (
            <>
              <Link to="/panel-empresa">Panel de Vacantes</Link>
              <Link to="/mi-perfil-empresa">Editar perfil</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Encabezado;
