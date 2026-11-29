
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

function PublicarVacante() {
  const { perfil } = useAuth();
  const navigate = useNavigate();

  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  const [formulario, setFormulario] = useState({
    titulo: "",
    categoria: "",
    sueldo: "",
    ubicacion: "",
    horario: "",
    descripcion: "",
    requisitos: "",
    prestaciones: "",
    telefono_contacto: "",
  });

  function manejarCambio(event) {
    const { name, value } = event.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  }

  async function manejarEnvio(event) {
    event.preventDefault();

    setMensaje("");
    setError("");

    if (!perfil?.id || perfil.rol !== "empresa") {
      setError("No se pudo identificar tu perfil empresarial.");
      return;
    }

    setGuardando(true);

    const nuevaVacante = {
      empresa_id: perfil.id,
      titulo: formulario.titulo.trim(),
      categoria: formulario.categoria,
      sueldo: Number(formulario.sueldo),
      ubicacion: formulario.ubicacion.trim(),
      horario: formulario.horario,
      descripcion: formulario.descripcion.trim(),
      requisitos: formulario.requisitos.trim(),
      prestaciones: formulario.prestaciones.trim(),
      telefono_contacto: formulario.telefono_contacto.trim() || null,
    };

    const { error: errorSupabase } = await supabase
      .from("vacantes")
      .insert(nuevaVacante);

    setGuardando(false);

    if (errorSupabase) {
      console.error("Error al publicar vacante:", errorSupabase);

      setError(
        "No se pudo publicar la vacante. Inténtalo nuevamente."
      );
      return;
    }

    setMensaje("¡Vacante publicada correctamente!");

    setTimeout(() => {
      navigate("/panel-empresa");
    }, 1200);
  }

  return (
    <main id="principal">
      <div className="contenedor contenedor--medio">
        <section className="tarjeta">
          <p className="etiqueta-seccion">AMAC | Empresas</p>

          <h1>Publicar una vacante</h1>

          <p className="texto-suave">
            Completa la información para crear una nueva oportunidad
            laboral para los candidatos de AMAC.
          </p>

          <form className="formulario" onSubmit={manejarEnvio}>
            <div className="campo-formulario">
              <label htmlFor="titulo">Nombre del empleo *</label>
              <input
                type="text"
                id="titulo"
                name="titulo"
                value={formulario.titulo}
                onChange={manejarCambio}
                placeholder="Ej. Asistente administrativo"
                required
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="categoria">Categoría *</label>
              <select
                id="categoria"
                name="categoria"
                value={formulario.categoria}
                onChange={manejarCambio}
                required
              >
                <option value="">Selecciona una categoría</option>
                <option value="Administración">Administración</option>
                <option value="Atención a clientes">Atención a clientes</option>
                <option value="Ventas">Ventas</option>
                <option value="Servicios">Servicios</option>
                <option value="Cuidado y vigilancia">Cuidado y vigilancia</option>
                <option value="Otra">Otra</option>
              </select>
            </div>

            <div className="campo-formulario">
              <label htmlFor="horario">Horario laboral *</label>
              <select
                id="horario"
                name="horario"
                value={formulario.horario}
                onChange={manejarCambio}
                required
              >
                <option value="">Selecciona un horario</option>
                <option value="Tiempo completo">Tiempo completo</option>
                <option value="Medio tiempo">Medio tiempo</option>
                <option value="Matutino">Matutino</option>
                <option value="Vespertino">Vespertino</option>
                <option value="Fines de semana">Fines de semana</option>
              </select>
            </div>

            <div className="campo-formulario">
              <label htmlFor="sueldo">Salario mensual (MXN) *</label>
              <input
                type="number"
                id="sueldo"
                name="sueldo"
                min="1"
                step="0.01"
                value={formulario.sueldo}
                onChange={manejarCambio}
                placeholder="Ej. 10000"
                required
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="ubicacion">Ubicación *</label>
              <input
                type="text"
                id="ubicacion"
                name="ubicacion"
                value={formulario.ubicacion}
                onChange={manejarCambio}
                placeholder="Ej. Monterrey, Nuevo León"
                required
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="descripcion">Descripción del puesto *</label>
              <textarea
                id="descripcion"
                name="descripcion"
                rows="5"
                value={formulario.descripcion}
                onChange={manejarCambio}
                placeholder="Describe las actividades y responsabilidades..."
                required
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="requisitos">Requisitos *</label>
              <textarea
                id="requisitos"
                name="requisitos"
                rows="4"
                value={formulario.requisitos}
                onChange={manejarCambio}
                placeholder="Describe los requisitos del candidato..."
                required
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="prestaciones">Prestaciones *</label>
              <textarea
                id="prestaciones"
                name="prestaciones"
                rows="3"
                value={formulario.prestaciones}
                onChange={manejarCambio}
                placeholder="Describe las prestaciones que ofrece la empresa..."
                required
              />
            </div>

            <div className="campo-formulario">
              <label htmlFor="telefono_contacto">
                Teléfono de contacto
              </label>
              <input
                type="tel"
                id="telefono_contacto"
                name="telefono_contacto"
                value={formulario.telefono_contacto}
                onChange={manejarCambio}
                placeholder="Ej. 8112345678"
              />
            </div>

            {mensaje && (
              <p className="aviso-exito" role="status">
                {mensaje}
              </p>
            )}

            {error && (
              <p role="alert" className="texto-suave">
                {error}
              </p>
            )}

            <div className="fila">
              <button
                type="submit"
                className="boton boton--primario"
                disabled={guardando}
              >
                {guardando ? "Publicando..." : "Publicar vacante"}
              </button>

              <Link
                to="/panel-empresa"
                className="boton boton--secundario"
              >
                Cancelar
              </Link>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}

export default PublicarVacante;
