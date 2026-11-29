
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

function Inicio() {
  const [vacantes, setVacantes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const [busqueda, setBusqueda] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [jornada, setJornada] = useState("Todas");
  const [categoria, setCategoria] = useState("Todas");
  const [fecha, setFecha] = useState("Cualquier fecha");

  // Información del usuario autenticado
  const { usuario, perfil, cargando: cargandoAuth } = useAuth();

  // Estados para favoritos
  const [favoritos, setFavoritos] = useState([]);
  const [cargandoFavoritos, setCargandoFavoritos] = useState(false);
  const [guardandoFavoritoId, setGuardandoFavoritoId] = useState(null);

  useEffect(() => {
    let activo = true;

    async function obtenerVacantes() {
      setCargando(true);
      setError("");

      const { data, error: errorVacantes } = await supabase
        .from("vacantes")
        .select(
          "id, empresa_id, titulo, categoria, sueldo, ubicacion, horario, creada_en"
        )
        .eq("estado", "activa")
        .order("creada_en", { ascending: false });

      if (!activo) return;

      if (errorVacantes) {
        console.error("Error al consultar vacantes:", errorVacantes);
        setError("No fue posible cargar las vacantes. Inténtalo nuevamente.");
        setCargando(false);
        return;
      }

      const empresasIds = [
        ...new Set((data || []).map((vacante) => vacante.empresa_id)),
      ];

      const nombresEmpresas = {};

      await Promise.all(
        empresasIds.map(async (empresaId) => {
          const { data: nombre, error: errorEmpresa } = await supabase.rpc(
            "obtener_nombre_empresa_publico",
            { p_empresa_id: empresaId }
          );

          if (errorEmpresa) {
            console.error("Error al consultar empresa:", errorEmpresa);
          }

          nombresEmpresas[empresaId] = nombre || "Empresa";
        })
      );

      if (!activo) return;

      const vacantesConEmpresa = (data || []).map((vacante) => ({
        ...vacante,
        empresa: nombresEmpresas[vacante.empresa_id] || "Empresa",
      }));

      setVacantes(vacantesConEmpresa);
      setCargando(false);
    }

    obtenerVacantes();

    return () => {
      activo = false;
    };
  }, []);

  // Consultar favoritos del candidato
  useEffect(() => {
    let activo = true;

    async function obtenerFavoritos() {
      if (cargandoAuth) return;

      if (!usuario || perfil?.rol !== "candidato") {
        setFavoritos([]);
        setCargandoFavoritos(false);
        return;
      }

      setCargandoFavoritos(true);

      const { data, error } = await supabase
        .from("favoritos")
        .select("vacante_id")
        .eq("candidato_id", usuario.id);

      if (!activo) return;

      if (error) {
        console.error("Error al consultar favoritos:", error);
        setCargandoFavoritos(false);
        return;
      }

      setFavoritos((data || []).map((item) => item.vacante_id));
      setCargandoFavoritos(false);
    }

    obtenerFavoritos();

    return () => {
      activo = false;
    };
  }, [usuario, perfil, cargandoAuth]);

  // Agregar o quitar una vacante de favoritos
  async function alternarFavorito(vacanteId) {
    if (!usuario || perfil?.rol !== "candidato") return;

    setGuardandoFavoritoId(vacanteId);

    const yaEsFavorito = favoritos.includes(vacanteId);

    if (yaEsFavorito) {
      const { error } = await supabase
        .from("favoritos")
        .delete()
        .eq("candidato_id", usuario.id)
        .eq("vacante_id", vacanteId);

      if (error) {
        console.error("Error al quitar favorito:", error);
        setGuardandoFavoritoId(null);
        return;
      }

      setFavoritos((actuales) =>
        actuales.filter((id) => id !== vacanteId)
      );
    } else {
      const { error } = await supabase
        .from("favoritos")
        .insert({
          candidato_id: usuario.id,
          vacante_id: vacanteId,
        });

      if (error) {
        console.error("Error al guardar favorito:", error);
        setGuardandoFavoritoId(null);
        return;
      }

      setFavoritos((actuales) => [...actuales, vacanteId]);
    }

    setGuardandoFavoritoId(null);
  }

  function obtenerDias(vacante) {
    const fechaPublicacion = new Date(vacante.creada_en);
    const diferencia = Date.now() - fechaPublicacion.getTime();

    return Math.max(0, Math.floor(diferencia / (1000 * 60 * 60 * 24)));
  }

  function obtenerTextoFecha(vacante) {
    const dias = obtenerDias(vacante);

    if (dias === 0) return "Publicada hoy";
    if (dias === 1) return "Publicada hace 1 día";
    if (dias < 7) return `Publicada hace ${dias} días`;
    if (dias < 14) return "Publicada hace 1 semana";
    if (dias < 30) return `Publicada hace ${Math.floor(dias / 7)} semanas`;
    if (dias === 30) return "Publicada hace 1 mes";

    return `Publicada el ${new Date(vacante.creada_en).toLocaleDateString(
      "es-MX",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    )}`;
  }

  const vacantesFiltradas = vacantes.filter((vacante) => {
    const texto = busqueda.toLowerCase().trim();

    const coincideBusqueda =
      vacante.titulo.toLowerCase().includes(texto) ||
      vacante.empresa.toLowerCase().includes(texto) ||
      vacante.ubicacion.toLowerCase().includes(texto);

    const coincideCiudad =
      ciudad.trim() === "" ||
      vacante.ubicacion.toLowerCase().includes(ciudad.toLowerCase().trim());

    const coincideJornada =
      jornada === "Todas" || vacante.horario === jornada;

    const coincideCategoria =
      categoria === "Todas" || vacante.categoria === categoria;

    const dias = obtenerDias(vacante);

    let coincideFecha = true;

    if (fecha === "Hoy") {
      coincideFecha = dias === 0;
    } else if (fecha === "Última semana") {
      coincideFecha = dias <= 7;
    } else if (fecha === "Último mes") {
      coincideFecha = dias <= 30;
    }

    return (
      coincideBusqueda &&
      coincideCiudad &&
      coincideJornada &&
      coincideCategoria &&
      coincideFecha
    );
  });

  function limpiarFiltros() {
    setBusqueda("");
    setCiudad("");
    setJornada("Todas");
    setCategoria("Todas");
    setFecha("Cualquier fecha");
  }

  const sueldoFormateado = (sueldo) =>
    new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: "MXN",
      maximumFractionDigits: 0,
    }).format(Number(sueldo));

  return (
    <>
      <main id="principal" className="principal--hero">
        <section className="hero" aria-labelledby="titulo-hero">
          <div className="contenedor pila">
            <h1 id="titulo-hero">
              Encuentra un trabajo que se adapte a ti
            </h1>

            <p>Empleos pensados para adultos mayores.</p>

            <form
              className="buscador"
              role="search"
              aria-label="Buscar vacantes"
              onSubmit={(e) => e.preventDefault()}
            >
              <div className="campo-formulario">
                <label htmlFor="buscar-puesto">
                  ¿Qué trabajo buscas?
                </label>
                <input
                  type="search"
                  id="buscar-puesto"
                  name="puesto"
                  placeholder="Puesto, empresa o ciudad"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>

              <div className="campo-formulario">
                <label htmlFor="buscar-ciudad">Ciudad o estado</label>
                <input
                  type="text"
                  id="buscar-ciudad"
                  name="ciudad"
                  placeholder="Ciudad o estado"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                />
              </div>

              <button className="boton boton--primario" type="submit">
                <svg className="icono" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
                Buscar empleos
              </button>
            </form>
          </div>
        </section>

        <section className="seccion-empleos" aria-labelledby="titulo-empleos">
          <div className="contenedor">
            <div className="encabezado-pagina">
              <h2 className="titulo-seccion" id="titulo-empleos">
                Empleos disponibles
              </h2>

              <p className="texto-suave">
                {cargando ? "Cargando..." : `${vacantesFiltradas.length} resultados`}
              </p>
            </div>

            <div className="catalogo">
              <aside className="tarjeta filtros" aria-labelledby="titulo-filtros">
                <h2 id="titulo-filtros">Filtros</h2>

                <form
                  className="formulario"
                  onSubmit={(e) => e.preventDefault()}
                >
                  <div className="campo-formulario">
                    <label htmlFor="filtro-jornada">Tipo de jornada</label>
                    <select
                      id="filtro-jornada"
                      name="jornada"
                      value={jornada}
                      onChange={(e) => setJornada(e.target.value)}
                    >
                      <option>Todas</option>
                      <option>Tiempo completo</option>
                      <option>Medio tiempo</option>
                      <option>Matutino</option>
                      <option>Vespertino</option>
                      <option>Fines de semana</option>
                    </select>
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="filtro-categoria">Categoría de empleo</label>
                    <select
                      id="filtro-categoria"
                      name="categoria"
                      value={categoria}
                      onChange={(e) => setCategoria(e.target.value)}
                    >
                      <option>Todas</option>
                      <option>Administración</option>
                      <option>Ventas</option>
                      <option>Atención a clientes</option>
                      <option>Servicios</option>
                      <option>Cuidado y vigilancia</option>
                      <option>Otra</option>
                    </select>
                  </div>

                  <div className="campo-formulario">
                    <label htmlFor="filtro-fecha">Fecha de publicación</label>
                    <select
                      id="filtro-fecha"
                      name="fecha"
                      value={fecha}
                      onChange={(e) => setFecha(e.target.value)}
                    >
                      <option>Cualquier fecha</option>
                      <option>Hoy</option>
                      <option>Última semana</option>
                      <option>Último mes</option>
                    </select>
                  </div>

                  <button
                    className="boton boton--marino boton--completo"
                    type="submit"
                  >
                    Aplicar filtros
                  </button>

                  <button
                    type="button"
                    className="boton-limpiar"
                    onClick={limpiarFiltros}
                  >
                    Limpiar filtros
                  </button>
                </form>
              </aside>

              <ul className="lista-vacantes">
                {cargando && (
                  <li className="tarjeta">
                    <p role="status">Cargando vacantes disponibles...</p>
                  </li>
                )}

                {!cargando && error && (
                  <li className="tarjeta">
                    <p role="alert">{error}</p>
                  </li>
                )}

                {!cargando && !error && vacantesFiltradas.map((vacante) => (
                  <li key={vacante.id}>
                    <article className="tarjeta-vacante">
                      <div className="tarjeta-vacante__info">
                        <p className="tarjeta-vacante__fecha">
                          {obtenerTextoFecha(vacante)}
                        </p>

                        <h3 className="tarjeta-vacante__titulo">
                          {vacante.titulo}
                        </h3>

                        <p className="tarjeta-vacante__empresa">
                          {vacante.empresa}
                        </p>

                        <ul className="tarjeta-vacante__datos">
                          <li>
                            <svg className="icono" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            <span className="solo-lector">Ubicación: </span>
                            {vacante.ubicacion}
                          </li>

                          <li>
                            <svg className="icono" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <circle cx="12" cy="12" r="10" />
                              <path d="M12 6v6l4 2" />
                            </svg>
                            <span className="solo-lector">Jornada: </span>
                            {vacante.horario}
                          </li>
                        </ul>

                        <p className="tarjeta-vacante__sueldo">
                          <span className="signo-pesos" aria-hidden="true">$</span>
                          <span className="solo-lector">Sueldo: </span>
                          {sueldoFormateado(vacante.sueldo).replace("$", "")} al mes
                        </p>
                      </div>

                      {/* BOTONES: uno encima del otro y del mismo tamaño */}
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "10px",
                          width: "180px",
                        }}
                      >
                        <Link
                          className="boton boton--secundario"
                          style={{
                            width: "100%",
                            boxSizing: "border-box",
                            justifyContent: "center",
                          }}
                          to={`/vacante/${vacante.id}`}
                        >
                          Ver vacante
                          <span className="solo-lector">
                            : {vacante.titulo}, {vacante.empresa}
                          </span>
                        </Link>

                        {usuario && perfil?.rol === "candidato" && (
                          <button
                            type="button"
                            className="boton boton--secundario"
                            style={{
                              width: "100%",
                              boxSizing: "border-box",
                              justifyContent: "center",
                            }}
                            onClick={() => alternarFavorito(vacante.id)}
                            disabled={
                              cargandoFavoritos ||
                              guardandoFavoritoId === vacante.id
                            }
                            aria-pressed={favoritos.includes(vacante.id)}
                            aria-label={
                              favoritos.includes(vacante.id)
                                ? `Quitar ${vacante.titulo} de favoritos`
                                : `Agregar ${vacante.titulo} a favoritos`
                            }
                          >
                            {guardandoFavoritoId === vacante.id
                              ? "♥ Favoritos..."
                              : favoritos.includes(vacante.id)
                                ? "♥ Favoritos"
                                : "♡ Favoritos"}
                          </button>
                        )}
                      </div>
                    </article>
                  </li>
                ))}

                {!cargando && !error && vacantesFiltradas.length === 0 && (
                  <li className="tarjeta">
                    <p>
                      {vacantes.length === 0
                        ? "Por el momento no hay vacantes disponibles."
                        : "No encontramos vacantes con esos criterios."}
                    </p>

                    <button
                      type="button"
                      className="boton boton--secundario"
                      onClick={limpiarFiltros}
                    >
                      Limpiar búsqueda
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <div className="boton-ayuda">
        <a
          className="boton boton--primario boton--ayuda"
          href="tel:+528100000000"
        >
          <span>
            <svg className="icono" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
            </svg>
            ¿Necesitas ayuda?
          </span>
          <small>Llama aquí</small>
        </a>
      </div>
    </>
  );
}

export default Inicio;
