
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

function Icono({ tipo }) {
  const iconos = {
    empresa: (
      <>
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" />
      </>
    ),
    ubicacion: (
      <>
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" />
        <circle cx="12" cy="10" r="3" />
      </>
    ),
    jornada: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </>
    ),
    sueldo: (
      <>
        <rect x="2" y="6" width="20" height="12" rx="2" />
        <circle cx="12" cy="12" r="2" />
        <path d="M6 12h.01M18 12h.01" />
      </>
    ),
    telefono: (
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
    ),
    regresar: <path d="M19 12H5M12 19l-7-7 7-7" />
  };

  return (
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
      {iconos[tipo]}
    </svg>
  );
}

function DetalleVacante() {
  const { id } = useParams();
  const { perfil } = useAuth();

  const [vacante, setVacante] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [editando, setEditando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [cambiandoEstado, setCambiandoEstado] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const esEmpresa = perfil?.rol === "empresa";
  const esPropietaria = esEmpresa && vacante?.empresa_id === perfil?.id;

  const [formulario, setFormulario] = useState({
    titulo: "",
    categoria: "",
    sueldo: "",
    ubicacion: "",
    horario: "",
    descripcion: "",
    requisitos: "",
    prestaciones: "",
    telefono_contacto: ""
  });

  useEffect(() => {
    let activo = true;

    async function obtenerVacante() {
      setCargando(true);
      setError("");
      setVacante(null);
      setEditando(false);

      const { data, error: errorVacante } = await supabase
        .from("vacantes")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (!activo) return;

      if (errorVacante) {
        console.error("Error al consultar la vacante:", errorVacante);
        setError("No fue posible cargar la información de la vacante.");
        setCargando(false);
        return;
      }

      if (!data) {
        setCargando(false);
        return;
      }

      const esPropietariaDeEstaVacante =
        esEmpresa && data.empresa_id === perfil?.id;

      // Los visitantes y candidatos solo pueden ver vacantes activas.
      if (!esPropietariaDeEstaVacante && data.estado !== "activa") {
        setCargando(false);
        return;
      }

      const { data: nombreEmpresa, error: errorEmpresa } =
        await supabase.rpc("obtener_nombre_empresa_publico", {
          p_empresa_id: data.empresa_id
        });

      if (!activo) return;

      if (errorEmpresa) {
        console.error("Error al consultar la empresa:", errorEmpresa);
      }

      setVacante({
        ...data,
        empresa: nombreEmpresa || "Empresa"
      });

      setFormulario({
        titulo: data.titulo || "",
        categoria: data.categoria || "",
        sueldo: data.sueldo ?? "",
        ubicacion: data.ubicacion || "",
        horario: data.horario || "",
        descripcion: data.descripcion || "",
        requisitos: data.requisitos || "",
        prestaciones: data.prestaciones || "",
        telefono_contacto: data.telefono_contacto || ""
      });

      setCargando(false);
    }

    obtenerVacante();

    return () => {
      activo = false;
    };
  }, [id, esEmpresa, perfil?.id]);

  function manejarCambio(event) {
    const { name, value } = event.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  }

  async function guardarCambios(event) {
    event.preventDefault();

    if (!esPropietaria) return;

    setGuardando(true);
    setMensaje("");

    const cambios = {
      titulo: formulario.titulo.trim(),
      categoria: formulario.categoria.trim(),
      sueldo: Number(formulario.sueldo),
      ubicacion: formulario.ubicacion.trim(),
      horario: formulario.horario.trim(),
      descripcion: formulario.descripcion.trim(),
      requisitos: formulario.requisitos.trim(),
      prestaciones: formulario.prestaciones.trim(),
      telefono_contacto: formulario.telefono_contacto.trim() || null
    };

    if (
      !cambios.titulo ||
      !cambios.categoria ||
      !cambios.sueldo ||
      !cambios.ubicacion ||
      !cambios.horario ||
      !cambios.descripcion ||
      !cambios.requisitos ||
      !cambios.prestaciones
    ) {
      setMensaje("Completa todos los campos obligatorios.");
      setGuardando(false);
      return;
    }

    const { data, error: errorActualizar } = await supabase
      .from("vacantes")
      .update(cambios)
      .eq("id", vacante.id)
      .eq("empresa_id", perfil.id)
      .select()
      .maybeSingle();

    if (errorActualizar || !data) {
      console.error("Error al actualizar la vacante:", errorActualizar);
      setMensaje(
        errorActualizar?.message ||
        "No se pudieron guardar los cambios."
      );
      setGuardando(false);
      return;
    }

    setVacante((anterior) => ({
      ...anterior,
      ...data
    }));

    setEditando(false);
    setMensaje("Los cambios se guardaron correctamente.");
    setGuardando(false);
  }

  async function cambiarEstado() {
    if (!esPropietaria || cambiandoEstado) return;

    const nuevoEstado =
      vacante.estado === "activa" ? "pausada" : "activa";

    const confirmacion = window.confirm(
      nuevoEstado === "pausada"
        ? "¿Deseas deshabilitar esta vacante?"
        : "¿Deseas habilitar nuevamente esta vacante?"
    );

    if (!confirmacion) return;

    setCambiandoEstado(true);
    setMensaje("");

    const { data, error: errorEstado } = await supabase
      .from("vacantes")
      .update({ estado: nuevoEstado })
      .eq("id", vacante.id)
      .eq("empresa_id", perfil.id)
      .select()
      .maybeSingle();

    if (errorEstado || !data) {
      console.error("Error al cambiar el estado:", errorEstado);
      setMensaje(
        errorEstado?.message ||
        "No se pudo cambiar el estado de la vacante."
      );
      setCambiandoEstado(false);
      return;
    }

    setVacante((anterior) => ({
      ...anterior,
      ...data
    }));

    setMensaje(
      nuevoEstado === "activa"
        ? "La vacante se habilitó correctamente."
        : "La vacante se deshabilitó correctamente."
    );

    setCambiandoEstado(false);
  }

  if (cargando) {
    return (
      <main id="principal">
        <div className="contenedor contenedor--medio pila">
          <article className="tarjeta pila">
            <p role="status">Cargando información de la vacante...</p>
          </article>
        </div>
      </main>
    );
  }

  if (error || !vacante) {
    return (
      <main id="principal">
        <div className="contenedor contenedor--medio pila">
          <article className="tarjeta pila">
            <h1>
              {error ? "No se pudo cargar la vacante" : "Vacante no encontrada"}
            </h1>

            {error && <p role="alert">{error}</p>}

            <Link
              to={esEmpresa ? "/panel-empresa" : "/"}
              className="boton boton--primario boton--redondo"
            >
              Volver
            </Link>
          </article>
        </div>
      </main>
    );
  }

  const telefono = vacante.telefono_contacto;

  const sueldoFormateado = new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0
  }).format(Number(vacante.sueldo)) + " al mes";

  return (
    <main id="principal">
      <div className="contenedor contenedor--medio pila">

        <Link
          to={esPropietaria ? "/panel-empresa" : "/"}
          className="boton boton--primario boton--redondo"
          aria-label="Regresar"
        >
          <Icono tipo="regresar" />
        </Link>

        <article className="tarjeta pila" aria-labelledby="titulo-vacante">

          <header>
            <p className="etiqueta-seccion">
              {esPropietaria
                ? "Administración de vacante"
                : "Vacante disponible"}
            </p>

            <div className="titulo-con-icono">
              <span className="icono-caja">
                <Icono tipo="empresa" />
              </span>

              <h1 id="titulo-vacante">
                {editando ? "Editar vacante" : vacante.titulo}
              </h1>

              {!editando && (
                <p className="titulo-con-icono__empresa">
                  <strong>{vacante.empresa}</strong>
                </p>
              )}
            </div>

            {esPropietaria && (
              <p>
                <strong>Estado:</strong>{" "}
                {vacante.estado === "activa"
                  ? "Activa"
                  : vacante.estado === "pausada"
                    ? "Deshabilitada"
                    : "Cerrada"}
              </p>
            )}
          </header>

          {mensaje && (
            <p className="aviso-exito" role="status">
              {mensaje}
            </p>
          )}

          {editando ? (
            <form className="formulario" onSubmit={guardarCambios}>

              <div className="campo-formulario">
                <label htmlFor="titulo">Nombre del empleo</label>
                <input
                  id="titulo"
                  name="titulo"
                  value={formulario.titulo}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="categoria">Categoría</label>
                <input
                  id="categoria"
                  name="categoria"
                  value={formulario.categoria}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="sueldo">Sueldo mensual (MXN)</label>
                <input
                  id="sueldo"
                  name="sueldo"
                  type="number"
                  min="1"
                  step="0.01"
                  value={formulario.sueldo}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="ubicacion">Ubicación</label>
                <input
                  id="ubicacion"
                  name="ubicacion"
                  value={formulario.ubicacion}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="horario">Jornada / horario</label>
                <input
                  id="horario"
                  name="horario"
                  value={formulario.horario}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="descripcion">Descripción</label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  rows="4"
                  value={formulario.descripcion}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="requisitos">Requisitos</label>
                <textarea
                  id="requisitos"
                  name="requisitos"
                  rows="4"
                  value={formulario.requisitos}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="prestaciones">Prestaciones</label>
                <textarea
                  id="prestaciones"
                  name="prestaciones"
                  rows="4"
                  value={formulario.prestaciones}
                  onChange={manejarCambio}
                  required
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="telefono_contacto">
                  Teléfono de contacto
                </label>
                <input
                  id="telefono_contacto"
                  name="telefono_contacto"
                  type="tel"
                  value={formulario.telefono_contacto}
                  onChange={manejarCambio}
                />
              </div>

              <button
                type="submit"
                className="boton boton--primario"
                disabled={guardando}
              >
                {guardando ? "Guardando..." : "Guardar cambios"}
              </button>

              <button
                type="button"
                className="boton boton--secundario"
                onClick={() => {
                  setFormulario({
                    titulo: vacante.titulo || "",
                    categoria: vacante.categoria || "",
                    sueldo: vacante.sueldo ?? "",
                    ubicacion: vacante.ubicacion || "",
                    horario: vacante.horario || "",
                    descripcion: vacante.descripcion || "",
                    requisitos: vacante.requisitos || "",
                    prestaciones: vacante.prestaciones || "",
                    telefono_contacto: vacante.telefono_contacto || ""
                  });

                  setEditando(false);
                  setMensaje("");
                }}
              >
                Cancelar
              </button>

            </form>
          ) : (
            <>
              <dl className="rejilla-datos">

                <div className="dato-vacante">
                  <dt>
                    <Icono tipo="ubicacion" />
                    <span>Ubicación</span>
                  </dt>
                  <dd>{vacante.ubicacion}</dd>
                </div>

                <div className="dato-vacante">
                  <dt>
                    <Icono tipo="jornada" />
                    <span>Jornada</span>
                  </dt>
                  <dd>{vacante.horario}</dd>
                </div>

                <div className="dato-vacante">
                  <dt>
                    <Icono tipo="sueldo" />
                    <span>Sueldo</span>
                  </dt>
                  <dd>{sueldoFormateado}</dd>
                </div>

                {telefono && (
                  <div className="dato-vacante">
                    <dt>
                      <Icono tipo="telefono" />
                      <span>Teléfono</span>
                    </dt>
                    <dd>{telefono}</dd>
                  </div>
                )}

              </dl>

              <section aria-labelledby="titulo-acerca">
                <h2 id="titulo-acerca">Acerca del puesto</h2>
                <p>{vacante.descripcion}</p>
              </section>

              <section aria-labelledby="titulo-requisitos">
                <h2 id="titulo-requisitos">Lo que necesitas</h2>
                <p>{vacante.requisitos}</p>
              </section>

              <section aria-labelledby="titulo-prestaciones">
                <h2 id="titulo-prestaciones">Prestaciones</h2>
                <p>{vacante.prestaciones}</p>
              </section>

              {telefono && (
                <div className="aviso-llamar">
                  <p>También puedes contactar directamente a la empresa:</p>

                  <a
                    className="boton boton--secundario"
                    href={`tel:${telefono.replace(/\D/g, "")}`}
                  >
                    <Icono tipo="telefono" />
                    Llamar al {telefono}
                  </a>
                </div>
              )}

              {esPropietaria ? (
                <div className="pila">

                  <button
                    type="button"
                    className="boton boton--primario boton--completo"
                    onClick={() => {
                      setEditando(true);
                      setMensaje("");
                    }}
                  >
                    Editar vacante
                  </button>

                  {vacante.estado !== "cerrada" && (
                    <button
                      type="button"
                      className="boton boton--secundario boton--completo"
                      onClick={cambiarEstado}
                      disabled={cambiandoEstado}
                    >
                      {cambiandoEstado
                        ? "Actualizando..."
                        : vacante.estado === "activa"
                          ? "Deshabilitar vacante"
                          : "Habilitar vacante"}
                    </button>
                  )}

                </div>
              ) : (
                perfil?.rol !== "empresa" && (
                  <Link
                    to={`/preferencia-contacto/${vacante.id}`}
                    className="boton boton--primario boton--completo"
                  >
                    Postularme
                  </Link>
                )
              )}
            </>
          )}

        </article>
      </div>
    </main>
  );
}

export default DetalleVacante;
