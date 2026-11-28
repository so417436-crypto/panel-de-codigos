
(function (w) {
  "use strict";

  const cfg = w.ZOE_FIREBASE || {};
  const FB = !!(w.firebase && cfg.apiKey && !/^TU_/.test(cfg.apiKey));
  let auth = null, db = null;
  if (FB) {
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    auth = firebase.auth();
    db = firebase.firestore();
  }

  const K_USUARIOS = "zoe_usuarios";
  const K_SESION = "zoe_sesion";
  const RE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const DIA = 86400000;

  /* ===== Utilidades ===== */
  function leer(store, clave, defecto) {
    try {
      const v = JSON.parse(store.getItem(clave));
      return v === null || v === undefined ? defecto : v;
    } catch (e) { return defecto; }
  }
  const norm = (c) => String(c || "").trim().toLowerCase();
  const limpiarNombre = (n) => String(n || "").trim().replace(/\s+/g, " ");
  const ms = (v) => (v && v.toMillis ? v.toMillis() : typeof v === "number" ? v : v ? Date.parse(v) || 0 : 0);

  /* Contactos de emergencia: máximo 5, con los campos esperados */
  function limpiarContactos(c) {
    return (Array.isArray(c) ? c : []).slice(0, 5).map((x) => ({
      id: String((x && x.id) || ""),
      nombre: String((x && x.nombre) || "").slice(0, 60),
      relacion: String((x && x.relacion) || "").slice(0, 30),
      telefono: String((x && x.telefono) || "").slice(0, 20),
      principal: !!(x && x.principal)
    }));
  }

  /* Usuario "público": nunca incluye la contraseña */
  function publico(id, d) {
    return {
      id: id,
      nombre: d.nombre || "",
      correo: d.correo || "",
      telefono: d.telefono || "",
      foto: d.foto || "",
      contactos: limpiarContactos(d.contactos),
      proveedor: d.proveedor || "",
      rol: d.rol === "admin" ? "admin" : "usuario",
      activo: d.activo !== false,
      nuevo: !!d.nuevo,
      creado: ms(d.creado),
      ultimoAcceso: ms(d.ultimoAcceso),
      demo: !!d.demo
    };
  }

  async function hash(texto) {
    if (w.crypto && w.crypto.subtle) {
      const buf = await w.crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    return "b64:" + btoa(unescape(encodeURIComponent(texto)));
  }

  /* ===== Validaciones (devuelven true o el mensaje de error) ===== */
  const validar = {
    correo(v) {
      v = String(v || "").trim();
      if (!v) return "Ingresa tu correo electrónico.";
      if (v.length > 254 || !RE_CORREO.test(v)) return "El correo no tiene un formato válido (ej. nombre@correo.com).";
      return true;
    },
    password(v) {
      v = String(v || "");
      if (!v) return "Ingresa tu contraseña.";
      if (/\s/.test(v)) return "La contraseña no puede contener espacios.";
      if (v.length < 8) return "La contraseña debe tener al menos 8 caracteres.";
      if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return "La contraseña debe incluir letras y números.";
      return true;
    },
    passwordNueva(v) {
      v = String(v || "");
      if (!v) return "Crea una contraseña.";
      if (/\s/.test(v)) return "La contraseña no puede contener espacios.";
      if (v.length < 8) return "Debe tener al menos 8 caracteres.";
      if (!/[A-Z]/.test(v)) return "Agrega al menos una letra mayúscula.";
      if (!/[a-z]/.test(v)) return "Agrega al menos una letra minúscula.";
      if (!/\d/.test(v)) return "Agrega al menos un número.";
      return true;
    },
    nombre(v) {
      v = limpiarNombre(v);
      if (!v) return "Escribe tu nombre completo.";
      if (v.length < 3) return "El nombre debe tener al menos 3 letras.";
      if (!/^[A-Za-zÁÉÍÓÚÜáéíóúüÑñ' ]+$/.test(v)) return "El nombre solo puede tener letras y espacios.";
      return true;
    },
    telefono(v) {
      v = String(v || "").trim();
      if (!v) return "Escribe tu teléfono de contacto.";
      if (!/^\+?[\d\s()-]+$/.test(v)) return "El teléfono solo puede tener números, espacios y el signo +.";
      const n = v.replace(/\D/g, "").length;
      if (n < 7 || n > 15) return "El teléfono debe tener entre 7 y 15 dígitos.";
      return true;
    }
  };

  //MODO LOCAL (localStorage)
    
  function lUsuarios() { return leer(localStorage, K_USUARIOS, []); }
  function lGuardar(lista) {
    try { localStorage.setItem(K_USUARIOS, JSON.stringify(lista)); return true; }
    catch (e) { return false; }
  }
  function lBuscar(correo) {
    const c = norm(correo);
    return lUsuarios().find((u) => norm(u.correo) === c) || null;
  }
  function lCorreoSesion() {
    const a = leer(sessionStorage, K_SESION, null);
    const b = leer(localStorage, K_SESION, null);
    return (a && a.correo) || (b && b.correo) || null;
  }
  function lAbrirSesion(correo, recordar) {
    lCerrar();
    const dato = JSON.stringify({ correo: norm(correo) });
    try { (recordar ? localStorage : sessionStorage).setItem(K_SESION, dato); } catch (e) {}
  }
  function lCerrar() {
    try { sessionStorage.removeItem(K_SESION); localStorage.removeItem(K_SESION); } catch (e) {}
  }
  function lTocarAcceso(correo) {
    const lista = lUsuarios();
    const u = lista.find((x) => norm(x.correo) === norm(correo));
    if (u) { u.ultimoAcceso = new Date().toISOString(); lGuardar(lista); }
  }

  // En modo local se crea un administrador de prueba
  async function sembrarAdmin() {
    if (FB) return;
    const lista = lUsuarios();
    if (lista.some((u) => u.rol === "admin")) return;
    lista.push({
      nombre: "Administrador ZOE", correo: "admin@zoe.com", telefono: "+57 300 000 0000", foto: "",
      pass: await hash("Admin123"), proveedor: "", rol: "admin", activo: true, nuevo: false,
      creado: new Date().toISOString(), ultimoAcceso: null
    });
    lGuardar(lista);
  }
  const listo = sembrarAdmin();

    // FIREBASE
     
  const col = () => db.collection("usuarios");
  const ahora = () => firebase.firestore.FieldValue.serverTimestamp();

  const ERRORES = {
    "auth/invalid-email": "El correo no tiene un formato válido.",
    "auth/user-not-found": "No encontramos una cuenta con ese correo. Revísalo o crea una cuenta.",
    "auth/wrong-password": "La contraseña es incorrecta.",
    "auth/invalid-credential": "Correo o contraseña incorrectos.",
    "auth/invalid-login-credentials": "Correo o contraseña incorrectos.",
    "auth/too-many-requests": "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
    "auth/network-request-failed": "No hay conexión con el servidor. Revisa tu internet.",
    "auth/email-already-in-use": "Ya existe una cuenta con este correo.",
    "auth/weak-password": "La contraseña es muy débil.",
    "auth/user-disabled": "Tu cuenta está suspendida. Contacta al administrador.",
    "auth/popup-closed-by-user": "Cerraste la ventana antes de terminar el ingreso.",
    "auth/cancelled-popup-request": "Cerraste la ventana antes de terminar el ingreso.",
    "auth/popup-blocked": "Tu navegador bloqueó la ventana emergente. Permítela e inténtalo de nuevo.",
    "auth/account-exists-with-different-credential": "Ya existe una cuenta con ese correo usando otro método de ingreso.",
    "auth/operation-not-allowed": "Este método de ingreso no está activado en Firebase.",
    "auth/unauthorized-domain": "Este dominio no está autorizado en Firebase Authentication.",
    "permission-denied": "No tienes permisos para esta acción (revisa las reglas de Firestore)."
  };
  const errFB = (e) => ERRORES[(e && e.code) || ""] || "Ocurrió un error (" + ((e && (e.code || e.message)) || "desconocido") + ").";
  function campoFB(e) {
    const c = (e && e.code) || "";
    if (/user-not-found|invalid-email|email-already-in-use/.test(c)) return "correo";
    if (/wrong-password/.test(c)) return "password";
    return undefined;
  }

  // Lee el perfil en Firestore; si no existe (primer ingreso) lo crea
  async function fbPerfil(user, extra) {
    const ref = col().doc(user.uid);
    const snap = await ref.get();
    if (snap.exists) return publico(user.uid, snap.data());
    const d = Object.assign({
      nombre: user.displayName || (user.email || "").split("@")[0],
      correo: norm(user.email), telefono: "", foto: "", proveedor: "",
      rol: "usuario", activo: true, nuevo: true, creado: ahora(), ultimoAcceso: ahora()
    }, extra || {});
    await ref.set(d);
    return publico(user.uid, (await ref.get()).data());
  }

  //api publica
  async function sesion() {
    await listo;
    if (FB) {
      const user = await new Promise((res) => { const un = auth.onAuthStateChanged((u) => { un(); res(u); }); });
      if (!user) return null;
      try {
        const u = await fbPerfil(user);
        if (!u.activo) { await auth.signOut(); return null; }
        return u;
      } catch (e) { return null; }
    }
    const c = lCorreoSesion();
    if (!c) return null;
    const raw = lBuscar(c);
    if (!raw || raw.activo === false) return null;
    return publico(raw.correo, raw);
  }

  async function cerrar() {
    if (FB) { try { await auth.signOut(); } catch (e) {} return; }
    lCerrar();
  }

  async function iniciar(correo, clave, recordar) {
    await listo;
    if (FB) {
      try {
        const P = firebase.auth.Auth.Persistence;
        await auth.setPersistence(recordar ? P.LOCAL : P.SESSION);
        const cr = await auth.signInWithEmailAndPassword(norm(correo), clave);
        const u = await fbPerfil(cr.user);
        if (!u.activo) { await auth.signOut(); return { ok: false, error: "Tu cuenta está suspendida. Contacta al administrador." }; }
        col().doc(u.id).update({ ultimoAcceso: ahora() }).catch(() => {});
        return { ok: true, usuario: u };
      } catch (e) { return { ok: false, error: errFB(e), campo: campoFB(e) }; }
    }
    const raw = lBuscar(correo);
    if (!raw) return { ok: false, campo: "correo", error: "No encontramos una cuenta con ese correo. Revísalo o crea una cuenta." };
    if (!raw.pass) return { ok: false, error: "Esta cuenta se creó con " + (raw.proveedor || "otro método") + ". Ingresa con ese botón." };
    if ((await hash(clave)) !== raw.pass) return { ok: false, campo: "password", error: "La contraseña es incorrecta." };
    if (raw.activo === false) return { ok: false, error: "Tu cuenta está suspendida. Contacta al administrador." };
    lTocarAcceso(raw.correo);
    lAbrirSesion(raw.correo, recordar);
    return { ok: true, usuario: publico(raw.correo, lBuscar(raw.correo)) };
  }

  async function registrar(d) {
    await listo;
    const nombre = limpiarNombre(d.nombre);
    if (FB) {
      try {
        await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
        const cr = await auth.createUserWithEmailAndPassword(norm(d.correo), d.password);
        try { await cr.user.updateProfile({ displayName: nombre }); } catch (e) {}
        const u = await fbPerfil(cr.user, { nombre: nombre, telefono: String(d.telefono).trim() });
        return { ok: true, usuario: u };
      } catch (e) { return { ok: false, error: errFB(e), campo: campoFB(e) }; }
    }
    if (lBuscar(d.correo)) return { ok: false, campo: "correo", error: "Ya existe una cuenta con este correo." };
    const raw = {
      nombre: nombre, correo: norm(d.correo), telefono: String(d.telefono).trim(), foto: "",
      pass: await hash(d.password), proveedor: "", rol: "usuario", activo: true, nuevo: true,
      creado: new Date().toISOString(), ultimoAcceso: new Date().toISOString()
    };
    const lista = lUsuarios();
    lista.push(raw);
    if (!lGuardar(lista)) return { ok: false, error: "No se pudo guardar la cuenta en este navegador." };
    lAbrirSesion(raw.correo, false);
    return { ok: true, usuario: publico(raw.correo, raw) };
  }

  //Otros medios — Firebase: ventana oficial de Google / Facebook / Apple 
  async function socialFirebase(proveedor) {
    if (!FB) return { ok: false, error: "Firebase no está configurado." };
    try {
      let prov;
      if (proveedor === "Google") prov = new firebase.auth.GoogleAuthProvider();
      else if (proveedor === "Facebook") prov = new firebase.auth.FacebookAuthProvider();
      else prov = new firebase.auth.OAuthProvider("apple.com");
      await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
      const cr = await auth.signInWithPopup(prov);
      const u = await fbPerfil(cr.user, { proveedor: proveedor, foto: cr.user.photoURL || "" });
      if (!u.activo) { await auth.signOut(); return { ok: false, error: "Tu cuenta está suspendida. Contacta al administrador." }; }
      col().doc(u.id).update({ ultimoAcceso: ahora() }).catch(() => {});
      return { ok: true, usuario: u };
    } catch (e) { return { ok: false, error: errFB(e) }; }
  }

  // Otros medios — modo local: simulación 
  async function social(proveedor, nombre, correo) {
    await listo;
    let raw = lBuscar(correo);
    if (!raw) {
      raw = {
        nombre: limpiarNombre(nombre), correo: norm(correo), telefono: "", foto: "", pass: "",
        proveedor: proveedor, rol: "usuario", activo: true, nuevo: true,
        creado: new Date().toISOString(), ultimoAcceso: new Date().toISOString()
      };
      const lista = lUsuarios();
      lista.push(raw);
      if (!lGuardar(lista)) return { ok: false, error: "No se pudo guardar la cuenta en este navegador." };
    } else if (raw.activo === false) {
      return { ok: false, error: "Tu cuenta está suspendida. Contacta al administrador." };
    } else {
      lTocarAcceso(raw.correo);
    }
    lAbrirSesion(raw.correo, true);
    return { ok: true, usuario: publico(raw.correo, lBuscar(raw.correo)) };
  }

  //Actualiza el perfil de la persona con sesión iniciada 
  async function actualizar(cambios) {
    await listo;
    const datos = Object.assign({}, cambios);
    delete datos.rol; delete datos.activo; delete datos.id;
    if (datos.contactos !== undefined) datos.contactos = limpiarContactos(datos.contactos);
    if (FB) {
      const user = auth.currentUser;
      if (!user) return { ok: false, error: "Tu sesión expiró. Inicia sesión de nuevo." };
      delete datos.correo; /* el correo de acceso se cambia desde Firebase Auth */
      try {
        await col().doc(user.uid).update(datos);
        return { ok: true, usuario: publico(user.uid, (await col().doc(user.uid).get()).data()) };
      } catch (e) { return { ok: false, error: errFB(e) }; }
    }
    const actual = lCorreoSesion();
    const lista = lUsuarios();
    const i = lista.findIndex((u) => norm(u.correo) === norm(actual));
    if (i < 0) return { ok: false, error: "No se encontró tu cuenta. Inicia sesión de nuevo." };
    if (datos.correo !== undefined) {
      datos.correo = norm(datos.correo);
      if (datos.correo !== norm(actual) && lista.some((u) => norm(u.correo) === datos.correo)) {
        return { ok: false, error: "Ese correo ya está en uso por otra cuenta." };
      }
    }
    Object.assign(lista[i], datos);
    if (!lGuardar(lista)) return { ok: false, error: "No se pudo guardar en este navegador." };
    if (datos.correo && datos.correo !== norm(actual)) {
      [sessionStorage, localStorage].forEach((s) => {
        try { if (s.getItem(K_SESION)) s.setItem(K_SESION, JSON.stringify({ correo: datos.correo })); } catch (e) {}
      });
    }
    return { ok: true, usuario: publico(lista[i].correo, lista[i]) };
  }

  async function recuperar(correo) {
    await listo;
    if (FB) {
      try { await auth.sendPasswordResetEmail(norm(correo)); }
      catch (e) { if (e.code !== "auth/user-not-found") return { ok: false, error: errFB(e) }; }
    }
    return { ok: true };
  }

     //ADMINISTRADor
  const NOMBRES = ["Camila Morales", "Santiago Ordoñez", "Valentina Rojas", "Mateo Ramos", "Sofía Herrera", "Daniel Castro",
    "Mariana Gómez", "Andrés Pardo", "Laura Jiménez", "Juan Pablo Vega", "Isabela Cruz", "Felipe Duarte", "Natalia Rincón",
    "Sebastián Mejía", "Paula Arango", "Nicolás Salazar", "Daniela Peña", "Tomás Beltrán", "Carolina Ruiz", "David Cárdenas"];

  const admin = {
    async listar() {
      await listo;
      if (FB) return (await col().get()).docs.map((d) => publico(d.id, d.data()));
      return lUsuarios().map((u) => publico(u.correo, u));
    },
    escuchar(cb, onError) {
      if (FB) {
        return col().onSnapshot(
          (s) => cb(s.docs.map((d) => publico(d.id, d.data()))),
          (e) => { if (onError) onError(errFB(e)); }
        );
      }
      const f = () => cb(lUsuarios().map((u) => publico(u.correo, u)));
      listo.then(f);
      const h = (ev) => { if (ev.key === K_USUARIOS) f(); };
      w.addEventListener("storage", h);
      return () => w.removeEventListener("storage", h);
    },
    async estado(id, activo) {
      if (FB) {
        try { await col().doc(id).update({ activo: !!activo }); return { ok: true }; }
        catch (e) { return { ok: false, error: errFB(e) }; }
      }
      const lista = lUsuarios();
      const u = lista.find((x) => norm(x.correo) === norm(id));
      if (!u) return { ok: false, error: "No se encontró el usuario." };
      u.activo = !!activo;
      return lGuardar(lista) ? { ok: true } : { ok: false, error: "No se pudo guardar." };
    },
    async rol(id, rol) {
      if (FB) {
        try { await col().doc(id).update({ rol: rol === "admin" ? "admin" : "usuario" }); return { ok: true }; }
        catch (e) { return { ok: false, error: errFB(e) }; }
      }
      const lista = lUsuarios();
      const u = lista.find((x) => norm(x.correo) === norm(id));
      if (!u) return { ok: false, error: "No se encontró el usuario." };
      u.rol = rol === "admin" ? "admin" : "usuario";
      return lGuardar(lista) ? { ok: true } : { ok: false, error: "No se pudo guardar." };
    },
    // Solo modo local: genera usuarios de ejemplo para ver el dashboard con datos
    sembrarDemo(cantidad) {
      if (FB) return { ok: false, error: "Los datos de ejemplo solo existen en modo local." };
      const lista = lUsuarios();
      const metodos = ["", "", "", "Google", "Google", "Facebook", "Apple"];
      const n = cantidad || 45;
      const ahoraMs = Date.now();
      for (let i = 0; i < n; i++) {
        const nombre = NOMBRES[Math.floor(Math.random() * NOMBRES.length)];
        const creado = ahoraMs - Math.random() * 30 * DIA;
        const visto = Math.random() < 0.8 ? Math.max(creado, ahoraMs - Math.random() * 10 * DIA) : null;
        const num = Math.floor(Math.random() * 90000 + 10000);
        lista.push({
          nombre: nombre, correo: "demo" + num + i + "@ejemplo.com",
          telefono: Math.random() < 0.7 ? "+57 3" + String(Math.floor(Math.random() * 1e9)).padStart(9, "0") : "",
          foto: "", pass: "", proveedor: metodos[Math.floor(Math.random() * metodos.length)],
          rol: "usuario", activo: Math.random() < 0.94, nuevo: false, demo: true,
          creado: new Date(creado).toISOString(), ultimoAcceso: visto ? new Date(visto).toISOString() : null
        });
      }
      return lGuardar(lista) ? { ok: true } : { ok: false, error: "No se pudo guardar." };
    },
    borrarDemo() {
      if (FB) return { ok: false, error: "Los datos de ejemplo solo existen en modo local." };
      return lGuardar(lUsuarios().filter((u) => !u.demo)) ? { ok: true } : { ok: false, error: "No se pudo guardar." };
    }
  };

  w.ZoeAuth = {
    modo: FB ? "firebase" : "local",
    listo, validar, sesion, cerrar, iniciar, registrar, social, socialFirebase, actualizar, recuperar, admin
  };
})(window);