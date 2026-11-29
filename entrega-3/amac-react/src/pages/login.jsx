
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();

  const {
    iniciarSesion,
    obtenerPerfilUsuario,
    cerrarSesion,
  } = useAuth();

  const [tipoCuenta, setTipoCuenta] = useState("trabajador");
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  // Cambiar el registro según el tipo de cuenta seleccionado
  const rutaRegistro =
    tipoCuenta === "trabajador"
      ? "/registro-candidato"
      : "/registro-empresa";

  const textoRegistro =
    tipoCuenta === "trabajador"
      ? "Crear cuenta como trabajador"
      : "Crear cuenta como empresa";

  async function manejarEnvio(event) {
    event.preventDefault();
    setError("");
    setCargando(true);

    try {
      const { data, error: errorLogin } = await iniciarSesion(
        correo.trim(),
        contrasena
      );

      if (errorLogin) {
        console.error("Error al iniciar sesión:", errorLogin);

        if (
          errorLogin.message.toLowerCase().includes("email not confirmed")
        ) {
          setError(
            "Tu correo electrónico todavía no ha sido confirmado. Revisa tu bandeja de entrada."
          );
        } else {
          setError(
            "No pudimos iniciar sesión. Verifica tu correo y contraseña."
          );
        }

        return;
      }

      if (!data?.user) {
        setError("No se pudo identificar tu cuenta.");
        return;
      }

      const { data: perfilUsuario, error: errorPerfil } =
        await obtenerPerfilUsuario(data.user.id);

      if (errorPerfil || !perfilUsuario) {
        await cerrarSesion();

        setError(
          "No encontramos tu perfil. Contacta al administrador."
        );

        return;
      }

      const rolEsperado =
        tipoCuenta === "trabajador" ? "candidato" : "empresa";

      if (perfilUsuario.rol !== rolEsperado) {
        await cerrarSesion();

        setError(
          tipoCuenta === "trabajador"
            ? "Esta cuenta no está registrada como trabajador. Selecciona Empresa si corresponde."
            : "Esta cuenta no está registrada como empresa. Selecciona Trabajador si corresponde."
        );

        return;
      }

      if (perfilUsuario.rol === "candidato") {
        navigate("/");
      } else if (perfilUsuario.rol === "empresa") {
        navigate("/panel-empresa");
      }

    } catch (error) {
      console.error("Error de inicio de sesión:", error);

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
          aria-labelledby="titulo-login"
          style={{ textAlign: "center" }}
        >
          <p className="etiqueta-seccion">
            Bienvenido a AMAC
          </p>

          <h1 id="titulo-login">
            Iniciar sesión
          </h1>

          <p className="texto-suave">
            Accede a tu cuenta para continuar.
          </p>

          <form className="formulario" onSubmit={manejarEnvio}>
            <fieldset className="grupo-campos">
              <legend style={{ textAlign: "center" }}>
                Tipo de cuenta
              </legend>

              <div className="campo-formulario">
                <label htmlFor="tipoCuenta">
                  ¿Cómo deseas ingresar?
                </label>

                <select
                  id="tipoCuenta"
                  name="tipoCuenta"
                  value={tipoCuenta}
                  onChange={(event) => {
                    setTipoCuenta(event.target.value);
                    setError("");
                  }}
                  style={{ textAlign: "center" }}
                >
                  <option value="trabajador">
                    Trabajador
                  </option>

                  <option value="empresa">
                    Empresa
                  </option>
                </select>
              </div>
            </fieldset>

            <fieldset className="grupo-campos">
              <legend style={{ textAlign: "center" }}>
                Datos de acceso
              </legend>

              <div className="rejilla-formulario">
                <div
                  className="campo-formulario"
                  style={{ textAlign: "center" }}
                >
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
                    value={correo}
                    onChange={(event) =>
                      setCorreo(event.target.value)
                    }
                    placeholder="nombre@correo.com"
                    required
                  />
                </div>

                <div
                  className="campo-formulario"
                  style={{ textAlign: "center" }}
                >
                  <label htmlFor="contrasena">
                    Contraseña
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
                    autoComplete="current-password"
                    value={contrasena}
                    onChange={(event) =>
                      setContrasena(event.target.value)
                    }
                    required
                  />

                  <button
                    type="button"
                    className="boton boton--secundario"
                    onClick={() =>
                      setMostrarContrasena(!mostrarContrasena)
                    }
                  >
                    {mostrarContrasena
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"}
                  </button>
                </div>
              </div>
            </fieldset>

            <button
              className="boton boton--primario"
              type="submit"
              disabled={cargando}
              style={{
                width: "100%",
                justifyContent: "center",
              }}
            >
              {cargando ? "Verificando..." : "Iniciar sesión"}
            </button>
          </form>

          {/* Enlace para recuperar la contraseña */}
            <div style={{ textAlign: "center" }}>
              <Link to="/recuperar-contrasena">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            {error && (
              <p
                className="campo-formulario__ayuda"
                role="alert"
                style={{ textAlign: "center" }}
              >
                {error}
              </p>
            )}

          <div
            style={{
              textAlign: "center",
              marginTop: "24px",
              borderTop: "1px solid #e5e5e5",
              paddingTop: "18px",
            }}
          >
            <p className="texto-suave">
              ¿Todavía no tienes una cuenta?
            </p>

            <Link to={rutaRegistro}>
              {textoRegistro}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Login;
