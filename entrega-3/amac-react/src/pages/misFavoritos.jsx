
import { useState } from "react";
import { Link } from "react-router-dom";

const vacantesIniciales = [
  {
    id: "1",
    titulo: "Asistente administrativo",
    empresa: "Servicios del Norte",
    ubicacion: "Monterrey, Nuevo León",
    jornada: "Tiempo completo",
    sueldo: "$10,000 – $12,000 al mes",
    categoria: "Administración"
  },
  {
    id: "2",
    titulo: "Vendedor de mostrador",
    empresa: "Ferretería La Central",
    ubicacion: "San Nicolás de los Garza, Nuevo León",
    jornada: "Medio tiempo",
    sueldo: "$8,000 – $10,000 al mes",
    categoria: "Ventas"
  },
  {
    id: "3",
    titulo: "Recepcionista",
    empresa: "Hotel Plaza Monterrey",
    ubicacion: "Centro, Monterrey, Nuevo León",
    jornada: "Matutino",
    sueldo: "$9,000 al mes",
    categoria: "Atención a clientes"
  }
];

function IconoCorazon({ lleno = false }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill={lleno ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z" />
    </svg>
  );
}

function MisFavoritos() {
  const [favoritos, setFavoritos] = useState(vacantesIniciales);

  function quitarFavorito(id) {
    setFavoritos((actuales) =>
      actuales.filter((vacante) => vacante.id !== id)
    );
  }

  return (
    <main id="principal">
      <div className="contenedor pila">

        <header className="pila">
          <p className="etiqueta-seccion">Tu espacio AMAC</p>

          <h1>Mis favoritos</h1>

          <p>
            Aquí puedes consultar las vacantes que te interesan
            y tenerlas a la mano para postularte cuando quieras.
          </p>
        </header>

        <section className="pila" aria-label="Lista de vacantes favoritas">

          <div>
            <h2>Vacantes guardadas</h2>

            <p>
              {favoritos.length === 1
                ? "Tienes 1 vacante guardada."
                : `Tienes ${favoritos.length} vacantes guardadas.`}
            </p>
          </div>

          {favoritos.length === 0 ? (
            <article className="tarjeta pila">
              <div>
                <IconoCorazon />
              </div>

              <h2>Aún no tienes favoritos</h2>

              <p>
                Cuando encuentres una vacante que te interese,
                podrás guardarla aquí para consultarla después.
              </p>

              <Link
                to="/"
                className="boton boton--primario boton--completo"
              >
                Explorar vacantes
              </Link>
            </article>
          ) : (
            <div className="pila">
              {favoritos.map((vacante) => (
                <article
                  className="tarjeta pila"
                  key={vacante.id}
                >
                  <div className="fila-favorito">

                    <div className="pila">
                      <p className="etiqueta-seccion">
                        {vacante.categoria}
                      </p>

                      <h2>{vacante.titulo}</h2>

                      <p>
                        <strong>{vacante.empresa}</strong>
                      </p>
                    </div>

                    <button
                      type="button"
                      className="boton-favorito"
                      onClick={() => quitarFavorito(vacante.id)}
                      aria-label={`Quitar ${vacante.titulo} de favoritos`}
                      title="Quitar de favoritos"
                    >
                      <IconoCorazon lleno />
                    </button>

                  </div>

                  <div className="pila">
                    <p>
                      <strong>Ubicación:</strong>{" "}
                      {vacante.ubicacion}
                    </p>

                    <p>
                      <strong>Jornada:</strong>{" "}
                      {vacante.jornada}
                    </p>

                    <p>
                      <strong>Sueldo:</strong>{" "}
                      {vacante.sueldo}
                    </p>
                  </div>

                  <div>
                    <Link
                      to={`/vacante/${vacante.id}`}
                      className="boton boton--primario boton--completo"
                    >
                      Ver vacante
                    </Link>
                  </div>

                </article>
              ))}
            </div>
          )}

        </section>

      </div>
    </main>
  );
}

export default MisFavoritos;
