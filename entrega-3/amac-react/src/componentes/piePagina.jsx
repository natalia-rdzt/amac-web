
function PiePagina() {
  return (
    <footer className="pie">
      <div className="contenedor">
        <p>AMAC · Bolsa de trabajo para adultos mayores</p>

        <div className="pie__inferior">
          <p>Envejecer es vivir</p>

          {/* Botón de ayuda reutilizado de la pantalla de inicio */}
          <div className="boton-ayuda">
            <a
              className="boton boton--primario boton--ayuda"
              href="tel:+528100000000"
            >
              <span>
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
                >
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
                </svg>
                ¿Necesitas ayuda?
              </span>

              <small>Llama aquí</small>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default PiePagina;
