(async function () {
  "use strict";

  const $ = (s) => document.querySelector(s);

  /* ===== Sesión: si no hay una cuenta activa se bloquea el perfil ===== */
  const usuario = window.ZoeAuth ? await ZoeAuth.sesion() : null;
  if (!usuario) {
    document.body.classList.add("sin-sesion");
    const m = $("#modalSesion");
    const ahoraNo = m.querySelector("[data-bs-dismiss]");
    if (ahoraNo) ahoraNo.hidden = true;
    new bootstrap.Modal(m, { backdrop: "static", keyboard: false }).show();
    return;
  }

  const datos = {
    nombre: usuario.nombre || "",
    correo: usuario.correo || "",
    telefono: usuario.telefono || "",
    foto: usuario.foto || "",
    contactos: (usuario.contactos || []).slice()
  };
  const MAX_CONTACTOS = 5;
  const esFirebase = ZoeAuth.modo === "firebase";

  const campos = {
    nombre:   { tipo: "text",  auto: "name",  validar: (v) => v.length >= 3 || "Escribe tu nombre completo (mínimo 3 letras)." },
    correo:   { tipo: "email", auto: "email", validar: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "El correo no tiene un formato válido." },
    telefono: { tipo: "tel",   auto: "tel",   validar: (v) => v.replace(/\D/g, "").length >= 7 || "Escribe un teléfono válido (mínimo 7 dígitos)." }
  };

  let editando = false;
  let sinConexion = false;
  /* Modo "Crea tu perfil": cuenta nueva o con datos pendientes */
  const perfilPendiente = () => Object.keys(campos).some((k) => campos[k].validar(String(datos[k] || "").trim()) !== true);
  let creandoPerfil = !!usuario.nuevo || perfilPendiente();

  /* ===== Almacenamiento: se guarda en la cuenta (Firebase o local) ===== */
  async function guardar(cambios) {
    const r = await ZoeAuth.actualizar(cambios);
    if (!r.ok) { avisar(r.error, "error"); return false; }
    return true;
  }

  /* ===== Avisos (toasts de Bootstrap) ===== */
  function avisar(texto, tipo = "info") {
    const iconos = { ok: "fa-circle-check", error: "fa-circle-exclamation", info: "fa-circle-info" };
    const el = document.createElement("div");
    el.className = "toast toast-zoe " + tipo;
    el.setAttribute("role", "alert");
    el.innerHTML = '<div class="toast-body"><i class="fa-solid ' + iconos[tipo] + '"></i><span></span></div>';
    el.querySelector("span").textContent = texto;
    $("#toasts").appendChild(el);
    const t = new bootstrap.Toast(el, { delay: 3200 });
    el.addEventListener("hidden.bs.toast", () => el.remove());
    t.show();
  }

  /* ===== Pintar datos ===== */
  function iniciales(n) {
    return n.trim().split(/\s+/).slice(0, 2).map((p) => p[0] || "").join("").toUpperCase() || "Z";
  }
  function pintarFoto() {
    const foto = $("#foto"), mini = $("#avatarMini");
    if (datos.foto) {
      foto.style.backgroundImage = mini.style.backgroundImage = 'url("' + datos.foto + '")';
      $("#iniciales").textContent = mini.textContent = "";
    } else {
      foto.style.backgroundImage = mini.style.backgroundImage = "";
      $("#iniciales").textContent = mini.textContent = iniciales(datos.nombre);
    }
  }
   function pintarDashboard() {
    const total = Object.keys(campos).length;
    const validos = Object.keys(campos).filter((k) =>
      campos[k].validar(String(datos[k] || "").trim()) === true
    ).length;
    const porcentaje = Math.round((validos / total) * 100);

    $("#dashboardContactos").textContent = datos.contactos.length;
    $("#dashboardPerfilEstado").textContent =
      porcentaje === 100 ? "Completo" : "Pendiente";
    $("#dashboardProgreso").style.width = porcentaje + "%";
    $("#dashboardProgreso").parentElement.setAttribute("aria-valuenow", porcentaje);
    $("#dashboardProgresoTexto").textContent = porcentaje + " % completado";
    $("#dashboardConexion").classList.toggle("offline", sinConexion);
    $("#dashboardConexionTexto").textContent =
      sinConexion ? "Sin conexión" : "Conectado";
  }

  /* Textos del apartado "Crea tu perfil" */
  function pintarModoCrear() {
    $("#avisoCrear").hidden = !creandoPerfil;
    $("#tituloPagina").textContent = creandoPerfil ? "Crea tu Perfil" : "Mi Perfil";
    $("#subtituloPagina").innerHTML = creandoPerfil
      ? '<i class="fa-solid fa-wand-magic-sparkles"></i> Un último paso para empezar'
      : '<i class="fa-solid fa-shield-halved"></i> Espacio seguro y protegido';
    $("#btnEditar").querySelector("span").textContent = creandoPerfil ? "Completar mi perfil" : "Editar Perfil";
    document.title = creandoPerfil ? "ZOE | Crea tu perfil" : "ZOE | Mi Perfil";
  }

  function pintar() {
    document.querySelectorAll("[data-campo]").forEach((el) => {
      el.textContent = datos[el.dataset.campo] || "";
    });
    $("#nombreTitulo").textContent = datos.nombre;
    const anio = usuario.creado ? new Date(usuario.creado).getFullYear() : new Date().getFullYear();
    $("#miembroDesde").textContent = "Miembro ZOE desde " + anio;
    pintarFoto();
    pintarContactos();
    pintarDashboard();
    pintarModoCrear();
  }

  /* ===== Contactos de emergencia (los agrega cada persona) ===== */
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const soloDigitos = (t) => String(t).replace(/\D/g, "");

  function pintarContactos() {
    const ul = $("#listaContactos");
    ul.replaceChildren();
    const lista = datos.contactos;

    lista.forEach((c) => {
      const li = document.createElement("li");
      li.className = "fila-contacto";

      const a = document.createElement("a");
      a.className = "contacto";
      a.href = "tel:" + String(c.telefono).replace(/[^\d+]/g, "");
      const ic = document.createElement("span");
      ic.className = "icono-contacto" + (c.principal ? "" : " azul");
      ic.innerHTML = c.principal ? '<i class="fa-regular fa-heart"></i>' : '<i class="fa-solid fa-user-group"></i>';
      const info = document.createElement("span");
      info.className = "info";
      const nombre = document.createElement("strong");
      nombre.textContent = c.nombre + (c.relacion ? " (" + c.relacion + ")" : "");
      const tel = document.createElement("small");
      tel.textContent = c.telefono;
      info.append(nombre, tel);
      const rol = document.createElement("span");
      rol.className = "rol" + (c.principal ? " principal" : "");
      rol.textContent = c.principal ? "Principal" : "Secundario";
      a.append(ic, info, rol);
      li.append(a);

      if (!c.principal) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-mini";
        b.title = "Hacer principal";
        b.setAttribute("aria-label", "Hacer principal a " + c.nombre);
        b.innerHTML = '<i class="fa-regular fa-star"></i>';
        b.addEventListener("click", () => hacerPrincipal(c.id));
        li.append(b);
      }
      const x = document.createElement("button");
      x.type = "button";
      x.className = "btn-mini peligro";
      x.title = "Eliminar contacto";
      x.setAttribute("aria-label", "Eliminar a " + c.nombre);
      x.innerHTML = '<i class="fa-regular fa-trash-can"></i>';
      x.addEventListener("click", () => eliminarContacto(c.id));
      li.append(x);

      ul.append(li);
    });

    $("#vacioContactos").hidden = lista.length > 0;
    $("#notaContactos").hidden = lista.length === 0;
    $("#btnAgregarContacto").hidden = lista.length >= MAX_CONTACTOS;
    $("#contador").textContent = lista.length + (lista.length === 1 ? " guardado" : " guardados");
    $("#dashboardContactos").textContent = lista.length;
  }

  async function guardarContactos(nueva, mensaje) {
    if (sinConexion) return avisar("Sin conexión: no se pudo guardar.", "error");
    if (!nueva.length) { /* sin contactos: nada que marcar como principal */ }
    else if (!nueva.some((c) => c.principal)) nueva[0].principal = true;
    if (!(await guardar({ contactos: nueva }))) return false;
    datos.contactos = nueva;
    pintarContactos();
    avisar(mensaje, "ok");
    return true;
  }
  function hacerPrincipal(id) {
    guardarContactos(datos.contactos.map((c) => Object.assign({}, c, { principal: c.id === id })), "Contacto principal actualizado.");
  }
  function eliminarContacto(id) {
    const c = datos.contactos.find((x) => x.id === id);
    if (!c || !window.confirm("¿Eliminar a " + c.nombre + " de tus contactos de emergencia?")) return;
    guardarContactos(datos.contactos.filter((x) => x.id !== id), "Contacto eliminado.");
  }

  const modalContacto = new bootstrap.Modal($("#modalContacto"));
  function limpiarFormContacto() {
    $("#formContacto").reset();
    $("#formContacto").querySelectorAll(".campo-input").forEach((i) => i.classList.remove("invalido"));
    $("#formContacto").querySelectorAll(".msg-error").forEach((m) => { m.hidden = true; m.textContent = ""; });
  }
  function errorContacto(id, texto) {
    const input = $("#" + id), msg = input.parentElement.querySelector(".msg-error");
    input.classList.toggle("invalido", texto !== true);
    msg.hidden = texto === true;
    msg.textContent = texto === true ? "" : texto;
    return texto === true;
  }
  $("#btnAgregarContacto").addEventListener("click", () => {
    if (sinConexion) return avisar("Sin conexión: no puedes agregar contactos ahora.", "error");
    if (datos.contactos.length >= MAX_CONTACTOS) return avisar("Puedes guardar hasta " + MAX_CONTACTOS + " contactos.", "info");
    limpiarFormContacto();
    modalContacto.show();
  });
  $("#modalContacto").addEventListener("shown.bs.modal", () => $("#ctNombre").focus());
  $("#formContacto").addEventListener("submit", async (e) => {
    e.preventDefault();
    const nombre = $("#ctNombre").value.trim().replace(/\s+/g, " ");
    const relacion = $("#ctRelacion").value;
    const telefono = $("#ctTelefono").value.trim();

    const okN = errorContacto("ctNombre", ZoeAuth.validar.nombre(nombre));
    const okR = errorContacto("ctRelacion", relacion ? true : "Selecciona el parentesco.");
    let rt = ZoeAuth.validar.telefono(telefono);
    if (rt === true && soloDigitos(telefono) === soloDigitos(datos.telefono)) rt = "Ese es tu propio número. Agrega el de otra persona.";
    if (rt === true && datos.contactos.some((c) => soloDigitos(c.telefono) === soloDigitos(telefono))) rt = "Ya tienes un contacto con ese teléfono.";
    const okT = errorContacto("ctTelefono", rt);
    if (!okN || !okR || !okT) return;

    const nuevo = { id: nuevoId(), nombre, relacion, telefono, principal: datos.contactos.length === 0 };
    if (await guardarContactos(datos.contactos.concat(nuevo), "Contacto agregado.")) modalContacto.hide();
  });

  /* ===== Modo edición ===== */
  function entrarEdicion() {
    if (sinConexion) return avisar("Sin conexión: no puedes editar ahora.", "error");
    editando = true;
    document.querySelectorAll("[data-campo]").forEach((el) => {
      const k = el.dataset.campo, c = campos[k];
      const wrap = document.createElement("div");
      wrap.dataset.edit = k;
      wrap.innerHTML = '<input class="campo-input" id="in-' + k + '" type="' + c.tipo + '" autocomplete="' + c.auto + '"><small class="msg-error" hidden></small>';
      const input = wrap.querySelector("input");
      input.value = datos[k];
      /* Con Firebase el correo de acceso no se edita aquí */
      if (k === "correo" && esFirebase) input.disabled = true;
      el.hidden = true;
      el.after(wrap);
    });
    $("#accionesEdicion").hidden = false;
    $("#btnEditar").disabled = true;
    (campos.nombre.validar(datos.nombre) === true && !datos.telefono ? $("#in-telefono") : $("#in-nombre")).focus();
  }
  function salirEdicion() {
    editando = false;
    document.querySelectorAll("[data-edit]").forEach((w) => w.remove());
    document.querySelectorAll("[data-campo]").forEach((el) => (el.hidden = false));
    $("#accionesEdicion").hidden = true;
    $("#btnEditar").disabled = false;
  }
  function validar() {
    let ok = true;
    Object.keys(campos).forEach((k) => {
      const input = $("#in-" + k), msg = input.parentElement.querySelector(".msg-error");
      const r = campos[k].validar(input.value.trim());
      input.classList.toggle("invalido", r !== true);
      msg.hidden = r === true;
      msg.textContent = r === true ? "" : r;
      if (r !== true) ok = false;
    });
    return ok;
  }

  $("#btnEditar").addEventListener("click", entrarEdicion);
  $("#btnCancelar").addEventListener("click", () => { salirEdicion(); avisar("Cambios descartados."); });
  $("#formPerfil").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sinConexion) return avisar("Sin conexión: no se pudo guardar.", "error");
    if (!validar()) return avisar("Revisa los campos marcados en rojo.", "error");
    const nuevos = {};
    Object.keys(campos).forEach((k) => (nuevos[k] = $("#in-" + k).value.trim()));
    if (esFirebase) delete nuevos.correo;
    if (creandoPerfil) nuevos.nuevo = false;
    if (!(await guardar(nuevos))) return;
    delete nuevos.nuevo;
    Object.assign(datos, nuevos);
    salirEdicion();
    const eraCrear = creandoPerfil;
    creandoPerfil = false;
    pintar();
    avisar(eraCrear ? "¡Perfil creado! Ya puedes usar ZOE." : "Perfil actualizado correctamente.", "ok");
  });

  /* ===== Foto (se reduce de tamaño para guardarla fácil en la cuenta) ===== */
  function reducirImagen(archivo) {
    return new Promise((resolver, rechazar) => {
      const img = new Image();
      const url = URL.createObjectURL(archivo);
      img.onload = () => {
        const max = 320, esc = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * esc);
        c.height = Math.round(img.height * esc);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolver(c.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); rechazar(); };
      img.src = url;
    });
  }
  $("#inputFoto").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) return avisar("Selecciona un archivo de imagen.", "error");
    if (f.size > 5 * 1024 * 1024) return avisar("La imagen debe pesar menos de 5 MB.", "error");
    try {
      const foto = await reducirImagen(f);
      if (!(await guardar({ foto }))) return;
      datos.foto = foto;
      pintarFoto();
      avisar("Foto actualizada.", "ok");
    } catch (err) {
      avisar("No se pudo leer la imagen.", "error");
    }
  });

  /* ===== Notificaciones, ayuda, volver y navegación ===== */
  $("#btnCampana").addEventListener("click", () => $("#puntoNotif").classList.add("oculto"));
  $("#btnAyuda").addEventListener("click", () => avisar("Soporte ZOE: soporte@zoeapp.io", "info"));
  $("#btnAtras").addEventListener("click", () => {
    if (history.length > 1) history.back(); else avisar("No hay una pantalla anterior.", "info");
  });
  document.querySelectorAll(".nav-inferior a[data-seccion]").forEach((a) =>
    a.addEventListener("click", (e) => { e.preventDefault(); avisar("La sección " + a.dataset.seccion + " estará disponible pronto.", "info"); })
  );

  /* ===== Administrador y cerrar sesión ===== */
  if (usuario.rol === "admin") $("#linkAdmin").hidden = false;
  $("#btnCerrarSesion").addEventListener("click", async () => {
    await ZoeAuth.cerrar();
    location.replace("login-zoe.html");
  });
  /* El modal de "Sesión no iniciada" lleva al login: se cierra la sesión para poder entrar de nuevo */
  $("#linkLoginModal").addEventListener("click", async (e) => {
    e.preventDefault();
    await ZoeAuth.cerrar();
    location.href = "login-zoe.html";
  });

  /* ===== Simulaciones ===== */
  $("#simError").addEventListener("click", () => {
    if (!editando) entrarEdicion();
    if (!editando) return;
    $("#in-correo").value = "camila.morales@";
    $("#in-telefono").value = "12";
    validar();
    avisar("Error de validación: corrige los campos marcados.", "error");
  });

  function ponerOffline(valor) {
    sinConexion = valor;
    $("#bannerOffline").classList.toggle("visible", valor);
    $("#simOffline").lastChild.textContent = valor ? " Restablecer Conexión" : " Simular Sin Conexión";
    pintarDashboard();
  }
  $("#simOffline").addEventListener("click", () => ponerOffline(!sinConexion));
  $("#btnReconectar").addEventListener("click", () => {
    if (navigator.onLine) { ponerOffline(false); avisar("Conexión restablecida.", "ok"); }
    else avisar("Sigues sin conexión a internet.", "error");
  });
  window.addEventListener("offline", () => ponerOffline(true));
  window.addEventListener("online", () => { ponerOffline(false); avisar("Conexión restablecida.", "ok"); });

  $("#simSesion").addEventListener("click", () => new bootstrap.Modal($("#modalSesion")).show());

  pintar();
  if (!navigator.onLine) ponerOffline(true);

  /* ===== Al llegar desde el login: se abre directo el apartado "Crea tu perfil" ===== */
  if (creandoPerfil) {
    const primerNombre = (datos.nombre.split(" ")[0] || "").trim();
    avisar("¡Bienvenido a ZOE" + (primerNombre ? ", " + primerNombre : "") + "! Crea tu perfil.", "ok");
    setTimeout(() => { if (!editando) entrarEdicion(); }, 500);
  }
})();