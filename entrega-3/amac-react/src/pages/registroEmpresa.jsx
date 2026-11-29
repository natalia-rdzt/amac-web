
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function RegistroEmpresa() {
  const navigate = useNavigate();
  const location = useLocation();

  const datosGuardados = location.state?.datosEmpresa || {};

  const [datosEmpresa, setDatosEmpresa] = useState({
    nombre_empresa: datosGuardados.nombre_empresa || "",
    correo: datosGuardados.correo || "",
    giro: datosGuardados.giro || "",
    tipo_persona: datosGuardados.tipo_persona || "",
    rfc: datosGuardados.rfc || "",
    telefono: datosGuardados.telefono || "",

    pais: "México",
    estado: datosGuardados.estado || "",
    municipio: datosGuardados.municipio || "",
    codigo_postal: datosGuardados.codigo_postal || "",
    colonia: datosGuardados.colonia || "",
    calle: datosGuardados.calle || "",
    numero_exterior: datosGuardados.numero_exterior || "",
    numero_interior: datosGuardados.numero_interior || "",
  });

  const [error, setError] = useState("");

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setDatosEmpresa((previos) => ({
      ...previos,
      [name]: value,
    }));
  };

  const manejarRFC = (e) => {
    setDatosEmpresa((previos) => ({
      ...previos,
      rfc: e.target.value.toUpperCase().replace(/\s/g, ""),
    }));
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    setError("");

    const rfc = datosEmpresa.rfc.trim().toUpperCase();

    const rfcMoral = /^[A-ZÑ&]{3}\d{6}[A-Z0-9]{3}$/;
    const rfcFisica = /^[A-ZÑ&]{4}\d{6}[A-Z0-9]{3}$/;

    if (!datosEmpresa.tipo_persona) {
      setError("Selecciona el tipo de persona.");
      return;
    }

    if (
      datosEmpresa.tipo_persona === "moral" &&
      !rfcMoral.test(rfc)
    ) {
      setError("El RFC de una persona moral debe tener 12 caracteres.");
      return;
    }

    if (
      datosEmpresa.tipo_persona === "fisica" &&
      !rfcFisica.test(rfc)
    ) {
      setError("El RFC de una persona física debe tener 13 caracteres.");
      return;
    }

    if (!/^\d{10}$/.test(datosEmpresa.telefono)) {
      setError("El teléfono debe contener exactamente 10 dígitos.");
      return;
    }

    if (!/^\d{5}$/.test(datosEmpresa.codigo_postal)) {
      setError("El código postal debe contener exactamente 5 dígitos.");
      return;
    }

    navigate("/registro-empresa-contacto", {
      state: {
        datosEmpresa: {
          ...datosEmpresa,
          rfc,
        },
      },
    });
  };

  return (
    <main id="principal">
      <div className="contenedor contenedor--medio">
        <section className="tarjeta">

          {/* Progreso del registro */}
          <div className="pasos">
            <div className="pasos__puntos">
              <span className="pasos__punto pasos__punto--activo"></span>
              <span className="pasos__punto"></span>
              <span className="pasos__punto"></span>
            </div>
          </div>

          {/* Encabezado */}
          <p className="etiqueta-seccion">
            AMAC | REGISTRO DE EMPRESA
          </p>

          <h1>Crear cuenta como empresa</h1>

          <p className="texto-suave">
            Completa la información de tu empresa para formar parte
            de nuestra bolsa de trabajo.
          </p>

          <form className="formulario" onSubmit={manejarEnvio}>

            {/* INFORMACIÓN GENERAL */}
            <div className="grupo-campos">
              <h2>Información de la empresa</h2>

              <div className="rejilla-formulario">

                <div className="campo-formulario">
                  <label htmlFor="nombre_empresa">
                    Nombre de la empresa
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="nombre_empresa"
                    name="nombre_empresa"
                    type="text"
                    value={datosEmpresa.nombre_empresa}
                    onChange={manejarCambio}
                    placeholder="Nombre o razón social"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="correo">
                    Correo empresarial
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="correo"
                    name="correo"
                    type="email"
                    value={datosEmpresa.correo}
                    onChange={manejarCambio}
                    placeholder="empresa@ejemplo.com"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="giro">
                    Giro de la empresa
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="giro"
                    name="giro"
                    type="text"
                    value={datosEmpresa.giro}
                    onChange={manejarCambio}
                    placeholder="Ej. Comercio, servicios, industria"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="tipo_persona">
                    Tipo de persona
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <select
                    id="tipo_persona"
                    name="tipo_persona"
                    value={datosEmpresa.tipo_persona}
                    onChange={manejarCambio}
                    required
                  >
                    <option value="">Selecciona una opción</option>
                    <option value="moral">Persona moral</option>
                    <option value="fisica">Persona física</option>
                  </select>
                </div>

                <div className="campo-formulario">
                  <label htmlFor="rfc">
                    RFC
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="rfc"
                    name="rfc"
                    type="text"
                    value={datosEmpresa.rfc}
                    onChange={manejarRFC}
                    placeholder="Ingresa el RFC"
                    maxLength={13}
                    required
                  />

                  <small className="campo-formulario__ayuda">
                    Persona moral: 12 caracteres. Persona física: 13.
                  </small>
                </div>

                <div className="campo-formulario">
                  <label htmlFor="telefono">
                    Teléfono empresarial
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="telefono"
                    name="telefono"
                    type="tel"
                    value={datosEmpresa.telefono}
                    onChange={manejarCambio}
                    placeholder="10 dígitos"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    required
                  />
                </div>

              </div>
            </div>

            {/* DOMICILIO */}
            <div className="grupo-campos">
              <h2>Domicilio de la empresa</h2>

              <div className="rejilla-formulario">

                <div className="campo-formulario">
                  <label htmlFor="pais">País</label>

                  <input
                    id="pais"
                    name="pais"
                    type="text"
                    value="México"
                    readOnly
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="estado">
                    Estado
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="estado"
                    name="estado"
                    type="text"
                    value={datosEmpresa.estado}
                    onChange={manejarCambio}
                    placeholder="Ej. Nuevo León"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="municipio">
                    Municipio
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="municipio"
                    name="municipio"
                    type="text"
                    value={datosEmpresa.municipio}
                    onChange={manejarCambio}
                    placeholder="Ej. Monterrey"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="codigo_postal">
                    Código postal
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="codigo_postal"
                    name="codigo_postal"
                    type="text"
                    value={datosEmpresa.codigo_postal}
                    onChange={manejarCambio}
                    placeholder="5 dígitos"
                    maxLength={5}
                    pattern="[0-9]{5}"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="colonia">
                    Colonia
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="colonia"
                    name="colonia"
                    type="text"
                    value={datosEmpresa.colonia}
                    onChange={manejarCambio}
                    placeholder="Nombre de la colonia"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="calle">
                    Calle
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="calle"
                    name="calle"
                    type="text"
                    value={datosEmpresa.calle}
                    onChange={manejarCambio}
                    placeholder="Nombre de la calle"
                    required
                  />
                </div>

                <div className="campo-formulario">
                  <label htmlFor="numero_exterior">
                    Número exterior
                    <span className="campo-formulario__obligatorio"> *</span>
                  </label>

                  <input
                    id="numero_exterior"
                    name="numero_exterior"
                    type="text"
                    value={datosEmpresa.numero_exterior}
                    onChange={manejarCambio}
                    placeholder="Número exterior"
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
                    type="text"
                    value={datosEmpresa.numero_interior}
                    onChange={manejarCambio}
                    placeholder="Opcional"
                  />
                </div>

              </div>
            </div>

            {/* MENSAJE DE VALIDACIÓN */}
            {error && (
              <p className="campo-formulario__ayuda" role="alert">
                {error}
              </p>
            )}

            {/* BOTONES */}
            <div className="fila fila--entre">
              <Link
                to="/login"
                className="boton boton--secundario"
              >
                Cancelar
              </Link>

              <button
                type="submit"
                className="boton boton--primario"
              >
                Siguiente

                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </button>
            </div>

          </form>
        </section>
      </div>
    </main>
  );
}

export default RegistroEmpresa;
