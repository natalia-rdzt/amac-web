
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

function PanelEmpresa() {
  const { perfil } = useAuth();

  const [vacantes, setVacantes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function obtenerVacantes() {
      if (!perfil?.id) return;

      setCargando(true);
      setError("");

      const { data, error: errorVacantes } = await supabase
        .from("vacantes")
        .select("*")
        .eq("empresa_id", perfil.id)
        .order("creada_en", { ascending: false });

      if (errorVacantes) {
        console.error("Error al obtener vacantes:", errorVacantes);
        setError("No fue posible cargar tus vacantes.");
        setCargando(false);
        return;
      }

      const vacantesConSolicitudes = await Promise.all(
        (data || []).map(async (vacante) => {
          const { count, error: errorSolicitudes } = await supabase
            .from("solicitudes")
            .select("id", { count: "exact", head: true })
            .eq("vacante_id", vacante.id);

          if (errorSolicitudes) {
            console.error(
              "Error al contar solicitudes:",
              errorSolicitudes
            );
          }

          return {
            ...vacante,
            numeroSolicitudes: count ?? 0,
          };
        })
      );

      setVacantes(vacantesConSolicitudes);
      setCargando(false);
    }

    obtenerVacantes();
  }, [perfil?.id]);

  function mostrarFecha(fecha) {
    if (!fecha) return "Fecha no disponible";

    return new Date(fecha).toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  function mostrarEstado(estado) {
    const estados = {
      activa: "Activa",
      deshabilitada: "Deshabilitada",
      cerrada: "Cerrada",
    };

    return estados[estado] || estado;
  }

  function claseEstado(estado) {
    if (estado === "activa") {
      return "etiqueta-estatus--activa";
    }

    return "etiqueta-estatus--deshabilitada";
  }

  return (
    <main id="principal">
      <div className="contenedor">

        <div className="encabezado-pagina">
          <div>
            <p className="etiqueta-seccion">AMAC | Empresas</p>

            <h1>Panel de Vacantes</h1>

            <p className="texto-suave">
              Administra tus oportunidades laborales y revisa las
              solicitudes recibidas.
            </p>
          </div>

          <Link
            to="/publicar-vacante"
            className="boton boton--primario"
          >
            + Nueva vacante
          </Link>
        </div>

        {cargando && (
          <p className="texto-suave">
            Cargando tus vacantes...
          </p>
        )}

        {error && (
          <p role="alert">{error}</p>
        )}

        {!cargando && !error && vacantes.length === 0 && (
          <section className="tarjeta">
            <h2>Aún no tienes vacantes publicadas</h2>

            <p className="texto-suave">
              Cuando publiques una oportunidad laboral, aparecerá aquí
              para que puedas administrarla.
            </p>

            <Link
              to="/publicar-vacante"
              className="boton boton--primario"
            >
              Publicar mi primera vacante
            </Link>
          </section>
        )}

        {!cargando && !error && vacantes.length > 0 && (
          <section className="lista-registros">

            {vacantes.map((vacante) => (
              <article
                className="fila-vacante"
                key={vacante.id}
              >

                <div className="fila-vacante__info">

                  <span
                    className={`etiqueta-estatus ${claseEstado(
                      vacante.estado
                    )}`}
                  >
                    {mostrarEstado(vacante.estado)}
                  </span>

                  <h2>{vacante.titulo}</h2>

                  <p className="texto-suave">
                    Publicada el {mostrarFecha(vacante.creada_en)}
                  </p>

                </div>

                <div className="fila-vacante__numero">
                  <strong>{vacante.numeroSolicitudes}</strong>

                  <span>
                    {vacante.numeroSolicitudes === 1
                      ? "solicitud"
                      : "solicitudes"}
                  </span>
                </div>

                <div className="fila-vacante__acciones">

                  <Link
                    to={`/vacante/${vacante.id}`}
                    className="boton boton--secundario"
                  >
                    Ver vacante
                  </Link>

                  <Link
                    to={`/vacante/${vacante.id}/solicitudes`}
                    className="boton boton--marino"
                  >
                    Ver solicitudes
                  </Link>

                </div>

              </article>
            ))}

          </section>
        )}

      </div>
    </main>
  );
}

export default PanelEmpresa;
