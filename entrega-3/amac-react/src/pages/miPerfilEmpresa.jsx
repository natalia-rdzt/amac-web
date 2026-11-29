
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

function MiPerfilEmpresa() {
  const navigate = useNavigate();

  const {
    perfil,
    usuario,
    cargando,
    obtenerPerfil,
    cerrarSesion,
  } = useAuth();

  const [datos, setDatos] = useState({});
  const [logoArchivo, setLogoArchivo] = useState(null);
  const [bannerArchivo, setBannerArchivo] = useState(null);

  const [logoPreview, setLogoPreview] = useState("");
  const [bannerPreview, setBannerPreview] = useState("");

  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  // Cargar los datos de la empresa
  useEffect(() => {
    if (!perfil) return;

    setDatos({
      nombre_empresa: perfil.nombre_empresa || "",
      giro: perfil.giro || "",
      tipo_persona: perfil.tipo_persona || "",
      rfc: perfil.rfc || "",
      telefono_empresa: perfil.telefono_empresa || "",
      nombre: perfil.nombre || "",
      apellido_paterno: perfil.apellido_paterno || "",
      apellido_materno: perfil.apellido_materno || "",
      telefono: perfil.telefono || "",
      telefono_alternativo: perfil.telefono_alternativo || "",
      correo_contacto: perfil.correo_contacto || "",
      pais: perfil.pais || "México",
      estado: perfil.estado || "",
      municipio: perfil.municipio || "",
      codigo_postal: perfil.codigo_postal || "",
      colonia: perfil.colonia || "",
      calle: perfil.calle || "",
      numero_exterior: perfil.numero_exterior || "",
      numero_interior: perfil.numero_interior || "",
    });

    setLogoPreview(perfil.logo_url || "");
    setBannerPreview(perfil.banner_url || "");
  }, [perfil]);

  // Comprobar acceso
  useEffect(() => {
    if (cargando) return;

    if (!usuario) {
      navigate("/login");
      return;
    }

    if (perfil && perfil.rol !== "empresa") {
      navigate("/mi-perfil");
    }
  }, [usuario, perfil, cargando, navigate]);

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

  // Actualizar los campos del formulario
  function manejarCambio(e) {
    const { name, value } = e.target;

    setDatos((previos) => ({
      ...previos,
      [name]: value,
    }));
  }

  // Formatear RFC
  function manejarRFC(e) {
    setDatos((previos) => ({
      ...previos,
      rfc: e.target.value.toUpperCase().replace(/\s/g, ""),
    }));
  }

  // Validar y mostrar vista previa de imágenes
  function manejarArchivo(e, tipo) {
    const archivo = e.target.files[0];

    setError("");
    setMensaje("");

    if (!archivo) return;

    const formatosPermitidos = [
      "image/png",
      "image/jpeg",
      "image/webp",
    ];

    if (!formatosPermitidos.includes(archivo.type)) {
      setError("El archivo debe ser PNG, JPG o WEBP.");
      e.target.value = "";
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setError("La imagen no debe superar los 5 MB.");
      e.target.value = "";
      return;
    }

    const vistaPrevia = URL.createObjectURL(archivo);

    if (tipo === "logo") {
      setLogoArchivo(archivo);
      setLogoPreview(vistaPrevia);
    } else {
      setBannerArchivo(archivo);
      setBannerPreview(vistaPrevia);
    }
  }

  // Subir una imagen a Supabase Storage
  async function subirImagen(archivo, tipo) {
    if (!archivo) return null;

    const extensiones = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/webp": "webp",
    };

    const extension = extensiones[archivo.type];

    const nombreArchivo =
      `${tipo}-${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;

    const ruta = `${usuario.id}/${nombreArchivo}`;

    const { error: errorSubida } = await supabase.storage
      .from("logos-empresas")
      .upload(ruta, archivo, {
        cacheControl: "3600",
        contentType: archivo.type,
        upsert: false,
      });

    if (errorSubida) throw errorSubida;

    const { data } = supabase.storage
      .from("logos-empresas")
      .getPublicUrl(ruta);

    return {
      ruta,
      url: data.publicUrl,
    };
  }

  // Guardar información empresarial e imágenes
  async function guardarPerfil(e) {
    e.preventDefault();

    setError("");
    setMensaje("");

    const rfc = (datos.rfc || "").trim().toUpperCase();

    const rfcMoral = /^[A-ZÑ&]{3}\d{6}[A-Z0-9]{3}$/;
    const rfcFisica = /^[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}$/;

    if (
      datos.tipo_persona === "moral" &&
      !rfcMoral.test(rfc)
    ) {
      setError("El RFC de una persona moral debe tener 12 caracteres.");
      return;
    }

    if (
      datos.tipo_persona === "fisica" &&
      !rfcFisica.test(rfc)
    ) {
      setError("El RFC de una persona física debe tener 13 caracteres.");
      return;
    }

    if (!/^\d{10}$/.test(datos.telefono_empresa || "")) {
      setError("El teléfono empresarial debe tener 10 dígitos.");
      return;
    }

    if (!/^\d{10}$/.test(datos.telefono || "")) {
      setError("El teléfono de contacto debe tener 10 dígitos.");
      return;
    }

    if (
      datos.telefono_alternativo &&
      !/^\d{10}$/.test(datos.telefono_alternativo)
    ) {
      setError("El teléfono alternativo debe tener 10 dígitos.");
      return;
    }

    if (!/^\d{5}$/.test(datos.codigo_postal || "")) {
      setError("El código postal debe tener 5 dígitos.");
      return;
    }

    setGuardando(true);

    const archivosSubidos = [];

    try {
      const actualizaciones = {
        nombre_empresa: datos.nombre_empresa.trim(),
        giro: datos.giro.trim(),
        tipo_persona: datos.tipo_persona,
        rfc,
        telefono_empresa: datos.telefono_empresa,
        nombre: datos.nombre.trim(),
        apellido_paterno: datos.apellido_paterno.trim(),
        apellido_materno: datos.apellido_materno.trim(),
        telefono: datos.telefono,
        telefono_alternativo: datos.telefono_alternativo,
        correo_contacto: datos.correo_contacto.trim(),
        pais: datos.pais,
        estado: datos.estado.trim(),
        municipio: datos.municipio.trim(),
        codigo_postal: datos.codigo_postal,
        colonia: datos.colonia.trim(),
        calle: datos.calle.trim(),
        numero_exterior: datos.numero_exterior.trim(),
        numero_interior: datos.numero_interior.trim(),
      };

      // Subir logo si se seleccionó uno nuevo
      if (logoArchivo) {
        const resultado = await subirImagen(logoArchivo, "logo");

        archivosSubidos.push(resultado.ruta);
        actualizaciones.logo_url = resultado.url;
      }

      // Subir banner si se seleccionó uno nuevo
      if (bannerArchivo) {
        const resultado = await subirImagen(bannerArchivo, "banner");

        archivosSubidos.push(resultado.ruta);
        actualizaciones.banner_url = resultado.url;
      }

      // Actualizar el perfil de la empresa
      const { error: errorActualizacion } = await supabase
        .from("perfiles")
        .update(actualizaciones)
        .eq("id", usuario.id);

      if (errorActualizacion) {
        throw errorActualizacion;
      }

      // Actualizar los datos del contexto
      const { error: errorPerfil } = await obtenerPerfil(usuario.id);

      if (errorPerfil) {
        setError(
          "Los datos se guardaron, pero no pudimos actualizar la información mostrada. Recarga la página."
        );
        return;
      }

      setLogoArchivo(null);
      setBannerArchivo(null);

      setMensaje("¡Tu perfil empresarial se actualizó correctamente!");

    } catch (errorOperacion) {
      // Eliminar archivos nuevos si falla la actualización
      if (archivosSubidos.length > 0) {
        await supabase.storage
          .from("logos-empresas")
          .remove(archivosSubidos);
      }

      console.error("Error al actualizar perfil:", errorOperacion);

      setError(
        errorOperacion.message ||
        "No fue posible actualizar tu perfil. Inténtalo nuevamente."
      );
    } finally {
      setGuardando(false);
    }
  }

  if (cargando || !perfil || perfil.rol !== "empresa") {
    return (
      <main id="principal" className="contenedor">
        <p>Cargando perfil empresarial...</p>
      </main>
    );
  }

  return (
    <main id="principal" className="contenedor">
      <section className="formulario">

        {/* ENCABEZADO */}
        <div>
          <p className="etiqueta-seccion">
            AMAC | PERFIL EMPRESARIAL
          </p>

          <h1>Mi perfil de empresa</h1>

          <p className="texto-suave">
            Consulta y actualiza la información de tu empresa,
            sus datos de contacto y sus imágenes.
          </p>

          <p className="texto-suave">
            <strong>Correo de inicio de sesión:</strong> {usuario.email}
          </p>
        </div>

        <form onSubmit={guardarPerfil} className="formulario">

          {/* INFORMACIÓN EMPRESARIAL */}
          <fieldset className="grupo-campos">
            <legend>Información de la empresa</legend>

            <div className="rejilla-formulario">

              <div className="campo-formulario">
                <label htmlFor="nombre_empresa">
                  Nombre de la empresa *
                </label>
                <input
                  id="nombre_empresa"
                  name="nombre_empresa"
                  value={datos.nombre_empresa || ""}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="giro">Giro de la empresa *</label>
                <input
                  id="giro"
                  name="giro"
                  value={datos.giro || ""}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="tipo_persona">Tipo de persona *</label>
                <select
                  id="tipo_persona"
                  name="tipo_persona"
                  value={datos.tipo_persona || ""}
                  onChange={manejarCambio}
                  required
                >
                  <option value="">Selecciona una opción</option>
                  <option value="moral">Persona moral</option>
                  <option value="fisica">Persona física</option>
                </select>
              </div>

              <div className="campo-formulario">
                <label htmlFor="rfc">RFC *</label>
                <input
                  id="rfc"
                  name="rfc"
                  value={datos.rfc || ""}
                  onChange={manejarRFC}
                  maxLength={13}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="telefono_empresa">
                  Teléfono empresarial *
                </label>
                <input
                  id="telefono_empresa"
                  name="telefono_empresa"
                  type="tel"
                  value={datos.telefono_empresa || ""}
                  onChange={manejarCambio}
                  maxLength={10}
                  required
                />
              </div>

            </div>
          </fieldset>

          {/* DATOS DE CONTACTO */}
          <fieldset className="grupo-campos">
            <legend>Datos de contacto</legend>

            <div className="rejilla-formulario">

              <div className="campo-formulario">
                <label htmlFor="nombre">Nombre *</label>
                <input
                  id="nombre"
                  name="nombre"
                  value={datos.nombre || ""}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="apellido_paterno">
                  Apellido paterno *
                </label>
                <input
                  id="apellido_paterno"
                  name="apellido_paterno"
                  value={datos.apellido_paterno || ""}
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
                  value={datos.apellido_materno || ""}
                  onChange={manejarCambio}
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="telefono">Teléfono de contacto *</label>
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  value={datos.telefono || ""}
                  onChange={manejarCambio}
                  maxLength={10}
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
                  value={datos.telefono_alternativo || ""}
                  onChange={manejarCambio}
                  maxLength={10}
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="correo_contacto">
                  Correo de contacto *
                </label>
                <input
                  id="correo_contacto"
                  name="correo_contacto"
                  type="email"
                  value={datos.correo_contacto || ""}
                  onChange={manejarCambio}
                  required
                />
              </div>

            </div>
          </fieldset>

          {/* DOMICILIO */}
          <fieldset className="grupo-campos">
            <legend>Domicilio de la empresa</legend>

            <div className="rejilla-formulario">

              <div className="campo-formulario">
                <label htmlFor="pais">País</label>
                <input
                  id="pais"
                  name="pais"
                  value="México"
                  readOnly
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="estado">Estado *</label>
                <input
                  id="estado"
                  name="estado"
                  value={datos.estado || ""}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="municipio">Municipio *</label>
                <input
                  id="municipio"
                  name="municipio"
                  value={datos.municipio || ""}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="codigo_postal">Código postal *</label>
                <input
                  id="codigo_postal"
                  name="codigo_postal"
                  value={datos.codigo_postal || ""}
                  onChange={manejarCambio}
                  maxLength={5}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="colonia">Colonia *</label>
                <input
                  id="colonia"
                  name="colonia"
                  value={datos.colonia || ""}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="calle">Calle *</label>
                <input
                  id="calle"
                  name="calle"
                  value={datos.calle || ""}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="numero_exterior">
                  Número exterior *
                </label>
                <input
                  id="numero_exterior"
                  name="numero_exterior"
                  value={datos.numero_exterior || ""}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="numero_interior">
                  Número interior
                </label>
                <input
                  id="numero_interior"
                  name="numero_interior"
                  value={datos.numero_interior || ""}
                  onChange={manejarCambio}
                />
              </div>

            </div>
          </fieldset>

          {/* LOGOTIPO */}
          <fieldset className="grupo-campos">
            <legend>Logotipo de la empresa</legend>

            {logoPreview ? (
              <img
                src={logoPreview}
                alt="Logotipo de la empresa"
                style={{
                  width: "150px",
                  height: "150px",
                  objectFit: "contain",
                  borderRadius: "12px",
                  border: "1px solid #dce3e9",
                  padding: "10px",
                  background: "#ffffff",
                }}
              />
            ) : (
              <p className="texto-suave">
                Todavía no tienes un logotipo.
              </p>
            )}

            <div className="campo-formulario campo-archivo">
              <label htmlFor="logo_empresa">
                Seleccionar logotipo
              </label>

              <input
                id="logo_empresa"
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={(e) => manejarArchivo(e, "logo")}
              />

              <small className="campo-formulario__ayuda">
                PNG, JPG o WEBP. Máximo 5 MB.
              </small>
            </div>
          </fieldset>

          {/* IMAGEN DE PORTADA */}
          <fieldset className="grupo-campos">
            <legend>Imagen de portada</legend>

            {bannerPreview ? (
              <img
                src={bannerPreview}
                alt="Imagen de portada de la empresa"
                style={{
                  width: "100%",
                  maxHeight: "220px",
                  objectFit: "cover",
                  borderRadius: "12px",
                  border: "1px solid #dce3e9",
                }}
              />
            ) : (
              <p className="texto-suave">
                Todavía no tienes una imagen de portada.
              </p>
            )}

            <div className="campo-formulario campo-archivo">
              <label htmlFor="banner_empresa">
                Seleccionar imagen de portada
              </label>

              <input
                id="banner_empresa"
                type="file"
                accept=".png,.jpg,.jpeg,.webp"
                onChange={(e) => manejarArchivo(e, "banner")}
              />

              <small className="campo-formulario__ayuda">
                PNG, JPG o WEBP. Máximo 5 MB.
              </small>
            </div>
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

          {/* BOTÓN GUARDAR CAMBIOS */}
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

        {/* BOTÓN CERRAR SESIÓN */}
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

export default MiPerfilEmpresa;
