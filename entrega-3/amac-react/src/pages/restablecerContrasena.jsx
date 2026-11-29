
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RestablecerContrasena() {
  const navigate = useNavigate();
  const { actualizarContrasena } = useAuth();

  const [contrasena, setContrasena] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [actualizada, setActualizada] = useState(false);

  async function manejarEnvio(event) {
    event.preventDefault();

    setMensaje("");
    setError("");

    if (contrasena.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (contrasena !== confirmarContrasena) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);

    try {
      const { error: errorActualizacion } =
        await actualizarContrasena(contrasena);

      if (errorActualizacion) {
        console.error(
          "Error al actualizar la contraseña:",
          errorActualizacion
        );

        setError(
          "No fue posible actualizar tu contraseña. Es posible que el enlace haya caducado. Solicita uno nuevo."
        );

        return;
      }

      setActualizada(true);
      setMensaje("Tu contraseña se actualizó correctamente.");
      setContrasena("");
      setConfirmarContrasena("");

    } catch (error) {
      console.error("Error al restablecer contraseña:", error);

      setError(
        "Ocurrió un problema de conexión. Inténtalo nuevamente."
      );

    } finally {
      setCargando(false);
    }
  }

  return (
    <main id="principal">
      <div className="contenedor contenedor--medio">
        <section
          className="tarjeta"
          aria-labelledby="titulo-restablecer"
          style={{ textAlign: "center" }}
        >
          <p className="etiqueta-seccion">
            Seguridad de tu cuenta
          </p>

          <h1 id="titulo-restablecer">
            Restablecer contraseña
          </h1>

          {actualizada ? (
            <>
              <p className="texto-suave" role="status">
                {mensaje}
              </p>

              <button
                type="button"
                className="boton boton--primario"
                onClick={() => navigate("/login")}
                style={{
                  width: "100%",
                  justifyContent: "center",
                  marginTop: "20px",
                }}
              >
                Ir a iniciar sesión
              </button>
            </>
          ) : (
            <>
              <p className="texto-suave">
                Escribe tu nueva contraseña y confírmala para
                recuperar el acceso a tu cuenta.
              </p>

              <form
                className="formulario"
                onSubmit={manejarEnvio}
              >
                <div className="campo-formulario">
                  <label htmlFor="contrasena">
                    Nueva contraseña
                    <span
                      className="campo-formulario__obligatorio"
                      aria-hidden="true"
                    >
                      {" "}*
                    </span>
                  </label>

                  <input
                    type={mostrarContrasena ? "text" : "password"}
                    id="contrasena"
                    name="contrasena"
                    autoComplete="new-password"
                    value={contrasena}
                    onChange={(event) =>
                      setContrasena(event.target.value)
                    }
                    required
                    minLength={8}
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="confirmarContrasena">
                    Confirmar nueva contraseña
                    <span
                      className="campo-formulario__obligatorio"
                      aria-hidden="true"
                    >
                      {" "}*
                    </span>
                  </label>

                  <input
                    type={mostrarContrasena ? "text" : "password"}
                    id="confirmarContrasena"
                    name="confirmarContrasena"
                    autoComplete="new-password"
                    value={confirmarContrasena}
                    onChange={(event) =>
                      setConfirmarContrasena(event.target.value)
                    }
                    required
                    minLength={8}
                  />
                </div>

                <button
                  type="button"
                  className="boton boton--secundario"
                  onClick={() =>
                    setMostrarContrasena(!mostrarContrasena)
                  }
                >
                  {mostrarContrasena
                    ? "Ocultar contraseñas"
                    : "Mostrar contraseñas"}
                </button>

                {error && (
                  <p
                    className="campo-formulario__ayuda"
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="boton boton--primario"
                  disabled={cargando}
                  style={{
                    width: "100%",
                    justifyContent: "center",
                  }}
                >
                  {cargando
                    ? "Actualizando..."
                    : "Guardar nueva contraseña"}
                </button>
              </form>
            </>
          )}

          {!actualizada && (
            <div style={{ marginTop: "24px" }}>
              <Link to="/login">
                Volver a iniciar sesión
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default RestablecerContrasena;
