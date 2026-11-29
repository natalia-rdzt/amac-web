
import { createContext, useContext, useState } from "react";

const RegistroContext = createContext(null);

export function RegistroProvider({ children }) {
  const [datosCandidato, setDatosCandidato] = useState({
    correo: "",
    celular: "",
    nombres: "",
    "apellido-paterno": "",
    "apellido-materno": "",
    edad: "",
    sexo: "",
    calle: "",
    colonia: "",
    estudios: "",
    experiencia: "",
    habilidades: "",
  });

  const [curriculum, setCurriculum] = useState(null);

  function actualizarDatos(nuevosDatos) {
    setDatosCandidato((datosAnteriores) => ({
      ...datosAnteriores,
      ...nuevosDatos,
    }));
  }

  function limpiarRegistro() {
    setDatosCandidato({
      correo: "",
      celular: "",
      nombres: "",
      "apellido-paterno": "",
      "apellido-materno": "",
      edad: "",
      sexo: "",
      calle: "",
      colonia: "",
      estudios: "",
      experiencia: "",
      habilidades: "",
    });

    setCurriculum(null);
  }

  return (
    <RegistroContext.Provider
      value={{
        datosCandidato,
        actualizarDatos,
        curriculum,
        setCurriculum,
        limpiarRegistro,
      }}
    >
      {children}
    </RegistroContext.Provider>
  );
}

export function useRegistro() {
  const contexto = useContext(RegistroContext);

  if (!contexto) {
    throw new Error(
      "useRegistro debe utilizarse dentro de RegistroProvider"
    );
  }

  return contexto;
}
