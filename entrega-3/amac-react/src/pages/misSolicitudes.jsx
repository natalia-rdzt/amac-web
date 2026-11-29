
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

function MisSolicitudes() {
  const navigate = useNavigate();
  const { usuario, perfil, cargando } = useAuth();

  const [pestanaActiva, setPestanaActiva] = useState("enviadas");

  const [solicitudes, setSolicitudes] = useState([]);
  const [cargandoSolicitudes, setCargandoSolicitudes] = useState(true);
  const [cancelandoId, setCancelandoId] = useState(null);

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  // Estados para vacantes favoritas
  const [favoritos, setFavoritos] = useState([]);
  const [cargandoFavoritos, setCargandoFavoritos] = useState(true);
  const [eliminandoFavoritoId, setEliminandoFavoritoId] = useState(null);
  const [errorFavoritos, setErrorFavoritos] = useState("");

  // Verificar acceso del usuario
  useEffect(() => {
    if (cargando) return;

    if (!usuario) {
      navigate("/login");
      return;
    }

    if (perfil && perfil.rol !== "candidato") {
      navigate("/panel-empresa");
    }
  }, [usuario, perfil, cargando, navigate]);

  // Consultar solicitudes del candidato
  useEffect(() => {
    if (cargando || !usuario || perfil?.rol !== "candidato") {
      return;
    }

    async function obtenerSolicitudes() {
      setCargandoSolicitudes(true);
      setError("");

      const { data, error } = await supabase.rpc(
        "obtener_mis_solicitudes"
      );

      if (error) {
        console.error("Error al consultar solicitudes:", error);

        setError(
          "No fue posible cargar tus solicitudes. Inténtalo nuevamente."
        );

        setCargandoSolicitudes(false);
        return;
      }

      setSolicitudes(data || []);
      setCargandoSolicitudes(false);
    }

    obtenerSolicitudes();
  }, [usuario, perfil, cargando]);

  // Consultar favoritos del candidato
  useEffect(() => {
    let activo = true;

    async function obtenerFavoritos() {
      if (cargando || !usuario || perfil?.rol !== "candidato") {
        return;
      }

      setCargandoFavoritos(true);
      setErrorFavoritos("");

      const { data: datosFavoritos, error: errorConsulta } =
        await supabase
          .from("favoritos")
          .select("vacante_id")
          .eq("candidato_id", usuario.id);

      if (!activo) return;

      if (errorConsulta) {
        console.error("Error al consultar favoritos:", errorConsulta);

        setErrorFavoritos(
          "No fue posible cargar tus vacantes favoritas."
        );

        setCargandoFavoritos(false);
        return;
      }

      const idsVacantes = (datosFavoritos || []).map(
        (favorito) => favorito.vacante_id
      );

      if (idsVacantes.length === 0) {
        setFavoritos([]);
        setCargandoFavoritos(false);
        return;
      }

      const { data: datosVacantes, error: errorVacantes } =
        await supabase
          .from("vacantes")
          .select(
            "id, empresa_id, titulo, categoria, sueldo, ubicacion, horario, creada_en, estado"
          )
          .in("id", idsVacantes)
          .eq("estado", "activa");

      if (!activo) return;

      if (errorVacantes) {
        console.error(
          "Error al consultar vacantes favoritas:",
          errorVacantes
        );

        setErrorFavoritos(
          "No fue posible cargar la información de tus vacantes favoritas."
        );

        setCargandoFavoritos(false);
        return;
      }

      const empresasIds = [
        ...new Set(
          (datosVacantes || []).map((vacante) => vacante.empresa_id)
        ),
      ];

      const nombresEmpresas = {};

      await Promise.all(
        empresasIds.map(async (empresaId) => {
          const { data: nombre, error: errorEmpresa } =
            await supabase.rpc(
              "obtener_nombre_empresa_publico",
              { p_empresa_id: empresaId }
            );

          if (errorEmpresa) {
            console.error(
              "Error al consultar empresa:",
              errorEmpresa
            );
          }

          nombresEmpresas[empresaId] = nombre || "Empresa";
        })
      );

      if (!activo) return;

      const vacantesConEmpresa = (datosVacantes || []).map(
        (vacante) => ({
          ...vacante,
          empresa:
            nombresEmpresas[vacante.empresa_id] || "Empresa",
        })
      );

      setFavoritos(vacantesConEmpresa);
      setCargandoFavoritos(false);
    }

    obtenerFavoritos();

    return () => {
      activo = false;
    };
  }, [usuario, perfil, cargando]);

  // Quitar una vacante de favoritos
  async function quitarFavorito(vacanteId) {
    const confirmar = window.confirm(
      "¿Estás seguro de que deseas quitar esta vacante de tus favoritos?"
    );

    if (!confirmar) return;

    setErrorFavoritos("");
    setEliminandoFavoritoId(vacanteId);

    const { error } = await supabase
      .from("favoritos")
      .delete()
      .eq("candidato_id", usuario.id)
      .eq("vacante_id", vacanteId);

    if (error) {
      console.error("Error al quitar favorito:", error);

      setErrorFavoritos(
        "No fue posible quitar la vacante de favoritos. Inténtalo nuevamente."
      );

      setEliminandoFavoritoId(null);
      return;
    }

    setFavoritos((favoritosActuales) =>
      favoritosActuales.filter(
        (vacante) => vacante.id !== vacanteId
      )
    );

    setEliminandoFavoritoId(null);
  }

  // Colores de los estados de las solicitudes
  function obtenerColorEstatus(estatus) {
    switch (estatus) {
      case "Enviada":
        return "estado estado--info";
      case "En revisión":
        return "estado estado--advertencia";
      case "Aceptada":
        return "estado estado--exito";
      case "Rechazada":
        return "estado estado--error";
      case "Cancelada":
        return "estado estado--neutral";
      default:
        return "estado";
    }
  }

  // Formato de fecha
  function formatearFecha(fecha) {
    if (!fecha) return "No disponible";

    return new Date(fecha).toLocaleDateString("es-MX", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  // Verificar si una solicitud puede cancelarse
  function puedeCancelar(estatus) {
    return estatus === "Enviada" || estatus === "En revisión";
  }

  // Cancelar solicitud
  async function cancelarSolicitud(solicitud) {
    const confirmar = window.confirm(
      `¿Estás seguro de que deseas cancelar tu postulación a "${solicitud.titulo}"?`
    );

    if (!confirmar) return;

    setError("");
    setMensaje("");
    setCancelandoId(solicitud.solicitud_id);

    const fechaActualizacion = new Date().toISOString();

    const { data, error } = await supabase
      .from("solicitudes")
      .update({
        estatus: "Cancelada",
        estatus_actualizado_en: fechaActualizacion,
      })
      .eq("id", solicitud.solicitud_id)
      .in("estatus", ["Enviada", "En revisión"])
      .select("id, estatus, estatus_actualizado_en")
      .maybeSingle();

    if (error) {
      console.error("Error al cancelar solicitud:", error);

      setError(
        "No fue posible cancelar tu solicitud. Inténtalo nuevamente."
      );

      setCancelandoId(null);
      return;
    }

    if (!data) {
      setError(
        "No se pudo cancelar la solicitud. Es posible que su estado haya cambiado. Actualiza la página."
      );

      setCancelandoId(null);
      return;
    }

    setSolicitudes((solicitudesActuales) =>
      solicitudesActuales.map((item) =>
        item.solicitud_id === solicitud.solicitud_id
          ? {
              ...item,
              estatus_solicitud: data.estatus,
              estatus_actualizado_en: data.estatus_actualizado_en,
            }
          : item
      )
    );

    setMensaje("Tu solicitud se canceló correctamente.");
    setCancelandoId(null);
  }

  // Cargando información del usuario
  if (cargando || !perfil) {
    return (
      <main className="contenedor">
        <p>Cargando información...</p>
      </main>
    );
  }

  return (
    <main className="contenedor">
      <section className="solicitudes">
        <header>
          <h1>Mis solicitudes</h1>

          <p>
            Consulta tus postulaciones y guarda las vacantes
            que te interesan para revisarlas después.
          </p>
        </header>

        {/* Pestañas */}
        <div
          role="tablist"
          aria-label="Secciones de mis solicitudes"
          style={{
            display: "flex",
            gap: "12px",
            borderBottom: "1px solid #d9e1e8",
            marginBottom: "24px",
          }}
        >
          <button
            type="button"
            role="tab"
            id="pestana-enviadas"
            aria-selected={pestanaActiva === "enviadas"}
            aria-controls="contenido-enviadas"
            onClick={() => setPestanaActiva("enviadas")}
            style={{
              padding: "12px 20px",
              border: "none",
              borderBottom:
                pestanaActiva === "enviadas"
                  ? "3px solid #ff7f5c"
                  : "3px solid transparent",
              background: "transparent",
              color:
                pestanaActiva === "enviadas"
                  ? "#1f2a44"
                  : "#64748b",
              fontWeight:
                pestanaActiva === "enviadas" ? "700" : "500",
              cursor: "pointer",
            }}
          >
            Enviadas
            <span style={{ marginLeft: "8px" }}>
              ({solicitudes.length})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            id="pestana-favoritos"
            aria-selected={pestanaActiva === "favoritos"}
            aria-controls="contenido-favoritos"
            onClick={() => setPestanaActiva("favoritos")}
            style={{
              padding: "12px 20px",
              border: "none",
              borderBottom:
                pestanaActiva === "favoritos"
                  ? "3px solid #ff7f5c"
                  : "3px solid transparent",
              background: "transparent",
              color:
                pestanaActiva === "favoritos"
                  ? "#1f2a44"
                  : "#64748b",
              fontWeight:
                pestanaActiva === "favoritos" ? "700" : "500",
              cursor: "pointer",
            }}
          >
            Favoritos
            <span style={{ marginLeft: "8px" }}>
              ({favoritos.length})
            </span>
          </button>
        </div>

        {/* Contenido de Enviadas */}
        {pestanaActiva === "enviadas" && (
          <div
            id="contenido-enviadas"
            role="tabpanel"
            aria-labelledby="pestana-enviadas"
          >
            <h2>Mis postulaciones</h2>

            <p>
              Aquí puedes consultar el estado y seguimiento
              de las vacantes a las que te has postulado.
            </p>

            {mensaje && (
              <p role="status" className="texto-suave">
                {mensaje}
              </p>
            )}

            {error && <p role="alert">{error}</p>}

            {cargandoSolicitudes && (
              <p>Cargando tus solicitudes...</p>
            )}

            {!cargandoSolicitudes &&
              !error &&
              solicitudes.length === 0 && (
                <div className="tarjeta">
                  <h2>Aún no tienes solicitudes</h2>

                  <p>
                    Cuando te postules a una vacante,
                    aparecerá aquí.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="boton boton--primario"
                  >
                    Explorar vacantes
                  </button>
                </div>
              )}

            {!cargandoSolicitudes &&
              !error &&
              solicitudes.map((solicitud) => (
                <article
                  className="tarjeta-vacante tarjeta-solicitud"
                  key={solicitud.solicitud_id}
                >
                  <div className="tarjeta-vacante__info">
                    <p className="tarjeta-vacante__fecha">
                      Postulación del{" "}
                      {formatearFecha(solicitud.creada_en)}
                    </p>

                    <h3 className="tarjeta-vacante__titulo">
                      {solicitud.titulo}
                    </h3>

                    <p className="tarjeta-vacante__empresa">
                      {solicitud.nombre_empresa}
                    </p>

                    <ul className="tarjeta-vacante__datos">
                      <li>
                        <strong>Ubicación:</strong>{" "}
                        {solicitud.ubicacion}
                      </li>

                      <li>
                        <strong>Horario:</strong>{" "}
                        {solicitud.horario}
                      </li>

                      <li>
                        <strong>Sueldo:</strong>{" "}
                        ${Number(solicitud.sueldo).toLocaleString(
                          "es-MX",
                          {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          }
                        )}
                      </li>
                    </ul>

                    <p>
                      <strong>Estado de solicitud:</strong>{" "}
                      <span
                        className={obtenerColorEstatus(
                          solicitud.estatus_solicitud
                        )}
                      >
                        {solicitud.estatus_solicitud}
                      </span>
                    </p>

                    <div>
                      <p>
                        <strong>Contacto:</strong>{" "}
                        {solicitud.medio_contacto === "correo"
                          ? "Correo electrónico"
                          : "Teléfono"}
                      </p>

                      <p>
                        <strong>Última actualización del estatus:</strong>{" "}
                        {formatearFecha(
                          solicitud.estatus_actualizado_en
                        )}
                      </p>

                      <p>
                        <strong>Estado de la vacante:</strong>{" "}
                        {solicitud.estado_vacante}
                      </p>
                    </div>
                  </div>

                  <div className="solicitud-acciones">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/vacante/${solicitud.vacante_id}`)
                      }
                      className="boton boton--secundario"
                    >
                      Ver vacante
                    </button>

                    {puedeCancelar(solicitud.estatus_solicitud) && (
                      <button
                        type="button"
                        onClick={() => cancelarSolicitud(solicitud)}
                        className="boton boton--secundario"
                        style={{
                          opacity:
                            cancelandoId === solicitud.solicitud_id
                              ? 0.6
                              : 1,
                          cursor:
                            cancelandoId === solicitud.solicitud_id
                              ? "wait"
                              : "pointer",
                        }}
                        disabled={
                          cancelandoId === solicitud.solicitud_id
                        }
                      >
                        {cancelandoId === solicitud.solicitud_id
                          ? "Cancelando..."
                          : "Cancelar solicitud"}
                      </button>
                    )}
                  </div>
                </article>
              ))}
          </div>
        )}

        {/* Contenido de Favoritos */}
        {pestanaActiva === "favoritos" && (
          <div
            id="contenido-favoritos"
            role="tabpanel"
            aria-labelledby="pestana-favoritos"
          >
            <h2>Vacantes favoritas</h2>

            <p>
              Aquí encontrarás las vacantes que hayas guardado
              para consultarlas posteriormente.
            </p>

            {errorFavoritos && (
              <p role="alert">{errorFavoritos}</p>
            )}

            {cargandoFavoritos && (
              <p>Cargando tus vacantes favoritas...</p>
            )}

            {!cargandoFavoritos &&
              !errorFavoritos &&
              favoritos.length === 0 && (
                <div className="tarjeta">
                  <h2>Aún no tienes vacantes favoritas</h2>

                  <p>
                    Explora las oportunidades disponibles y guarda
                    las que más te interesen.
                  </p>

                  <button
                    type="button"
                    onClick={() => navigate("/")}
                    className="boton boton--primario"
                  >
                    Explorar vacantes
                  </button>
                </div>
              )}

            {!cargandoFavoritos &&
              !errorFavoritos &&
              favoritos.map((vacante) => (
                <article
                  className="tarjeta-vacante"
                  key={vacante.id}
                >
                  <div className="tarjeta-vacante__info">
                    <p className="tarjeta-vacante__fecha">
                      {vacante.creada_en
                        ? `Publicada el ${formatearFecha(
                            vacante.creada_en
                          )}`
                        : "Fecha no disponible"}
                    </p>

                    <h3 className="tarjeta-vacante__titulo">
                      {vacante.titulo}
                    </h3>

                    <p className="tarjeta-vacante__empresa">
                      {vacante.empresa}
                    </p>

                    <ul className="tarjeta-vacante__datos">
                      <li>
                        <strong>Ubicación:</strong>{" "}
                        {vacante.ubicacion}
                      </li>

                      <li>
                        <strong>Horario:</strong>{" "}
                        {vacante.horario}
                      </li>

                      <li>
                        <strong>Categoría:</strong>{" "}
                        {vacante.categoria}
                      </li>
                    </ul>

                    <p className="tarjeta-vacante__sueldo">
                      <span
                        className="signo-pesos"
                        aria-hidden="true"
                      >
                        $
                      </span>

                      <span className="solo-lector">
                        Sueldo:{" "}
                      </span>

                      {Number(vacante.sueldo).toLocaleString(
                        "es-MX",
                        {
                          maximumFractionDigits: 0,
                        }
                      )}{" "}
                      al mes
                    </p>
                  </div>

                  <div
                    className="tarjeta-vacante__acciones"
                    style={{
                      flexDirection: "column",
                      width: "180px",
                    }}
                  >
                    <button
                      type="button"
                      className="boton boton--secundario"
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        justifyContent: "center",
                      }}
                      onClick={() =>
                        navigate(`/vacante/${vacante.id}`)
                      }
                    >
                      Ver vacante
                    </button>

                    <button
                      type="button"
                      className="boton boton--secundario"
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        justifyContent: "center",
                      }}
                      onClick={() => quitarFavorito(vacante.id)}
                      disabled={
                        eliminandoFavoritoId === vacante.id
                      }
                    >
                      {eliminandoFavoritoId === vacante.id
                        ? "Quitando..."
                        : "♥ Favoritos"}
                    </button>
                  </div>
                </article>
              ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default MisSolicitudes;
