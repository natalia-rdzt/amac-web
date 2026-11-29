
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RegistroEmpresaContrasena() {
  const location = useLocation();
  const { registrarUsuario } = useAuth();

  const datosEmpresa = location.state?.datosEmpresa;
  const contacto = location.state?.contacto;

  const [contrasena, setContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [aceptoTerminos, setAceptoTerminos] = useState(false);
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);
  const [cuentaCreada, setCuentaCreada] = useState(false);

  const manejarEnvio = async (e) => {
    e.preventDefault();

    setError("");
    setMensaje("");

    if (!datosEmpresa || !contacto) {
      setError(
        "No encontramos toda la información del registro. Regresa a las pantallas anteriores."
      );
      return;
    }

    if (!datosEmpresa.correo) {
      setError("No encontramos el correo electrónico de la empresa.");
      return;
    }

    if (contrasena.length < 8) {
      setError("La contraseña debe contener al menos 8 caracteres.");
      return;
    }

    if (contrasena !== confirmarContrasena) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (!aceptoTerminos) {
      setError("Debes aceptar los términos y condiciones para continuar.");
      return;
    }

    setCargando(true);

    try {
      // Datos que recibirá el trigger crear_perfil()
      const metadata = {
        rol: "empresa",

        // Información de la empresa
        nombre_empresa: datosEmpresa.nombre_empresa,
        giro: datosEmpresa.giro,
        tipo_persona: datosEmpresa.tipo_persona,
        rfc: datosEmpresa.rfc,
        telefono_empresa: datosEmpresa.telefono,

        // Domicilio
        pais: datosEmpresa.pais,
        estado: datosEmpresa.estado,
        municipio: datosEmpresa.municipio,
        codigo_postal: datosEmpresa.codigo_postal,
        colonia: datosEmpresa.colonia,
        calle: datosEmpresa.calle,
        numero_exterior: datosEmpresa.numero_exterior,
        numero_interior: datosEmpresa.numero_interior,

        // Persona de contacto
        nombre: contacto.nombre,
        apellido_paterno: contacto.apellido_paterno,
        apellido_materno: contacto.apellido_materno,
        telefono: contacto.telefono,
        telefono_alternativo: contacto.telefono_alternativo,
        correo_contacto: contacto.correo,

        // Términos y condiciones
        acepto_terminos: true,
      };

      // Crear usuario en Supabase Authentication
      const { data, error: errorRegistro } = await registrarUsuario(
        datosEmpresa.correo.trim().toLowerCase(),
        contrasena,
        metadata,
        `${window.location.origin}/login`
      );

      if (errorRegistro) {
        throw errorRegistro;
      }

      if (!data?.user) {
        throw new Error(
          "Supabase no devolvió la información de la cuenta creada."
        );
      }

      setCuentaCreada(true);

      setMensaje(
        "¡Tu cuenta empresarial se creó correctamente! Revisa tu correo electrónico para confirmar tu registro antes de iniciar sesión."
      );

      // Limpiar las contraseñas del formulario
      setContrasena("");
      setConfirmarContrasena("");

    } catch (errorRegistro) {
      console.error("Error al registrar empresa:", errorRegistro);

      if (errorRegistro.message?.includes("already registered")) {
        setError(
          "Este correo electrónico ya tiene una cuenta registrada. Intenta iniciar sesión."
        );
      } else {
        setError(
          errorRegistro.message ||
            "Ocurrió un error al crear la cuenta. Intenta nuevamente."
        );
      }
    } finally {
      setCargando(false);
    }
  };

  if (!datosEmpresa || !contacto) {
    return (
      <main id="principal">
        <div className="contenedor contenedor--medio">
          <section className="tarjeta">
            <h1>Información no disponible</h1>

            <p className="texto-suave">
              Necesitamos completar los datos de la empresa y de la persona
              de contacto antes de crear la cuenta.
            </p>

            <Link
              to="/registro-empresa"
              className="boton boton--primario"
            >
              ← Regresar al registro
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main id="principal">
      <div className="contenedor contenedor--medio">
        <section className="tarjeta">

          <div className="pasos">
            <div className="pasos__puntos">
              <span className="pasos__punto pasos__punto--activo"></span>
              <span className="pasos__punto pasos__punto--activo"></span>
              <span className="pasos__punto pasos__punto--activo"></span>
            </div>
          </div>

          <p className="etiqueta-seccion">
            AMAC | REGISTRO DE EMPRESA
          </p>

          <h1>Crear contraseña</h1>

          <p className="texto-suave">
            Crea una contraseña segura para proteger el acceso a tu
            cuenta empresarial.
          </p>

          <form className="formulario" onSubmit={manejarEnvio}>

            <div className="grupo-campos">

              <div className="rejilla-formulario">

                <div className="campo-formulario">
                  <label htmlFor="contrasena">
                    Contraseña
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <div style={{ position: "relative" }}>
                    <input
                      id="contrasena"
                      name="contrasena"
                      type={mostrarContrasena ? "text" : "password"}
                      value={contrasena}
                      onChange={(e) => setContrasena(e.target.value)}
                      placeholder="Mínimo 8 caracteres"
                      minLength={8}
                      autoComplete="new-password"
                      required
                      style={{ paddingRight: "45px", width: "100%" }}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setMostrarContrasena(!mostrarContrasena)
                      }
                      aria-label={
                        mostrarContrasena
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
                      }
                      title={
                        mostrarContrasena
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
                      }
                      style={{
                        position: "absolute",
                        right: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "transparent",
                        border: "none",
                        padding: "4px",
                        cursor: "pointer",
                        color: "#1f2a44",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {mostrarContrasena ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="21"
                          height="21"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M3 3l18 18" />
                          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                          <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 9 5 10 7a12.5 12.5 0 0 1-3 3.8" />
                          <path d="M6.2 6.2A13.3 13.3 0 0 0 2 12s4 7 10 7a10.8 10.8 0 0 0 4-.8" />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="21"
                          height="21"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <div className="campo-formulario">
                  <label htmlFor="confirmarContrasena">
                    Confirmar contraseña
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <div style={{ position: "relative" }}>
                    <input
                      id="confirmarContrasena"
                      name="confirmarContrasena"
                      type={mostrarContrasena ? "text" : "password"}
                      value={confirmarContrasena}
                      onChange={(e) =>
                        setConfirmarContrasena(e.target.value)
                      }
                      placeholder="Vuelve a escribir tu contraseña"
                      minLength={8}
                      autoComplete="new-password"
                      required
                      style={{ paddingRight: "45px", width: "100%" }}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setMostrarContrasena(!mostrarContrasena)
                      }
                      aria-label={
                        mostrarContrasena
                          ? "Ocultar contraseñas"
                          : "Mostrar contraseñas"
                      }
                      title={
                        mostrarContrasena
                          ? "Ocultar contraseñas"
                          : "Mostrar contraseñas"
                      }
                      style={{
                        position: "absolute",
                        right: "12px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        background: "transparent",
                        border: "none",
                        padding: "4px",
                        cursor: "pointer",
                        color: "#1f2a44",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {mostrarContrasena ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="21"
                          height="21"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M3 3l18 18" />
                          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                          <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 9 5 10 7a12.5 12.5 0 0 1-3 3.8" />
                          <path d="M6.2 6.2A13.3 13.3 0 0 0 2 12s4 7 10 7a10.8 10.8 0 0 0 4-.8" />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="21"
                          height="21"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

              </div>
            </div>

            <div className="grupo-campos">
              <label>
                <input
                  type="checkbox"
                  checked={aceptoTerminos}
                  onChange={(e) => setAceptoTerminos(e.target.checked)}
                  required
                  disabled={cuentaCreada}
                />

                {" "}Acepto los términos y condiciones de AMAC.
                <span className="campo-formulario__obligatorio"> *</span>
              </label>
            </div>

            {error && (
              <p className="campo-formulario__ayuda" role="alert">
                {error}
              </p>
            )}

            {mensaje && (
              <p className="campo-formulario__ayuda" role="status">
                {mensaje}
              </p>
            )}

            <div className="fila fila--entre">
              {!cuentaCreada && (
                <Link
                  to="/registro-empresa-contacto"
                  state={{ datosEmpresa, contacto }}
                  className="boton boton--secundario"
                >
                  ← Regresar
                </Link>
              )}

              {!cuentaCreada ? (
                <button
                  type="submit"
                  className="boton boton--primario"
                  disabled={cargando}
                >
                  {cargando ? "Creando cuenta..." : "Crear cuenta →"}
                </button>
              ) : (
                <Link
                  to="/login"
                  className="boton boton--primario"
                >
                  Ir a iniciar sesión →
                </Link>
              )}
            </div>

          </form>
        </section>
      </div>
    </main>
  );
}

export default RegistroEmpresaContrasena;
