import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function RecuperarContrasena() {
  const { solicitarRecuperacion } = useAuth();

  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function manejarEnvio(event) {
    event.preventDefault();

    setMensaje("");
    setError("");
    setCargando(true);

    try {
      const { error: errorRecuperacion } =
        await solicitarRecuperacion(correo.trim());

      if (errorRecuperacion) {
        console.error(
          "Error al solicitar recuperación:",
          errorRecuperacion
        );

        setError(
          "No fue posible procesar la solicitud. Inténtalo nuevamente."
        );

        return;
      }

      setMensaje(
        "Si existe una cuenta asociada a ese correo, recibirás instrucciones para restablecer tu contraseña."
      );
    } catch (error) {
      console.error("Error de recuperación:", error);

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
          aria-labelledby="titulo-recuperacion"
          style={{ textAlign: "center" }}
        >
          <p className="etiqueta-seccion">
            Recuperación de cuenta
          </p>

          <h1 id="titulo-recuperacion">
            ¿Olvidaste tu contraseña?
          </h1>

          <p className="texto-suave">
            Ingresa el correo electrónico asociado a tu cuenta
            y te enviaremos instrucciones para crear una nueva
            contraseña.
          </p>

          <form
            className="formulario"
            onSubmit={manejarEnvio}
          >
            <div className="campo-formulario">
              <label htmlFor="correo">
                Correo electrónico
                <span
                  className="campo-formulario__obligatorio"
                  aria-hidden="true"
                >
                  {" "}*
                </span>
              </label>

              <input
                type="email"
                id="correo"
                name="correo"
                autoComplete="email"
                placeholder="nombre@correo.com"
                value={correo}
                onChange={(event) =>
                  setCorreo(event.target.value)
                }
                required
              />
            </div>

            {mensaje && (
              <p
                className="texto-suave"
                role="status"
              >
                {mensaje}
              </p>
            )}

            {error && (
              <p
                className="campo-formulario__ayuda"
                role="alert"
              >
                {error}
              </p>
            )}

            <button
              className="boton boton--primario"
              type="submit"
              disabled={cargando}
              style={{
                width: "100%",
                justifyContent: "center",
              }}
            >
              {cargando
                ? "Enviando..."
                : "Enviar instrucciones"}
            </button>
          </form>

          <div style={{ marginTop: "24px" }}>
            <Link to="/login">
              Volver a iniciar sesión
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default RecuperarContrasena;