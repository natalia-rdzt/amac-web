
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useRegistro } from "../context/RegistroContext";

function RegistroCandidatoContrasena() {
  const navigate = useNavigate();

  // Funciones de autenticación de Supabase
  const { registrarUsuario } = useAuth();

  // Datos guardados durante los pasos anteriores
  const { datosCandidato } = useRegistro();

  const [contrasena, setContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [aceptoTerminos, setAceptoTerminos] = useState(false);

  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [registroExitoso, setRegistroExitoso] = useState(false);

  const contrasenaValida =
    contrasena.length >= 8 &&
    /[A-Z]/.test(contrasena) &&
    /[a-z]/.test(contrasena) &&
    /[0-9]/.test(contrasena);

  // Regresar al paso anterior
  function regresar() {
    navigate("/registro-candidato-experiencia");
  }

  // Crear cuenta en Supabase
  async function manejarEnvio(event) {
    event.preventDefault();
    setError("");

    if (!contrasenaValida) {
      setError(
        "La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número."
      );
      return;
    }

    if (contrasena !== confirmarContrasena) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (!aceptoTerminos) {
      setError("Debes aceptar los términos y condiciones.");
      return;
    }

    if (!datosCandidato.correo) {
      setError(
        "No encontramos tu correo electrónico. Regresa al primer paso y verifica tus datos."
      );
      return;
    }

    setCargando(true);

    try {
      // Datos que se guardarán en el perfil mediante el trigger
      const metadata = {
        rol: "candidato",
        nombre: datosCandidato.nombres,
        apellido_paterno: datosCandidato["apellido-paterno"],
        apellido_materno: datosCandidato["apellido-materno"],
        telefono: datosCandidato.celular || null,
        edad: datosCandidato.edad || null,
        sexo: datosCandidato.sexo || null,
        calle: datosCandidato.calle || null,
        colonia: datosCandidato.colonia || null,
        estudios: datosCandidato.estudios || null,
        experiencia: datosCandidato.experiencia || null,
        habilidades: datosCandidato.habilidades || null,
        acepto_terminos: true,
      };

      // Dirección a la que llegará después de confirmar su correo
      const direccionConfirmacion = `${window.location.origin}/login`;

      // Registrar al candidato en Supabase Auth
      const { data, error: errorRegistro } = await registrarUsuario(
        datosCandidato.correo,
        contrasena,
        metadata,
        direccionConfirmacion
      );

      if (errorRegistro) {
        console.error("Error de registro en Supabase:", errorRegistro);
        setError(`Error de Supabase: ${errorRegistro.message}`);
        return;
      }

      if (!data?.user) {
        setError(
          "No pudimos confirmar la creación de tu cuenta. Inténtalo nuevamente."
        );
        return;
      }

      // Mostrar pantalla de confirmación
      setRegistroExitoso(true);

    } catch (error) {
      console.error("Error durante el registro:", error);

      setError(
        "Ocurrió un problema de conexión. Revisa tu internet e inténtalo nuevamente."
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <main id="principal">
      <div className="contenedor contenedor--medio">
        <section className="tarjeta" aria-labelledby="titulo-registro">

          {registroExitoso ? (
            <div
              className="registro-exitoso"
              style={{
                textAlign: "center",
                padding: "12px 0 4px",
              }}
            >
              {/* Ícono de confirmación */}
              <div
                aria-hidden="true"
                style={{
                  width: "76px",
                  height: "76px",
                  borderRadius: "50%",
                  backgroundColor: "#e2f1f5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 20px",
                }}
              >
                <svg
                  width="34"
                  height="34"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#263c5b"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>

              <p
                className="etiqueta-seccion"
                style={{ marginBottom: "8px" }}
              >
                REGISTRO ENVIADO
              </p>

              <h1
                id="titulo-registro"
                style={{ marginBottom: "28px" }}
              >
                ¡Cuenta creada!
              </h1>

              {/* Información de confirmación */}
              <div
                style={{
                  textAlign: "center",
                  marginTop: "28px",
                  marginBottom: "28px",
                  lineHeight: "1.6",
                }}
              >
                <p className="texto-suave">
                  Enviamos un correo de confirmación a:
                </p>

                <p
                  style={{
                    textAlign: "center",
                    fontWeight: "700",
                    overflowWrap: "anywhere",
                    margin: "12px 0 22px",
                  }}
                >
                  {datosCandidato.correo}
                </p>

                <p className="texto-suave">
                  Abre el mensaje que recibiste de Supabase y selecciona
                  el enlace de confirmación. Después podrás iniciar sesión
                  en AMAC.
                </p>

                <p
                  className="campo-formulario__ayuda"
                  style={{ marginTop: "14px" }}
                >
                  Si no encuentras el mensaje, revisa también tu carpeta
                  de correo no deseado.
                </p>
              </div>

              {/* Separador y botón */}
              <div
                style={{
                  borderTop: "1px solid #e5e5e5",
                  paddingTop: "18px",
                }}
              >
                <button
                  className="boton boton--primario"
                  type="button"
                  onClick={() => navigate("/login")}
                  style={{
                    width: "100%",
                    justifyContent: "center",
                  }}
                >
                  Iniciar sesión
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
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Indicador de avance */}
              <div className="pasos">
                <div className="pasos__puntos" aria-hidden="true">
                  <span className="pasos__punto pasos__punto--activo"></span>
                  <span className="pasos__punto pasos__punto--activo"></span>
                  <span className="pasos__punto"></span>
                </div>
              </div>

              <p className="etiqueta-seccion">Cuenta de candidato</p>

              <h1 id="titulo-registro">
                Crea tu contraseña
              </h1>

              <p className="texto-suave">
                Establece una contraseña para proteger tu cuenta de AMAC.
              </p>

              <form className="formulario" onSubmit={manejarEnvio}>
                <fieldset className="grupo-campos">
                  <legend>Seguridad de tu cuenta</legend>

                  <div className="rejilla-formulario">
                    <div className="campo-formulario">
                      <label htmlFor="contrasena">
                        Contraseña
                        <span
                          className="campo-formulario__obligatorio"
                          aria-hidden="true"
                        >
                          *
                        </span>
                      </label>

                      {/* CAMBIO: campo con icono para mostrar u ocultar */}
                      <div className="campo-contrasena">
                        <input
                          className="campo-contrasena__input"
                          type={mostrarContrasena ? "text" : "password"}
                          id="contrasena"
                          name="contrasena"
                          autoComplete="new-password"
                          value={contrasena}
                          onChange={(event) =>
                            setContrasena(event.target.value)
                          }
                          required
                        />

                        <button
                          type="button"
                          className="campo-contrasena__boton"
                          onClick={() =>
                            setMostrarContrasena(!mostrarContrasena)
                          }
                          aria-label={
                            mostrarContrasena
                              ? "Ocultar contraseña"
                              : "Mostrar contraseña"
                          }
                          aria-pressed={mostrarContrasena}
                        >
                          {mostrarContrasena ? (
                            /* Icono de ojo tachado */
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M3 3l18 18" />
                              <path d="M10.58 10.59a2 2 0 0 0 2.83 2.83" />
                              <path d="M9.88 5.09A10.8 10.8 0 0 1 12 4.9c5 0 8.27 4.1 9.5 7.1a11.8 11.8 0 0 1-3.1 4.3" />
                              <path d="M6.6 6.6A12.2 12.2 0 0 0 2.5 12c.6 1.6 2.1 3.8 4.7 5.4a10.8 10.8 0 0 0 4.8 1.7" />
                            </svg>
                          ) : (
                            /* Icono de ojo */
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M2.5 12s3.3-7 9.5-7 9.5 7 9.5 7-3.3 7-9.5 7-9.5-7-9.5-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                      </div>

                      <p className="campo-formulario__ayuda">
                        Mínimo 8 caracteres, una mayúscula, una minúscula
                        y un número.
                      </p>
                    </div>

                    <div className="campo-formulario">
                      <label htmlFor="confirmar-contrasena">
                        Confirmar contraseña
                        <span
                          className="campo-formulario__obligatorio"
                          aria-hidden="true"
                        >
                          *
                        </span>
                      </label>

                      {/* CAMBIO: campo con icono para mostrar u ocultar */}
                      <div className="campo-contrasena">
                        <input
                          className="campo-contrasena__input"
                          type={mostrarConfirmacion ? "text" : "password"}
                          id="confirmar-contrasena"
                          name="confirmar-contrasena"
                          autoComplete="new-password"
                          value={confirmarContrasena}
                          onChange={(event) =>
                            setConfirmarContrasena(event.target.value)
                          }
                          required
                        />

                        <button
                          type="button"
                          className="campo-contrasena__boton"
                          onClick={() =>
                            setMostrarConfirmacion(!mostrarConfirmacion)
                          }
                          aria-label={
                            mostrarConfirmacion
                              ? "Ocultar contraseña"
                              : "Mostrar contraseña"
                          }
                          aria-pressed={mostrarConfirmacion}
                        >
                          {mostrarConfirmacion ? (
                            /* Icono de ojo tachado */
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M3 3l18 18" />
                              <path d="M10.58 10.59a2 2 0 0 0 2.83 2.83" />
                              <path d="M9.88 5.09A10.8 10.8 0 0 1 12 4.9c5 0 8.27 4.1 9.5 7.1a11.8 11.8 0 0 1-3.1 4.3" />
                              <path d="M6.6 6.6A12.2 12.2 0 0 0 2.5 12c.6 1.6 2.1 3.8 4.7 5.4a10.8 10.8 0 0 0 4.8 1.7" />
                            </svg>
                          ) : (
                            /* Icono de ojo */
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M2.5 12s3.3-7 9.5-7 9.5 7 9.5 7-3.3 7-9.5 7-9.5-7-9.5-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </fieldset>

                {/* Aceptación de términos */}
                <div className="campo-formulario">
                  <label
                    htmlFor="acepto-terminos"
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "10px",
                      cursor: "pointer",
                      lineHeight: "1.5",
                    }}
                  >
                    <input
                      type="checkbox"
                      id="acepto-terminos"
                      name="acepto_terminos"
                      checked={aceptoTerminos}
                      onChange={(event) =>
                        setAceptoTerminos(event.target.checked)
                      }
                      required
                      style={{
                        margin: "4px 0 0",
                        flexShrink: 0,
                      }}
                    />

                    <span>
                      Acepto los términos y condiciones y el aviso de
                      privacidad de AMAC.
                      <span
                        className="campo-formulario__obligatorio"
                        aria-hidden="true"
                      >
                        {" "}*
                      </span>
                    </span>
                  </label>
                </div>

                {/* Mensajes de error */}
                {error && (
                  <p className="campo-formulario__ayuda" role="alert">
                    {error}
                  </p>
                )}

                {/* Navegación */}
                <div className="fila fila--entre">
                  <button
                    className="boton boton--secundario"
                    type="button"
                    onClick={regresar}
                    disabled={cargando}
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
                    Atrás
                  </button>

                  <button
                    className="boton boton--primario"
                    type="submit"
                    disabled={cargando}
                  >
                    {cargando ? "Creando cuenta..." : "Crear cuenta"}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default RegistroCandidatoContrasena;
