
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function RegistroEmpresaContacto() {
  const navigate = useNavigate();
  const location = useLocation();

  const datosEmpresa = location.state?.datosEmpresa;

  const [contacto, setContacto] = useState({
    nombre: "",
    apellido_paterno: "",
    apellido_materno: "",
    telefono: "",
    telefono_alternativo: "",
    correo: "",
  });

  const [error, setError] = useState("");

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setContacto((previos) => ({
      ...previos,
      [name]: value,
    }));
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    setError("");

    if (!datosEmpresa) {
      setError("No encontramos los datos de la empresa. Regresa al inicio del registro.");
      return;
    }

    if (!/^\d{10}$/.test(contacto.telefono)) {
      setError("El teléfono principal debe contener 10 dígitos.");
      return;
    }

    if (
      contacto.telefono_alternativo &&
      !/^\d{10}$/.test(contacto.telefono_alternativo)
    ) {
      setError("El teléfono alternativo debe contener 10 dígitos.");
      return;
    }

    navigate("/registro-empresa-contrasena", {
      state: {
        datosEmpresa,
        contacto,
      },
    });
  };

  if (!datosEmpresa) {
    return (
      <main id="principal">
        <div className="contenedor contenedor--medio">
          <section className="tarjeta">
            <h1>Información no disponible</h1>

            <p className="texto-suave">
              Primero necesitamos los datos de tu empresa.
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
              <span className="pasos__punto"></span>
            </div>
          </div>

          <p className="etiqueta-seccion">
            AMAC | REGISTRO DE EMPRESA
          </p>

          <h1>Persona de contacto</h1>

          <p className="texto-suave">
            Indica los datos de la persona responsable de administrar
            la cuenta y mantener comunicación con AMAC.
          </p>

          <form className="formulario" onSubmit={manejarEnvio}>

            <div className="grupo-campos">
              <h2>Datos personales</h2>

              <div className="rejilla-formulario">

                <div className="campo-formulario">
                  <label htmlFor="nombre">
                    Nombre(s)
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    value={contacto.nombre}
                    onChange={manejarCambio}
                    placeholder="Nombre(s)"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="apellido_paterno">
                    Apellido paterno
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="apellido_paterno"
                    name="apellido_paterno"
                    type="text"
                    value={contacto.apellido_paterno}
                    onChange={manejarCambio}
                    placeholder="Apellido paterno"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="apellido_materno">
                    Apellido materno
                  </label>

                  <input
                    id="apellido_materno"
                    name="apellido_materno"
                    type="text"
                    value={contacto.apellido_materno}
                    onChange={manejarCambio}
                    placeholder="Apellido materno"
                  />
                </div>

              </div>
            </div>

            <div className="grupo-campos">
              <h2>Medios de contacto</h2>

              <div className="rejilla-formulario">

                <div className="campo-formulario">
                  <label htmlFor="telefono">
                    Teléfono principal
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="telefono"
                    name="telefono"
                    type="tel"
                    value={contacto.telefono}
                    onChange={manejarCambio}
                    placeholder="10 dígitos"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="telefono_alternativo">
                    Teléfono alternativo
                  </label>

                  <input
                    id="telefono_alternativo"
                    name="telefono_alternativo"
                    type="tel"
                    value={contacto.telefono_alternativo}
                    onChange={manejarCambio}
                    placeholder="Opcional"
                    maxLength={10}
                    pattern="[0-9]{10}"
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="correo">
                    Correo electrónico
                  </label>

                  <input
                    id="correo"
                    name="correo"
                    type="email"
                    value={contacto.correo}
                    onChange={manejarCambio}
                    placeholder="contacto@empresa.com"
                  />

                  <small className="campo-formulario__ayuda">
                    Opcional. Puedes utilizar el correo empresarial
                    proporcionado en la pantalla anterior.
                  </small>
                </div>

              </div>
            </div>

            {error && (
              <p className="campo-formulario__ayuda" role="alert">
                {error}
              </p>
            )}

            {/* Botones de navegación */}
            <div className="fila fila--entre">
              <Link
                to="/registro-empresa"
                state={{ datosEmpresa }}
                className="boton boton--secundario"
              >
                ← Regresar
              </Link>

              <button
                type="submit"
                className="boton boton--primario"
              >
                Siguiente →
              </button>
            </div>

          </form>
        </section>
      </div>
    </main>
  );
}

export default RegistroEmpresaContacto;
