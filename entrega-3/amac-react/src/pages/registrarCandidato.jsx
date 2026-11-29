
import { useNavigate } from "react-router-dom";
import { useRegistro } from "../context/RegistroContext";

function RegistroCandidato() {
  const navigate = useNavigate();
  const { datosCandidato, actualizarDatos } = useRegistro();

  function manejarEnvio(event) {
    event.preventDefault();

    const datos = new FormData(event.target);
    const nuevosDatos = Object.fromEntries(datos.entries());

    actualizarDatos(nuevosDatos);
    navigate("/registro-candidato-experiencia");
  }

  return (
    <main id="principal">
      <div className="contenedor contenedor--medio">
        <section className="tarjeta" aria-labelledby="titulo-registro">

          {/* Indicador de avance: etapa 1 de 3 */}
          <div className="pasos">
            <div className="pasos__puntos" aria-hidden="true">
              <span className="pasos__punto pasos__punto--activo"></span>
              <span className="pasos__punto"></span>
              <span className="pasos__punto"></span>
            </div>
          </div>

          <p className="etiqueta-seccion">Cuenta de candidato</p>

          <h1 id="titulo-registro">
            Crear cuenta como trabajador
          </h1>

          <p className="texto-suave">
            Los campos con{" "}
            <span className="campo-formulario__obligatorio" aria-hidden="true">
              *
            </span>
            <span className="solo-lector">asterisco</span> son obligatorios.
          </p>

          <form className="formulario" onSubmit={manejarEnvio}>

            {/* Datos de contacto */}
            <fieldset className="grupo-campos">
              <legend>¿Cómo contactarte?</legend>

              <div className="rejilla-formulario">

                <div className="campo-formulario">
                  <label htmlFor="correo">
                    Correo electrónico{" "}
                    <span className="campo-formulario__obligatorio" aria-hidden="true">
                      *
                    </span>
                  </label>

                  <input
                    type="email"
                    id="correo"
                    name="correo"
                    autoComplete="email"
                    value={datosCandidato.correo}
                    onChange={(event) =>
                      actualizarDatos({ correo: event.target.value })
                    }
                    required
                  />

                  <p className="campo-formulario__ayuda" id="correo-ayuda">
                    Ejemplo: nombre@correo.com
                  </p>
                </div>

                <div className="campo-formulario">
                  <label htmlFor="celular">Número de celular</label>

                  <input
                    type="tel"
                    id="celular"
                    name="celular"
                    autoComplete="tel"
                    inputMode="numeric"
                    value={datosCandidato.celular}
                    onChange={(event) =>
                      actualizarDatos({ celular: event.target.value })
                    }
                  />

                  <p className="campo-formulario__ayuda" id="celular-ayuda">
                    10 dígitos
                  </p>
                </div>

              </div>
            </fieldset>

            {/* Datos personales */}
            <fieldset className="grupo-campos">
              <legend>Datos personales</legend>

              <div className="rejilla-formulario">

                <div className="campo-formulario">
                  <label htmlFor="nombres">
                    Nombre(s){" "}
                    <span className="campo-formulario__obligatorio" aria-hidden="true">
                      *
                    </span>
                  </label>

                  <input
                    type="text"
                    id="nombres"
                    name="nombres"
                    autoComplete="given-name"
                    value={datosCandidato.nombres}
                    onChange={(event) =>
                      actualizarDatos({ nombres: event.target.value })
                    }
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="apellido-paterno">
                    Apellido paterno{" "}
                    <span className="campo-formulario__obligatorio" aria-hidden="true">
                      *
                    </span>
                  </label>

                  <input
                    type="text"
                    id="apellido-paterno"
                    name="apellido-paterno"
                    autoComplete="family-name"
                    value={datosCandidato["apellido-paterno"]}
                    onChange={(event) =>
                      actualizarDatos({ "apellido-paterno": event.target.value })
                    }
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="apellido-materno">
                    Apellido materno
                  </label>

                  <input
                    type="text"
                    id="apellido-materno"
                    name="apellido-materno"
                    value={datosCandidato["apellido-materno"]}
                    onChange={(event) =>
                      actualizarDatos({ "apellido-materno": event.target.value })
                    }
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="edad">
                    Edad{" "}
                    <span className="campo-formulario__obligatorio" aria-hidden="true">
                      *
                    </span>
                  </label>

                  <input
                    type="number"
                    id="edad"
                    name="edad"
                    min="18"
                    max="110"
                    inputMode="numeric"
                    value={datosCandidato.edad}
                    onChange={(event) =>
                      actualizarDatos({ edad: event.target.value })
                    }
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="sexo">
                    Sexo{" "}
                    <span className="campo-formulario__obligatorio" aria-hidden="true">
                      *
                    </span>
                  </label>

                  <select
                    id="sexo"
                    name="sexo"
                    value={datosCandidato.sexo}
                    onChange={(event) =>
                      actualizarDatos({ sexo: event.target.value })
                    }
                    required
                  >
                    <option value="">Selecciona una opción</option>
                    <option value="Mujer">Mujer</option>
                    <option value="Hombre">Hombre</option>
                    <option value="Prefiero no decirlo">
                      Prefiero no decirlo
                    </option>
                  </select>
                </div>

                <div className="campo-formulario">
                  <label htmlFor="calle">
                    Calle y número{" "}
                    <span className="campo-formulario__obligatorio" aria-hidden="true">
                      *
                    </span>
                  </label>

                  <input
                    type="text"
                    id="calle"
                    name="calle"
                    autoComplete="street-address"
                    value={datosCandidato.calle}
                    onChange={(event) =>
                      actualizarDatos({ calle: event.target.value })
                    }
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="colonia">
                    Colonia{" "}
                    <span className="campo-formulario__obligatorio" aria-hidden="true">
                      *
                    </span>
                  </label>

                  <input
                    type="text"
                    id="colonia"
                    name="colonia"
                    autoComplete="address-level3"
                    value={datosCandidato.colonia}
                    onChange={(event) =>
                      actualizarDatos({ colonia: event.target.value })
                    }
                    required
                  />
                </div>

              </div>
            </fieldset>

            {/* Botón para continuar */}
            <div className="fila fila--fin">
              <button className="boton boton--primario" type="submit">
                Siguiente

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
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>

          </form>
        </section>
      </div>
    </main>
  );
}

export default RegistroCandidato;
