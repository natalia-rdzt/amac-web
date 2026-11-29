
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

function SolicitudesVacante() {
  const { id } = useParams();
  const { perfil, cargando } = useAuth();

  const [vacante, setVacante] = useState(null);
  const [solicitudes, setSolicitudes] = useState([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [error, setError] = useState("");

  // Modal para cambiar estatus
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null);
  const [nuevoEstatus, setNuevoEstatus] = useState("");
  const [guardandoEstatus, setGuardandoEstatus] = useState(false);
  const [errorEstatus, setErrorEstatus] = useState("");

  // Consultar solicitudes y candidatos
  useEffect(() => {
    if (cargando) return;

    const obtenerSolicitudes = async () => {
      setCargandoDatos(true);
      setError("");

      try {
        if (!perfil || perfil.rol !== "empresa") {
          setError("No tienes permiso para consultar estas solicitudes.");
          return;
        }

        // 1. Comprobar que la vacante pertenece a la empresa.
        const { data: datosVacante, error: errorVacante } = await supabase
          .from("vacantes")
          .select("*")
          .eq("id", id)
          .eq("empresa_id", perfil.id)
          .maybeSingle();

        if (errorVacante) throw errorVacante;

        if (!datosVacante) {
          setError("No se encontró la vacante o no tienes acceso a ella.");
          return;
        }

        setVacante(datosVacante);

        // 2. Obtener solicitudes.
        const { data: datosSolicitudes, error: errorSolicitudes } =
          await supabase
            .from("solicitudes")
            .select("*")
            .eq("vacante_id", id)
            .order("creada_en", { ascending: false });

        if (errorSolicitudes) throw errorSolicitudes;

        if (!datosSolicitudes || datosSolicitudes.length === 0) {
          setSolicitudes([]);
          return;
        }

        // 3. Obtener perfiles de candidatos.
        const candidatosIds = [
          ...new Set(datosSolicitudes.map((s) => s.candidato_id)),
        ];

        const { data: candidatos, error: errorCandidatos } = await supabase
          .from("perfiles")
          .select(
            "id, nombre, apellido_paterno, apellido_materno, edad, colonia, municipio, estado, experiencia, estudios, habilidades, telefono, correo_contacto, curriculum_url"
          )
          .in("id", candidatosIds);

        if (errorCandidatos) throw errorCandidatos;

        // 4. Relacionar solicitudes y candidatos.
        const solicitudesCompletas = datosSolicitudes.map((solicitud) => ({
          ...solicitud,
          candidato:
            candidatos?.find(
              (candidato) => candidato.id === solicitud.candidato_id
            ) || null,
        }));

        setSolicitudes(solicitudesCompletas);
      } catch (error) {
        console.error("Error al obtener las solicitudes:", error);
        setError(
          "Ocurrió un problema al cargar las solicitudes. Revisa la consola para conocer más detalles."
        );
      } finally {
        setCargandoDatos(false);
      }
    };

    obtenerSolicitudes();
  }, [id, perfil, cargando]);

  // Abrir modal de cambio de estatus
  const abrirCambioEstatus = (solicitud) => {
    setSolicitudSeleccionada(solicitud);
    setNuevoEstatus(solicitud.estatus);
    setErrorEstatus("");
  };

  const cerrarCambioEstatus = () => {
    if (guardandoEstatus) return;

    setSolicitudSeleccionada(null);
    setNuevoEstatus("");
    setErrorEstatus("");
  };

  // Actualizar estatus en Supabase
  const guardarEstatus = async () => {
    if (!solicitudSeleccionada || !nuevoEstatus) return;

    if (nuevoEstatus === solicitudSeleccionada.estatus) {
      cerrarCambioEstatus();
      return;
    }

    setGuardandoEstatus(true);
    setErrorEstatus("");

    try {
      const { data, error } = await supabase
        .from("solicitudes")
        .update({
          estatus: nuevoEstatus,
          estatus_actualizado_en: new Date().toISOString(),
        })
        .eq("id", solicitudSeleccionada.id)
        .select()
        .single();

      if (error) throw error;

      setSolicitudes((anteriores) =>
        anteriores.map((solicitud) =>
          solicitud.id === solicitudSeleccionada.id
            ? { ...solicitud, ...data }
            : solicitud
        )
      );

      setSolicitudSeleccionada(null);
      setNuevoEstatus("");
    } catch (error) {
      console.error("Error al cambiar el estatus:", error);
      setErrorEstatus(
        "No fue posible actualizar el estatus. Inténtalo nuevamente."
      );
    } finally {
      setGuardandoEstatus(false);
    }
  };

  // Consultar CV desde el bucket privado curriculums.
  const consultarCV = async (candidato) => {
    if (!candidato?.curriculum_url) {
      alert("Este candidato todavía no tiene un currículum registrado.");
      return;
    }

    try {
      const ruta = candidato.curriculum_url;

      // Si se guardó una URL de Supabase, extraer la ruta del archivo.
      const coincidencia = ruta.match(
        /\/storage\/v1\/object\/(?:public|sign)\/curriculums\/(.+?)(?:\?|$)/
      );

      if (!coincidencia && /^https?:\/\//i.test(ruta)) {
        window.open(ruta, "_blank", "noopener,noreferrer");
        return;
      }

      const rutaArchivo = coincidencia
        ? decodeURIComponent(coincidencia[1])
        : ruta;

      const { data, error } = await supabase.storage
        .from("curriculums")
        .createSignedUrl(rutaArchivo, 300);

      if (error) throw error;

      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Error al consultar el CV:", error);
      alert("No fue posible abrir el currículum de este candidato.");
    }
  };

  if (cargando || cargandoDatos) {
    return (
      <main className="contenedor">
        <p>Cargando solicitudes...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="contenedor">
        <h1>Solicitudes recibidas</h1>
        <p className="texto-suave">{error}</p>

        <Link
          to="/panel-empresa"
          className="boton boton--primario boton--redondo"
          aria-label="Regresar al panel de empresa"
        >
          <svg
            className="icono"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </Link>
      </main>
    );
  }

  return (
    <main className="contenedor contenedor--medio pila">

      {/* Botón circular para regresar al panel */}
      <Link
        className="boton boton--primario boton--redondo"
        to="/panel-empresa"
        aria-label="Regresar al panel de empresa"
      >
        <svg
          className="icono"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 12H5M12 19l-7-7 7-7" />
        </svg>
      </Link>

      {/* Encabezado de la página */}
      <div className="encabezado-pagina">
        <h1>Solicitudes recibidas</h1>

        <p className="texto-suave">
          Vacante: {vacante?.titulo}
        </p>

        <p className="texto-suave">
          {solicitudes.length}{" "}
          {solicitudes.length === 1
            ? "persona se ha postulado"
            : "personas se han postulado"}
        </p>
      </div>

      {/* Tarjetas de candidatos */}
      {solicitudes.length === 0 ? (
        <div className="tarjeta">
          <h2>Aún no hay solicitudes</h2>
          <p className="texto-suave">
            Cuando una persona se postule a esta vacante, su información
            aparecerá aquí.
          </p>
        </div>
      ) : (
        <div className="lista-registros">
          {solicitudes.map((solicitud) => {
            const candidato = solicitud.candidato;

            const nombreCompleto = candidato
              ? [
                  candidato.nombre,
                  candidato.apellido_paterno,
                  candidato.apellido_materno,
                ]
                  .filter(Boolean)
                  .join(" ")
              : "Perfil no disponible";

            const residencia = candidato
              ? [
                  candidato.colonia,
                  candidato.municipio,
                  candidato.estado,
                ]
                  .filter(Boolean)
                  .join(", ")
              : "";

            return (
              <article
                className="tarjeta tarjeta-solicitud"
                key={solicitud.id}
              >
                <div className="tarjeta-solicitud__encabezado">
                  <h2>{nombreCompleto}</h2>
                </div>

                <div className="tarjeta-solicitud__datos">
                  <div>
                    <span>EDAD</span>
                    <p>
                      {candidato?.edad
                        ? `${candidato.edad} años`
                        : "No proporcionada"}
                    </p>
                  </div>

                  <div>
                    <span>LUGAR DE RESIDENCIA</span>
                    <p>{residencia || "No proporcionado"}</p>
                  </div>

                  <div className="tarjeta-solicitud__experiencia">
                    <span>EXPERIENCIA LABORAL</span>
                    <p>
                      {candidato?.experiencia || "No proporcionada"}
                    </p>
                  </div>

                  <div>
                    <span>ESTUDIOS</span>
                    <p>
                      {candidato?.estudios || "No proporcionados"}
                    </p>
                  </div>

                  <div>
                    <span>HABILIDADES</span>
                    <p>
                      {candidato?.habilidades || "No proporcionadas"}
                    </p>
                  </div>

                  <div>
                    <span>TELÉFONO</span>
                    <p>
                      {candidato?.telefono || "No proporcionado"}
                    </p>
                  </div>

                  <div>
                    <span>CORREO DE CONTACTO</span>
                    <p>
                      {candidato?.correo_contacto || "No proporcionado"}
                    </p>
                  </div>

                  <div>
                    <span>FECHA DE SOLICITUD</span>
                    <p>
                      {new Date(solicitud.creada_en).toLocaleDateString(
                        "es-MX"
                      )}
                    </p>
                  </div>

                  <div>
                    <span>ESTATUS</span>
                    <p>{solicitud.estatus}</p>
                  </div>

                  {/* Fecha y hora de actualización del estatus */}
                  <div>
                    <span>ÚLTIMA ACTUALIZACIÓN DEL ESTATUS</span>
                    <p>
                      {solicitud.estatus_actualizado_en
                        ? new Date(
                            solicitud.estatus_actualizado_en
                          ).toLocaleString("es-MX", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Sin actualizaciones"}
                    </p>
                  </div>
                </div>

                <div className="tarjeta-solicitud__acciones">
                  <button
                    type="button"
                    className="boton boton--secundario"
                    onClick={() => consultarCV(candidato)}
                    disabled={!candidato?.curriculum_url}
                  >
                    Consultar CV
                  </button>

                  <button
                    type="button"
                    className="boton boton--marino"
                    onClick={() => abrirCambioEstatus(solicitud)}
                  >
                    Cambiar estatus
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal de cambio de estatus */}
      {solicitudSeleccionada && (
        <div className="modal-estatus">
          <div className="modal-estatus__contenido">
            <h2>Cambiar estatus</h2>

            <p className="texto-suave">
              Candidato:{" "}
              {solicitudSeleccionada.candidato
                ? [
                    solicitudSeleccionada.candidato.nombre,
                    solicitudSeleccionada.candidato.apellido_paterno,
                    solicitudSeleccionada.candidato.apellido_materno,
                  ]
                    .filter(Boolean)
                    .join(" ")
                : "Perfil no disponible"}
            </p>

            <p>
              Estatus actual: <strong>{solicitudSeleccionada.estatus}</strong>
            </p>

            <div className="campo-formulario">
              <label htmlFor="nuevo-estatus">
                Selecciona el nuevo estatus
              </label>

              <select
                id="nuevo-estatus"
                value={nuevoEstatus}
                onChange={(e) => setNuevoEstatus(e.target.value)}
                disabled={guardandoEstatus}
              >
                <option value="En revisión">En revisión</option>
                <option value="Aceptada">Aceptada</option>
                <option value="Rechazada">Rechazada</option>
              </select>
            </div>

            {errorEstatus && (
              <p className="mensaje-error">{errorEstatus}</p>
            )}

            <div className="modal-estatus__acciones">
              <button
                type="button"
                className="boton boton--secundario"
                onClick={cerrarCambioEstatus}
                disabled={guardandoEstatus}
              >
                Cancelar
              </button>

              <button
                type="button"
                className="boton boton--primario"
                onClick={guardarEstatus}
                disabled={guardandoEstatus}
              >
                {guardandoEstatus ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default SolicitudesVacante;
