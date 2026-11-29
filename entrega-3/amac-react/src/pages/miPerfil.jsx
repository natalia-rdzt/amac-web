
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

function MiPerfil() {
  const navigate = useNavigate();

  const {
    usuario,
    perfil,
    cargando,
    obtenerPerfil,
    cerrarSesion,
  } = useAuth();

  const [datos, setDatos] = useState({
    nombre: "",
    apellido_paterno: "",
    apellido_materno: "",
    telefono: "",
    edad: "",
    sexo: "",
    calle: "",
    colonia: "",
    estudios: "",
    experiencia: "",
    habilidades: "",
  });

  const [archivoCurriculum, setArchivoCurriculum] = useState(null);
  const [subiendoCurriculum, setSubiendoCurriculum] = useState(false);
  const [consultandoCurriculum, setConsultandoCurriculum] = useState(false);

  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  // Verificar que exista una sesión de candidato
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

  // Cargar los datos actuales del perfil
  useEffect(() => {
    if (!perfil) return;

    setDatos({
      nombre: perfil.nombre || "",
      apellido_paterno: perfil.apellido_paterno || "",
      apellido_materno: perfil.apellido_materno || "",
      telefono: perfil.telefono || "",
      edad: perfil.edad ?? "",
      sexo: perfil.sexo || "",
      calle: perfil.calle || "",
      colonia: perfil.colonia || "",
      estudios: perfil.estudios || "",
      experiencia: perfil.experiencia || "",
      habilidades: perfil.habilidades || "",
    });
  }, [perfil]);

  // Actualizar los campos del formulario
  function manejarCambio(event) {
    const { name, value } = event.target;

    setDatos((datosAnteriores) => ({
      ...datosAnteriores,
      [name]: value,
    }));
  }

  // Seleccionar un currículum PDF
  function manejarSeleccionCurriculum(event) {
    const archivo = event.target.files[0];

    setMensaje("");
    setError("");

    if (!archivo) {
      setArchivoCurriculum(null);
      return;
    }

    if (!archivo.name.toLowerCase().endsWith(".pdf")) {
      setError("El currículum debe estar en formato PDF.");
      setArchivoCurriculum(null);
      event.target.value = "";
      return;
    }

    if (archivo.type && archivo.type !== "application/pdf") {
      setError("Selecciona un archivo PDF válido.");
      setArchivoCurriculum(null);
      event.target.value = "";
      return;
    }

    setArchivoCurriculum(archivo);
  }

  // Subir o reemplazar el currículum en Supabase Storage
  async function manejarSubirCurriculum() {
    if (!archivoCurriculum) {
      setError("Primero selecciona un archivo PDF.");
      return;
    }

    setSubiendoCurriculum(true);
    setMensaje("");
    setError("");

    try {
      const rutaArchivo = `${usuario.id}/curriculum.pdf`;

      const { error: errorSubida } = await supabase.storage
        .from("curriculums")
        .upload(rutaArchivo, archivoCurriculum, {
          upsert: true,
          contentType: "application/pdf",
        });

      if (errorSubida) {
        console.error(
          "Error al subir el currículum:",
          errorSubida.message
        );

        setError(
          "No fue posible subir tu currículum. Inténtalo nuevamente."
        );
        return;
      }

      // Guardar la ruta del archivo en el perfil
      const { error: errorActualizacion } = await supabase
        .from("perfiles")
        .update({
          curriculum_url: rutaArchivo,
        })
        .eq("id", usuario.id);

      if (errorActualizacion) {
        console.error(
          "Error al guardar la ruta del currículum:",
          errorActualizacion.message
        );

        setError(
          "El archivo se subió, pero no fue posible actualizar la información de tu perfil. Inténtalo nuevamente."
        );
        return;
      }

      // Actualizar los datos del perfil
      const { error: errorPerfil } = await obtenerPerfil(usuario.id);

      if (errorPerfil) {
        setError(
          "El currículum se subió, pero no pudimos actualizar la información mostrada. Recarga la página."
        );
        return;
      }

      setArchivoCurriculum(null);

      const selector = document.getElementById("curriculum");

      if (selector) {
        selector.value = "";
      }

      setMensaje("¡Tu currículum se subió correctamente!");
    } catch (error) {
      console.error("Error al subir el currículum:", error);

      setError(
        "Ocurrió un problema al subir tu currículum. Inténtalo nuevamente."
      );
    } finally {
      setSubiendoCurriculum(false);
    }
  }

  // Consultar el currículum almacenado
  async function manejarConsultarCurriculum() {
    if (!perfil.curriculum_url) {
      setError("Todavía no tienes un currículum registrado.");
      return;
    }

    setConsultandoCurriculum(true);
    setMensaje("");
    setError("");

    try {
      const { data, error: errorUrl } = await supabase.storage
        .from("curriculums")
        .createSignedUrl(perfil.curriculum_url, 300);

      if (errorUrl) {
        console.error(
          "Error al generar el enlace del currículum:",
          errorUrl.message
        );

        setError(
          "No fue posible consultar tu currículum. Inténtalo nuevamente."
        );
        return;
      }

      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Error al consultar el currículum:", error);

      setError("Ocurrió un problema al consultar tu currículum.");
    } finally {
      setConsultandoCurriculum(false);
    }
  }

  // Guardar cambios en Supabase
  async function manejarEnvio(event) {
    event.preventDefault();

    setGuardando(true);
    setMensaje("");
    setError("");

    try {
      const datosActualizados = {
        ...datos,
        edad: datos.edad === "" ? null : Number(datos.edad),
      };

      const { error: errorActualizacion } = await supabase
        .from("perfiles")
        .update(datosActualizados)
        .eq("id", usuario.id);

      if (errorActualizacion) {
        console.error(
          "Error al actualizar el perfil:",
          errorActualizacion.message
        );

        setError(
          "No fue posible guardar los cambios. Inténtalo nuevamente."
        );
        return;
      }

      const { error: errorPerfil } = await obtenerPerfil(usuario.id);

      if (errorPerfil) {
        setError(
          "Los datos se guardaron, pero no pudimos actualizar la información mostrada. Recarga la página."
        );
        return;
      }

      setMensaje("¡Tu información se actualizó correctamente!");
    } catch (error) {
      console.error("Error al guardar el perfil:", error);

      setError(
        "Ocurrió un problema al guardar tu información. Inténtalo nuevamente."
      );
    } finally {
      setGuardando(false);
    }
  }

  // Cerrar sesión
  async function manejarCerrarSesion() {
    setError("");

    const { error } = await cerrarSesion();

    if (error) {
      console.error("Error al cerrar sesión:", error.message);
      setError("No fue posible cerrar sesión. Inténtalo nuevamente.");
      return;
    }

    navigate("/");
  }

  if (cargando || !perfil) {
    return (
      <main id="principal" className="contenedor">
        <p>Cargando información del perfil...</p>
      </main>
    );
  }

  return (
    <main id="principal" className="contenedor">
      <section className="formulario">

        {/* ENCABEZADO */}
        <div>
          <p className="etiqueta-seccion">
            AMAC | PERFIL DEL CANDIDATO
          </p>

          <h1>Mi perfil</h1>

          <p className="texto-suave">
            Consulta y actualiza tu información personal y profesional.
          </p>

          <p className="texto-suave">
            <strong>Correo de inicio de sesión:</strong> {usuario.email}
          </p>
        </div>

        <form onSubmit={manejarEnvio} className="formulario">

          {/* INFORMACIÓN PERSONAL */}
          <fieldset className="grupo-campos">
            <legend>Información personal</legend>

            <div className="rejilla-formulario">

              <div className="campo-formulario">
                <label htmlFor="nombre">Nombre(s)</label>
                <input
                  id="nombre"
                  name="nombre"
                  type="text"
                  value={datos.nombre}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="apellido_paterno">
                  Apellido paterno
                </label>
                <input
                  id="apellido_paterno"
                  name="apellido_paterno"
                  type="text"
                  value={datos.apellido_paterno}
                  onChange={manejarCambio}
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
                  value={datos.apellido_materno}
                  onChange={manejarCambio}
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="telefono">Teléfono</label>
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  value={datos.telefono}
                  onChange={manejarCambio}
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="edad">Edad</label>
                <input
                  id="edad"
                  name="edad"
                  type="number"
                  min="18"
                  value={datos.edad}
                  onChange={manejarCambio}
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="sexo">Sexo</label>
                <input
                  id="sexo"
                  name="sexo"
                  type="text"
                  value={datos.sexo}
                  onChange={manejarCambio}
                />
              </div>

            </div>
          </fieldset>

          {/* DIRECCIÓN */}
          <fieldset className="grupo-campos">
            <legend>Dirección</legend>

            <div className="rejilla-formulario">

              <div className="campo-formulario">
                <label htmlFor="calle">Calle y número</label>
                <input
                  id="calle"
                  name="calle"
                  type="text"
                  value={datos.calle}
                  onChange={manejarCambio}
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="colonia">Colonia</label>
                <input
                  id="colonia"
                  name="colonia"
                  type="text"
                  value={datos.colonia}
                  onChange={manejarCambio}
                />
              </div>

            </div>
          </fieldset>

          {/* INFORMACIÓN PROFESIONAL */}
          <fieldset className="grupo-campos">
            <legend>Información profesional</legend>

            <div className="campo-formulario">
              <label htmlFor="estudios">Estudios</label>
              <textarea
                id="estudios"
                name="estudios"
                value={datos.estudios}
                onChange={manejarCambio}
                rows="3"
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="experiencia">
                Experiencia laboral
              </label>
              <textarea
                id="experiencia"
                name="experiencia"
                value={datos.experiencia}
                onChange={manejarCambio}
                rows="4"
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="habilidades">Habilidades</label>
              <textarea
                id="habilidades"
                name="habilidades"
                value={datos.habilidades}
                onChange={manejarCambio}
                rows="3"
              />
            </div>
          </fieldset>

          {/* CURRÍCULUM */}
          <fieldset className="grupo-campos">
            <legend>Mi currículum</legend>

            <p className="texto-suave">
              Adjunta tu currículum en formato PDF para que las empresas
              puedan consultar tu trayectoria profesional.
            </p>

            {perfil.curriculum_url ? (
              <p className="aviso-exito">
                Ya tienes un currículum registrado.
              </p>
            ) : (
              <p className="texto-suave">
                Todavía no has subido tu currículum.
              </p>
            )}

            {perfil.curriculum_url && (
              <div className="campo-formulario">
                <button
                  type="button"
                  className="boton boton--secundario"
                  onClick={manejarConsultarCurriculum}
                  disabled={consultandoCurriculum}
                >
                  {consultandoCurriculum
                    ? "Abriendo currículum..."
                    : "Consultar currículum"}
                </button>
              </div>
            )}

            <div className="campo-formulario campo-archivo">
              <label htmlFor="curriculum">
                {perfil.curriculum_url
                  ? "Seleccionar un nuevo currículum (PDF)"
                  : "Subir currículum (PDF)"}
              </label>

              <input
                id="curriculum"
                type="file"
                accept=".pdf,application/pdf"
                onChange={manejarSeleccionCurriculum}
              />

              <p className="campo-formulario__ayuda">
                El archivo debe estar en formato PDF.
              </p>
            </div>

            {archivoCurriculum && (
              <p className="texto-suave">
                Archivo seleccionado: {archivoCurriculum.name}
              </p>
            )}

            <button
              type="button"
              className="boton boton--secundario"
              onClick={manejarSubirCurriculum}
              disabled={!archivoCurriculum || subiendoCurriculum}
            >
              {subiendoCurriculum
                ? "Subiendo currículum..."
                : perfil.curriculum_url
                  ? "Reemplazar currículum"
                  : "Subir currículum"}
            </button>
          </fieldset>

          {/* MENSAJES */}
          {mensaje && (
            <p className="aviso-exito" role="status">
              {mensaje}
            </p>
          )}

          {error && (
            <p className="mensaje-error" role="alert">
              {error}
            </p>
          )}

          {/* BOTONES PRINCIPALES */}
          <div className="grupo-botones">
            <button
              type="submit"
              className="boton"
              disabled={guardando}
            >
              {guardando ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>

        </form>

        {/* CERRAR SESIÓN */}
        <div>
          <button
            type="button"
            className="boton boton--secundario"
            onClick={manejarCerrarSesion}
          >
            Cerrar sesión
          </button>
        </div>

      </section>
    </main>
  );
}

export default MiPerfil;
