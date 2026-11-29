
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// Contexto de autenticación
const AuthContext = createContext(null);

// Proveedor de autenticación
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [sesion, setSesion] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Consultar el perfil de un usuario específico
  const obtenerPerfilUsuario = async (usuarioId) => {
    const { data, error } = await supabase
      .from("perfiles")
      .select("*")
      .eq("id", usuarioId)
      .maybeSingle();

    if (error) {
      console.error("Error al obtener el perfil:", error.message);
      return { data: null, error };
    }

    return { data, error: null };
  };

  // Consultar y guardar el perfil del usuario actual
  const obtenerPerfil = async (usuarioId) => {
    const { data, error } = await obtenerPerfilUsuario(usuarioId);

    if (error) {
      setPerfil(null);
      return { data: null, error };
    }

    setPerfil(data);
    return { data, error: null };
  };

  useEffect(() => {
    let activo = true;

    // Comprobar si existe una sesión guardada
    const cargarSesion = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error("Error al obtener la sesión:", error.message);
      }

      if (!activo) return;

      const sesionActual = data?.session ?? null;

      setSesion(sesionActual);
      setUsuario(sesionActual?.user ?? null);

      if (sesionActual?.user) {
        await obtenerPerfil(sesionActual.user.id);
      } else {
        setPerfil(null);
      }

      if (activo) {
        setCargando(false);
      }
    };

    cargarSesion();

    // Escuchar cambios en la autenticación
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((evento, nuevaSesion) => {
      if (!activo) return;

      setSesion(nuevaSesion);
      setUsuario(nuevaSesion?.user ?? null);

      if (!nuevaSesion?.user) {
        setPerfil(null);
        setCargando(false);
        return;
      }

      setCargando(true);

      // Consultar el perfil fuera del callback de autenticación
      setTimeout(async () => {
        if (!activo) return;

        await obtenerPerfil(nuevaSesion.user.id);

        if (activo) {
          setCargando(false);
        }
      }, 0);
    });

    // Limpiar la suscripción al desmontar el proveedor
    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, []);

  // Iniciar sesión
  const iniciarSesion = async (correo, contrasena) => {
    return await supabase.auth.signInWithPassword({
      email: correo,
      password: contrasena,
    });
  };

  // Solicitar recuperación de contraseña
  const solicitarRecuperacion = async (correo) => {
    const redirectTo = `${window.location.origin}/restablecer-contrasena`;

    return await supabase.auth.resetPasswordForEmail(
      correo,
      {
        redirectTo,
      }
    );
  };

  // Actualizar contraseña del usuario
  const actualizarContrasena = async (nuevaContrasena) => {
    return await supabase.auth.updateUser({
      password: nuevaContrasena,
    });
  };

  // Cerrar sesión
  const cerrarSesion = async () => {
    return await supabase.auth.signOut();
  };

  // Registrar usuario
  const registrarUsuario = async (
    correo,
    contrasena,
    metadata = {},
    redirectTo = null
  ) => {
    return await supabase.auth.signUp({
      email: correo,
      password: contrasena,
      options: {
        data: metadata,
        ...(redirectTo ? { emailRedirectTo: redirectTo } : {}),
      },
    });
  };

  // Compartir información con los componentes
  const valor = {
    usuario,
    sesion,
    perfil,
    cargando,
    iniciarSesion,
    cerrarSesion,
    registrarUsuario,
    obtenerPerfil,
    obtenerPerfilUsuario,
    solicitarRecuperacion,
    actualizarContrasena,
  };

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook para utilizar la autenticación
export function useAuth() {
  const contexto = useContext(AuthContext);

  if (!contexto) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  }

  return contexto;
}
