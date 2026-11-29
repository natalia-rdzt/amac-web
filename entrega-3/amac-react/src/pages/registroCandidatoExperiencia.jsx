
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRegistro } from "../context/RegistroContext";

function RegistroCandidatoExperiencia() {
  const navigate = useNavigate();

  const {
    datosCandidato,
    actualizarDatos,
    curriculum,
    setCurriculum,
  } = useRegistro();

  const [nombreArchivo, setNombreArchivo] = useState(
    curriculum?.name || ""
  );

  function manejarArchivo(event) {
    const archivo = event.target.files[0];

    if (archivo) {
      setCurriculum(archivo);
      setNombreArchivo(archivo.name);
    } else {
      setCurriculum(null);
      setNombreArchivo("");
    }
  }

  function regresar() {
    navigate("/registro-candidato");
  }

  function manejarEnvio(event) {
    event.preventDefault();

    const datos = new FormData(event.target);
    const nuevosDatos = Object.fromEntries(datos.entries());

    actualizarDatos(nuevosDatos);

    navigate("/registro-candidato-contrasena");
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

            {/* Información de experiencia laboral */}
            <fieldset className="grupo-campos">
              <legend>Experiencia laboral</legend>

              <div className="rejilla-formulario">

                <div className="campo-formulario">
                  <label htmlFor="estudios">
                    Máximo nivel de estudios
                  </label>

                  <select
                    id="estudios"
                    name="estudios"
                    value={datosCandidato.estudios}
                    onChange={(event) =>
                      actualizarDatos({ estudios: event.target.value })
                    }
                  >
                    <option value="">Selecciona una opción</option>
                    <option value="Primaria">Primaria</option>
                    <option value="Secundaria">Secundaria</option>
                    <option value="Preparatoria">Preparatoria</option>
                    <option value="Licenciatura">Licenciatura</option>
                    <option value="Posgrado">Posgrado</option>
                  </select>
                </div>

                <div className="campo-formulario">
                  <label htmlFor="experiencia">
                    Último empleo o actividad
                  </label>

                  <input
                    type="text"
                    id="experiencia"
                    name="experiencia"
                    value={datosCandidato.experiencia}
                    onChange={(event) =>
                      actualizarDatos({ experiencia: event.target.value })
                    }
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="habilidades">
                    Habilidades
                  </label>

                  <input
                    type="text"
                    id="habilidades"
                    name="habilidades"
                    aria-describedby="habilidades-ayuda"
                    value={datosCandidato.habilidades}
                    onChange={(event) =>
                      actualizarDatos({ habilidades: event.target.value })
                    }
                  />

                  <p
                    className="campo-formulario__ayuda"
                    id="habilidades-ayuda"
                  >
                    Por ejemplo: atención al cliente
                  </p>
                </div>

                <div className="campo-formulario">
                  <label htmlFor="curriculum">
                    Currículum (opcional)
                  </label>

                  <div className="campo-archivo">
                    <input
                      type="file"
                      id="curriculum"
                      name="curriculum"
                      accept=".pdf,application/pdf"
                      className="solo-lector"
                      onChange={manejarArchivo}
                    />

                    <label
                      className="boton boton--secundario"
                      htmlFor="curriculum"
                      style={{
                        width: "100%",
                        boxSizing: "border-box",
                        justifyContent: "center",
                      }}
                    >
                      Elegir archivo
                    </label>

                    <span
                      className="campo-formulario__ayuda"
                      id="curriculum-nombre"
                      aria-live="polite"
                    >
                      {nombreArchivo}
                    </span>
                  </div>
                </div>

              </div>
            </fieldset>

            {/* Botones de navegación */}
            <div className="fila fila--entre">

              <button
                className="boton boton--secundario"
                type="button"
                onClick={regresar}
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
              >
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

export default RegistroCandidatoExperiencia;
