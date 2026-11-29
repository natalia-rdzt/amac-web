
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

function PreferenciaContacto() {
  const { id } = useParams();
  const { usuario, perfil } = useAuth();

  const [contacto, setContacto] = useState("");
  const [vacante, setVacante] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [confirmado, setConfirmado] = useState(false);
  const [error, setError] = useState("");

  const rutaVacante = `/vacante/${id}`;

  useEffect(() => {
    let activo = true;

    async function obtenerVacante() {
      setCargando(true);
      setError("");

      const { data, error: errorVacante } = await supabase
        .from("vacantes")
        .select("id, titulo, empresa_id, estado")
        .eq("id", id)
        .eq("estado", "activa")
        .maybeSingle();

      if (!activo) return;

      if (errorVacante) {
        console.error("Error al consultar vacante:", errorVacante);
        setError("No fue posible cargar la información de la vacante.");
        setCargando(false);
        return;
      }

      if (!data) {
        setVacante(null);
        setCargando(false);
        return;
      }

      const { data: nombreEmpresa, error: errorEmpresa } =
        await supabase.rpc("obtener_nombre_empresa_publico", {
          p_empresa_id: data.empresa_id
        });

      if (!activo) return;

      if (errorEmpresa) {
        console.error("Error al consultar empresa:", errorEmpresa);
      }

      setVacante({
        ...data,
        empresa: nombreEmpresa || "Empresa"
      });

      setCargando(false);
    }

    obtenerVacante();

    return () => {
      activo = false;
    };
  }, [id]);

  async function manejarEnvio(event) {
    event.preventDefault();
    setError("");

    if (!contacto) {
      setError("Selecciona un medio de contacto.");
      return;
    }

    if (!usuario) {
      setError("Debes iniciar sesión para postularte.");
      return;
    }

    if (perfil?.rol !== "candidato") {
      setError("Solo los candidatos pueden postularse a una vacante.");
      return;
    }

    if (perfil.aprobado !== true) {
      setError(
        "Tu cuenta todavía no está aprobada. No puedes postularte por el momento."
      );
      return;
    }

    if (!vacante || vacante.estado !== "activa") {
      setError("Esta vacante ya no está disponible.");
      return;
    }

    setEnviando(true);

    try {
      // ==========================================
      // DEPURACIÓN: COMPROBAR LA SESIÓN DE SUPABASE
      // ==========================================

      const { data: sesionData, error: sesionError } =
        await supabase.auth.getSession();

      console.log("USUARIO DE AUTH CONTEXT:", usuario?.id);
      console.log(
        "USUARIO DE SUPABASE:",
        sesionData.session?.user?.id
      );
      console.log("ERROR DE SESIÓN:", sesionError);
      console.log("PERFIL:", perfil);

      // ==========================================
      // COMPROBAR SI YA EXISTE UNA POSTULACIÓN
      // ==========================================

      const { data: solicitudExistente, error: errorConsulta } =
        await supabase
          .from("solicitudes")
          .select("id")
          .eq("vacante_id", vacante.id)
          .eq("candidato_id", usuario.id)
          .maybeSingle();

      if (errorConsulta) {
        console.error("ERROR AL CONSULTAR SOLICITUD:", errorConsulta);
        throw errorConsulta;
      }

      if (solicitudExistente) {
        setError("Ya te has postulado anteriormente a esta vacante.");
        return;
      }

      // ==========================================
      // REGISTRAR LA NUEVA POSTULACIÓN
      // ==========================================

      const { data: solicitudNueva, error: errorInsercion } =
        await supabase
          .from("solicitudes")
          .insert({
            vacante_id: vacante.id,
            candidato_id: usuario.id,
            medio_contacto: contacto,
            estatus: "Enviada"
          })
          .select()
          .single();

      if (errorInsercion) {
        // Mostrar el error original completo en consola.
        console.error("ERROR ORIGINAL DE SUPABASE:", errorInsercion);
        console.error("CÓDIGO:", errorInsercion.code);
        console.error("MENSAJE:", errorInsercion.message);
        console.error("DETALLES:", errorInsercion.details);
        console.error("HINT:", errorInsercion.hint);

        if (errorInsercion.code === "23505") {
          setError("Ya te has postulado anteriormente a esta vacante.");
          return;
        }

        if (errorInsercion.code === "42501") {
          setError(
            "Supabase rechazó la postulación por permisos. Revisa la consola del navegador para identificar la causa."
          );
          return;
        }

        throw errorInsercion;
      }

      console.log("POSTULACIÓN REGISTRADA CORRECTAMENTE:", solicitudNueva);

      // Mostrar confirmación solamente después de guardar.
      setConfirmado(true);

    } catch (error) {
      console.error("ERROR AL REGISTRAR POSTULACIÓN:", error);

      setError(
        error.message || "Ocurrió un error al enviar tu postulación."
      );

    } finally {
      setEnviando(false);
    }
  }

  if (cargando) {
    return (
      <main id="principal">
        <div className="contenedor contenedor--600">
          <section className="tarjeta pila">
            <p role="status">Cargando información de la vacante...</p>
          </section>
        </div>
      </main>
    );
  }

  if (!vacante) {
    return (
      <main id="principal">
        <div className="contenedor contenedor--600">
          <section className="tarjeta pila">
            <h1>Vacante no encontrada</h1>

            {error && <p role="alert">{error}</p>}

            <Link to="/" className="boton boton--primario">
              Volver a los trabajos
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main id="principal">
      <div className="contenedor contenedor--600">
        <section
          className="tarjeta tarjeta--preferencia pila"
          aria-labelledby="titulo-contacto"
        >
          {confirmado ? (
            <div className="texto-centro">
              <p className="etiqueta-seccion">
                SOLICITUD ENVIADA
              </p>

              <h1 id="titulo-contacto">
                Te postulaste a {vacante.titulo}
              </h1>

              <p className="texto-suave">
                La empresa recibirá tu solicitud y revisará tu perfil.
              </p>

              <div className="pila">
                <Link
                  to="/mis-solicitudes"
                  className="boton boton--primario boton--completo"
                >
                  Ver mis solicitudes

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
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>

                <Link
                  to="/"
                  className="boton boton--secundario boton--completo"
                >
                  Seguir buscando
                </Link>
              </div>
            </div>
          ) : (
            <>
              <Link
                to={rutaVacante}
                className="boton boton--primario boton--redondo"
                aria-label="Regresar a la vacante"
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
                  focusable="false"
                >
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </Link>

              <div>
                <p className="etiqueta-seccion">
                  {vacante.empresa}
                </p>

                <h1 id="titulo-contacto">
                  ¿Cómo quieres que te contacten?
                </h1>

                <p className="texto-suave">
                  Elige cómo la empresa se comunicará contigo si tu
                  solicitud avanza.
                </p>
              </div>

              <form className="formulario" onSubmit={manejarEnvio}>
                <fieldset
                  className="selector-rol selector-rol--vertical"
                  disabled={enviando}
                >
                  <legend className="solo-lector">
                    Medio de contacto preferido
                  </legend>

                  <div className="selector-rol__opcion">
                    <input
                      type="radio"
                      id="contacto-correo"
                      name="contacto"
                      value="correo"
                      checked={contacto === "correo"}
                      onChange={(event) =>
                        setContacto(event.target.value)
                      }
                      required
                    />

                    <label htmlFor="contacto-correo">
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
                        <rect
                          x="3"
                          y="5"
                          width="18"
                          height="14"
                          rx="2"
                        />
                        <path d="m3 7 9 6 9-6" />
                      </svg>
                      Correo electrónico
                    </label>
                  </div>

                  <div className="selector-rol__opcion">
                    <input
                      type="radio"
                      id="contacto-telefono"
                      name="contacto"
                      value="telefono"
                      checked={contacto === "telefono"}
                      onChange={(event) =>
                        setContacto(event.target.value)
                      }
                    />

                    <label htmlFor="contacto-telefono">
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
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 11.19 18a19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 3.18 2 2 0 0 1 4.06 1h3a2 2 0 0 1 2 1.72c.12.96.35 1.9.69 2.8a2 2 0 0 1-.45 2.11L8 8.93a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.11-.45c.9.34 1.84.57 2.8.69A2 2 0 0 1 22 16.92z" />
                      </svg>
                      Teléfono
                    </label>
                  </div>
                </fieldset>

                {error && (
                  <p className="texto-centro" role="alert">
                    {error}
                  </p>
                )}

                <button
                  className="boton boton--primario boton--completo"
                  type="submit"
                  disabled={enviando}
                >
                  {enviando
                    ? "Enviando postulación..."
                    : "Confirmar postulación"}
                </button>

                <p className="texto-centro">
                  <Link to={rutaVacante}>Cancelar</Link>
                </p>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default PreferenciaContacto;
