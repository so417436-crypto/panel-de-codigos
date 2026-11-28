
(async function () {
  "use strict";

  const A = window.ZoeAuth;
  const $ = (s) => document.querySelector(s);

  
  const destino = (u) => (u.rol === "admin" ? "admin.html" : "perfil.html");

  /* Si ya hay sesión activa se entra directo */
  const activa = await A.sesion();
  if (activa) { location.replace(destino(activa)); return; }

  /* ===== Ayudas de validación ===== */
  function validarCampo(input, fn) {
    const campo = input.closest(".campo");
    const msg = campo.querySelector(".msg-error");
    const esCasilla = input.type === "checkbox";
    const r = fn(esCasilla ? input.checked : input.value);
    const ok = r === true;
    campo.classList.toggle("invalido", !ok);
    campo.classList.toggle("valido", ok && !esCasilla);
    input.setAttribute("aria-invalid", String(!ok));
    msg.hidden = ok;
    msg.textContent = ok ? "" : r;
    return ok;
  }
  function enlazar(input, fn) {
    const esCasilla = input.type === "checkbox";
    if (!esCasilla) input.addEventListener("blur", () => { if (input.value !== "") validarCampo(input, fn); });
    input.addEventListener(esCasilla ? "change" : "input", () => {
      const c = input.closest(".campo");
      if (c.classList.contains("invalido") || c.classList.contains("valido")) validarCampo(input, fn);
    });
  }
  function marcarError(input, texto) {
    const campo = input.closest(".campo");
    const msg = campo.querySelector(".msg-error");
    campo.classList.remove("valido");
    campo.classList.add("invalido");
    input.setAttribute("aria-invalid", "true");
    if (texto) { msg.textContent = texto; msg.hidden = false; }
  }
  function ocultarPassword(btn) {
    const inp = document.getElementById(btn.dataset.target);
    if (!inp) return;
    inp.type = "password";
    btn.innerHTML = '<i class="fa-solid fa-eye"></i>';
    btn.setAttribute("aria-label", "Mostrar contraseña");
  }
  function limpiarFormulario(form) {
    form.reset();
    form.querySelectorAll(".campo").forEach((c) => c.classList.remove("invalido", "valido"));
    form.querySelectorAll(".msg-error").forEach((m) => { m.hidden = true; m.textContent = ""; });
    form.querySelectorAll("input").forEach((i) => i.removeAttribute("aria-invalid"));
    form.querySelectorAll(".mensaje").forEach((m) => { m.textContent = ""; m.className = "mensaje"; });
    form.querySelectorAll(".toggle-password").forEach(ocultarPassword);
  }
  const mostrarMensaje = (el, texto, tipo) => { el.className = "mensaje " + tipo; el.textContent = texto; };
  function cargando(btn, activo, texto) {
    if (activo) {
      btn.dataset.html = btn.innerHTML;
      btn.classList.add("loading");
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> ' + texto;
    } else {
      btn.classList.remove("loading");
      if (btn.dataset.html) btn.innerHTML = btn.dataset.html;
    }
  }
  const irA = (u) => setTimeout(() => location.replace(destino(u)), 800);

  document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", () => {
      const inp = document.getElementById(btn.dataset.target);
      const oculto = inp.type === "password";
      inp.type = oculto ? "text" : "password";
      btn.innerHTML = oculto ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
      btn.setAttribute("aria-label", oculto ? "Ocultar contraseña" : "Mostrar contraseña");
    });
  });

  //0. PESTAÑAS: USUARIO / ADMINISTRADOR
     
  let modoAdmin = false;
  function cambiarModo(admin) {
    modoAdmin = admin;
    $("#tabUsuario").classList.toggle("activo", !admin);
    $("#tabAdmin").classList.toggle("activo", admin);
    $("#tabUsuario").setAttribute("aria-pressed", String(!admin));
    $("#tabAdmin").setAttribute("aria-pressed", String(admin));
    $("#tituloBienvenida").textContent = admin ? "Acceso administrador" : "¡Bienvenido!";
    $("#subBienvenida").textContent = admin ? "Ingresa con tu cuenta de administrador" : "Ingresa a tu cuenta para continuar";
    $("#bloqueUsuario").hidden = admin;
    $("#notaAdmin").hidden = !(admin && A.modo === "local");
    limpiarFormulario($("#loginForm"));
  }
  $("#tabUsuario").addEventListener("click", () => cambiarModo(false));
  $("#tabAdmin").addEventListener("click", () => cambiarModo(true));

  //1. INICIAR SESIÓN
     
  const loginForm = $("#loginForm");
  const usuario = $("#usuario");
  const password = $("#password");
  const mensaje = $("#mensaje");
  const botonLogin = loginForm.querySelector(".btn-login");

  enlazar(usuario, A.validar.correo);
  enlazar(password, A.validar.password);

  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    mensaje.className = "mensaje";
    mensaje.textContent = "";

    const okCorreo = validarCampo(usuario, A.validar.correo);
    const okClave = validarCampo(password, A.validar.password);
    if (!okCorreo || !okClave) {
      mostrarMensaje(mensaje, "Revisa los campos marcados en rojo.", "error");
      (okCorreo ? password : usuario).focus();
      return;
    }

    cargando(botonLogin, true, "Ingresando...");
    const r = await A.iniciar(usuario.value, password.value, $("#recordarme").checked);
    cargando(botonLogin, false);

    if (!r.ok) {
      if (r.campo === "correo") marcarError(usuario, r.error);
      else if (r.campo === "password") marcarError(password, r.error);
      else { marcarError(usuario); marcarError(password); }
      mostrarMensaje(mensaje, r.error, "error");
      return;
    }
    if (modoAdmin && r.usuario.rol !== "admin") {
      await A.cerrar();
      marcarError(usuario);
      mostrarMensaje(mensaje, "Esta cuenta no tiene permisos de administrador.", "error");
      return;
    }
    mostrarMensaje(mensaje, "¡Inicio de sesión realizado correctamente!", "success");
    irA(r.usuario);
  });

  //2. CREAR CUENTA
     
  const modalRegistro = $("#modalRegistro");
  const registroForm = $("#registroForm");
  const regNombre = $("#regNombre");
  const regCorreo = $("#regCorreo");
  const regTelefono = $("#regTelefono");
  const regPassword = $("#regPassword");
  const regConfirmar = $("#regConfirmar");
  const regTerminos = $("#regTerminos");
  const regMensaje = $("#regMensaje");
  const botonRegistro = $("#btnRegistro");
  const barra = $("#fuerzaBarra");

  const validarConfirmar = (v) => v === regPassword.value || "Las contraseñas no coinciden.";
  const validarTerminos = (marcado) => marcado || "Debes aceptar los términos para crear tu cuenta.";

  enlazar(regNombre, A.validar.nombre);
  enlazar(regCorreo, A.validar.correo);
  enlazar(regTelefono, A.validar.telefono);
  enlazar(regPassword, A.validar.passwordNueva);
  enlazar(regConfirmar, validarConfirmar);
  enlazar(regTerminos, validarTerminos);

  function pintarFuerza(v) {
    const reglas = { len: v.length >= 8, may: /[A-Z]/.test(v), min: /[a-z]/.test(v), num: /\d/.test(v) };
    document.querySelectorAll("#reglas li").forEach((li) => li.classList.toggle("ok", reglas[li.dataset.regla]));
    const cumplidas = Object.values(reglas).filter(Boolean).length;
    const puntos = cumplidas + (cumplidas === 4 && /[^A-Za-z0-9]/.test(v) ? 1 : 0);
    const pct = v ? puntos * 20 : 0;
    barra.style.width = pct + "%";
    barra.className = "progress-bar " + (puntos <= 2 ? "bg-danger" : puntos === 3 ? "bg-warning" : "bg-success");
    barra.parentElement.setAttribute("aria-valuenow", pct);
  }
  regPassword.addEventListener("input", () => {
    pintarFuerza(regPassword.value);
    const c = regConfirmar.closest(".campo");
    if (regConfirmar.value && (c.classList.contains("invalido") || c.classList.contains("valido"))) {
      validarCampo(regConfirmar, validarConfirmar);
    }
  });

  registroForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    regMensaje.className = "mensaje";
    regMensaje.textContent = "";

    const resultados = [
      validarCampo(regNombre, A.validar.nombre),
      validarCampo(regCorreo, A.validar.correo),
      validarCampo(regTelefono, A.validar.telefono),
      validarCampo(regPassword, A.validar.passwordNueva),
      validarCampo(regConfirmar, validarConfirmar),
      validarCampo(regTerminos, validarTerminos)
    ];
    if (resultados.includes(false)) {
      mostrarMensaje(regMensaje, "Revisa los campos marcados en rojo.", "error");
      const primero = registroForm.querySelector(".campo.invalido input");
      if (primero) primero.focus();
      return;
    }

    cargando(botonRegistro, true, "Creando cuenta...");
    const r = await A.registrar({
      nombre: regNombre.value, correo: regCorreo.value,
      telefono: regTelefono.value, password: regPassword.value
    });
    cargando(botonRegistro, false);

    if (!r.ok) {
      if (r.campo === "correo") { marcarError(regCorreo, r.error); regCorreo.focus(); }
      mostrarMensaje(regMensaje, r.error, "error");
      return;
    }
    mostrarMensaje(regMensaje, "¡Cuenta creada! Vamos a crear tu perfil...", "success");
    irA(r.usuario);
  });

  modalRegistro.addEventListener("hidden.bs.modal", () => { limpiarFormulario(registroForm); pintarFuerza(""); });
  modalRegistro.addEventListener("shown.bs.modal", () => regNombre.focus());

  //3. OTROS MEDIOS (Google / Facebook / Apple)
     
  const modalSocial = $("#modalSocial");
  const socialForm = $("#socialForm");
  const socialNombre = $("#socialNombre");
  const socialCorreo = $("#socialCorreo");
  const socialMensaje = $("#socialMensaje");
  let proveedor = "";

  enlazar(socialNombre, A.validar.nombre);
  enlazar(socialCorreo, A.validar.correo);

  document.querySelectorAll(".btn-social").forEach((btn) => {
    btn.addEventListener("click", async () => {
      proveedor = btn.dataset.proveedor;

      /* Con Firebase: ventana oficial del proveedor */
      if (A.modo === "firebase") {
        const destinoMsg = modalRegistro.classList.contains("show") ? regMensaje : mensaje;
        mostrarMensaje(destinoMsg, "Conectando con " + proveedor + "...", "success");
        const r = await A.socialFirebase(proveedor);
        if (!r.ok) return mostrarMensaje(destinoMsg, r.error, "error");
        mostrarMensaje(destinoMsg, "Conectado con " + proveedor + ". Abriendo tu perfil...", "success");
        return irA(r.usuario);
      }

      /* Modo local: ventana de prueba */
      $("#socialTitulo").textContent = "Continuar con " + proveedor;
      const social = bootstrap.Modal.getOrCreateInstance(modalSocial);
      if (modalRegistro.classList.contains("show")) {
        modalRegistro.addEventListener("hidden.bs.modal", () => social.show(), { once: true });
        bootstrap.Modal.getInstance(modalRegistro).hide();
      } else {
        social.show();
      }
    });
  });

  socialForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    socialMensaje.className = "mensaje";
    socialMensaje.textContent = "";
    const okN = validarCampo(socialNombre, A.validar.nombre);
    const okC = validarCampo(socialCorreo, A.validar.correo);
    if (!okN || !okC) {
      mostrarMensaje(socialMensaje, "Revisa los campos marcados en rojo.", "error");
      (okN ? socialCorreo : socialNombre).focus();
      return;
    }
    const r = await A.social(proveedor, socialNombre.value, socialCorreo.value);
    if (!r.ok) return mostrarMensaje(socialMensaje, r.error, "error");
    mostrarMensaje(socialMensaje, "Conectado con " + proveedor + ". Abriendo tu perfil...", "success");
    irA(r.usuario);
  });

  modalSocial.addEventListener("hidden.bs.modal", () => limpiarFormulario(socialForm));
  modalSocial.addEventListener("shown.bs.modal", () => socialNombre.focus());

  //4. RECUPERAR CONTRASEÑA
  const modalRecuperar = $("#modalRecuperar");
  const recuperarForm = $("#recuperarForm");
  const recCorreo = $("#recCorreo");
  const recMensaje = $("#recMensaje");

  enlazar(recCorreo, A.validar.correo);

  recuperarForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    recMensaje.className = "mensaje";
    recMensaje.textContent = "";
    if (!validarCampo(recCorreo, A.validar.correo)) {
      mostrarMensaje(recMensaje, "Escribe un correo válido.", "error");
      return;
    }
    const r = await A.recuperar(recCorreo.value);
    if (!r.ok) return mostrarMensaje(recMensaje, r.error, "error");
    mostrarMensaje(recMensaje, "Si el correo está registrado, te enviaremos las instrucciones.", "success");
  });

  modalRecuperar.addEventListener("hidden.bs.modal", () => limpiarFormulario(recuperarForm));
  modalRecuperar.addEventListener("shown.bs.modal", () => recCorreo.focus());
})();