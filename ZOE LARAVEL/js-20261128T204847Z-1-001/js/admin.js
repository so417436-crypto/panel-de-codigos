
(async function () {
  "use strict";

  const A = window.ZoeAuth;
  const $ = (s) => document.querySelector(s);
  const DIA = 86400000;
  const PAGINA = 25;

  // ===== Acceso: solo administradores ===== //
  const yo = await A.sesion();
  if (!yo) { location.replace("login-zoe.html"); return; }
  if (yo.rol !== "admin") { $("#accesoDenegado").hidden = false; return; }
  $("#panel").hidden = false;

  const chipModo = $("#chipModo");
  chipModo.textContent = A.modo === "firebase" ? "Firebase" : "Modo local";
  chipModo.classList.toggle("firebase", A.modo === "firebase");
  if (A.modo === "local") $("#accionesDemo").hidden = false;

  // ===== Avisos y confirmación =====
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
  function confirmar(texto) {
    return new Promise((resolver) => {
      const modal = bootstrap.Modal.getOrCreateInstance($("#modalConfirmar"));
      const btn = $("#btnConfirmarSi");
      let respondido = false;
      $("#textoConfirmar").textContent = texto;
      const si = () => { respondido = true; modal.hide(); resolver(true); };
      btn.addEventListener("click", si, { once: true });
      $("#modalConfirmar").addEventListener("hidden.bs.modal", () => {
        btn.removeEventListener("click", si);
        if (!respondido) resolver(false);
      }, { once: true });
      modal.show();
    });
  }

  // datos
  let usuarios = [];
  let limite = PAGINA;
  const charts = {};

  const perfilCompleto = (u) =>
    A.validar.nombre(u.nombre) === true && A.validar.correo(u.correo) === true && A.validar.telefono(u.telefono) === true;
  const metodo = (u) => u.proveedor || "Correo y contraseña";
  const inicioDia = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const dm = (t) => { const d = new Date(t); return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"); };
  const fecha = (t) => (t ? new Date(t).toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" }) : "—");
  function relativo(t) {
    if (!t) return "Nunca";
    const m = Math.round((Date.now() - t) / 60000);
    if (m < 1) return "Ahora";
    if (m < 60) return "Hace " + m + " min";
    if (m < 1440) return "Hace " + Math.round(m / 60) + " h";
    return "Hace " + Math.round(m / 1440) + " d";
  }
  const iniciales = (n) => (n || "").trim().split(/\s+/).slice(0, 2).map((p) => p[0] || "").join("").toUpperCase() || "Z";

  // Indicadores 
  function pintarIndicadores() {
    const ahora = Date.now();
    const total = usuarios.length;
    const nuevos = usuarios.filter((u) => u.creado >= ahora - 7 * DIA).length;
    const previos = usuarios.filter((u) => u.creado >= ahora - 14 * DIA && u.creado < ahora - 7 * DIA).length;
    const activos = usuarios.filter((u) => u.ultimoAcceso >= ahora - 7 * DIA).length;
    const completos = usuarios.filter(perfilCompleto).length;
    const suspendidos = usuarios.filter((u) => !u.activo).length;
    const admins = usuarios.filter((u) => u.rol === "admin").length;
    const pct = (n) => (total ? Math.round((n / total) * 100) : 0);

    $("#kTotal").textContent = total;
    $("#kTotalSub").textContent = admins + " admin · " + suspendidos + " suspendidos";
    $("#kNuevos").textContent = nuevos;
    const dif = nuevos - previos;
    const sub = $("#kNuevosSub");
    sub.textContent = (dif > 0 ? "+" : "") + dif + " vs. semana anterior";
    sub.className = dif > 0 ? "delta-sube" : dif < 0 ? "delta-baja" : "";
    $("#kActivos").textContent = activos;
    $("#kActivosSub").textContent = pct(activos) + " % del total";
    $("#kCompletos").textContent = pct(completos) + " %";
    $("#kCompletosSub").textContent = (total - completos) + " pendientes";
  }

  // Gráficos 
  const COLOR = { lila: "#6D5CF6", celeste: "#38BDF8", claro: "#B79CFF", ok: "#2FAE7B", err: "#E0476B", gris: "#C9CCE0", ambar: "#F5B83D" };

  function grafico(id, config) {
    if (!window.Chart) return;
    if (charts[id]) { charts[id].data = config.data; charts[id].update(); return; }
    charts[id] = new Chart($("#" + id), config);
  }
  const base = { responsive: true, maintainAspectRatio: false };

  function pintarGraficos() {
    if (!window.Chart) { avisar("No se pudieron cargar los gráficos (revisa tu conexión).", "error"); return; }
    Chart.defaults.font.family = "'Montserrat',system-ui,sans-serif";
    Chart.defaults.color = "#7A7F9A";

    const hoy = inicioDia(Date.now());
    const n = Number($("#rango").value);

    // Registros por día
    const etiquetas = [], valores = [];
    for (let i = n - 1; i >= 0; i--) {
      const ini = hoy - i * DIA;
      etiquetas.push(dm(ini));
      valores.push(usuarios.filter((u) => u.creado >= ini && u.creado < ini + DIA).length);
    }
    grafico("gRegistros", {
      type: "line",
      data: { labels: etiquetas, datasets: [{ label: "Registros", data: valores, borderColor: COLOR.lila, backgroundColor: "rgba(109,92,246,.14)", fill: true, tension: 0.35, pointRadius: n > 14 ? 0 : 3, pointBackgroundColor: COLOR.lila }] },
      options: Object.assign({}, base, { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false }, ticks: { maxTicksLimit: 10 } } } })
    });

    // Método de registro
    const conteo = {};
    usuarios.forEach((u) => { conteo[metodo(u)] = (conteo[metodo(u)] || 0) + 1; });
    const nombres = Object.keys(conteo);
    grafico("gMetodos", {
      type: "doughnut",
      data: { labels: nombres.length ? nombres : ["Sin datos"], datasets: [{ data: nombres.length ? nombres.map((k) => conteo[k]) : [1], backgroundColor: nombres.length ? [COLOR.lila, COLOR.celeste, COLOR.claro, COLOR.ambar, COLOR.ok].slice(0, nombres.length) : [COLOR.gris], borderWidth: 0 }] },
      options: Object.assign({}, base, { cutout: "62%", plugins: { legend: { position: "bottom", labels: { boxWidth: 10, usePointStyle: true } } } })
    });

    // Último acceso por día (7 días)
    const et7 = [], v7 = [];
    for (let i = 6; i >= 0; i--) {
      const ini = hoy - i * DIA;
      et7.push(dm(ini));
      v7.push(usuarios.filter((u) => u.ultimoAcceso >= ini && u.ultimoAcceso < ini + DIA).length);
    }
    grafico("gActividad", {
      type: "bar",
      data: { labels: et7, datasets: [{ label: "Usuarios", data: v7, backgroundColor: COLOR.celeste, borderRadius: 8, maxBarThickness: 38 }] },
      options: Object.assign({}, base, { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } }, x: { grid: { display: false } } } })
    });

    //Perfiles y estado de cuentas 
    const completos = usuarios.filter((u) => u.activo && perfilCompleto(u)).length;
    const pendientes = usuarios.filter((u) => u.activo && !perfilCompleto(u)).length;
    const susp = usuarios.filter((u) => !u.activo).length;
    const hay = completos + pendientes + susp > 0;
    grafico("gPerfiles", {
      type: "doughnut",
      data: { labels: hay ? ["Perfil completo", "Perfil pendiente", "Suspendidos"] : ["Sin datos"], datasets: [{ data: hay ? [completos, pendientes, susp] : [1], backgroundColor: hay ? [COLOR.ok, COLOR.ambar, COLOR.err] : [COLOR.gris], borderWidth: 0 }] },
      options: Object.assign({}, base, { cutout: "62%", plugins: { legend: { position: "bottom", labels: { boxWidth: 10, usePointStyle: true } } } })
    });
  }

  //Tabla de usuarios 
  function filtrados() {
    const q = $("#buscar").value.trim().toLowerCase();
    const f = $("#filtro").value;
    return usuarios
      .filter((u) => !q || u.nombre.toLowerCase().includes(q) || u.correo.toLowerCase().includes(q))
      .filter((u) =>
        f === "activos" ? u.activo :
        f === "suspendidos" ? !u.activo :
        f === "admins" ? u.rol === "admin" :
        f === "pendientes" ? !perfilCompleto(u) : true)
      .sort((a, b) => b.creado - a.creado);
  }

  function el(tag, clase, texto) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto !== undefined) e.textContent = texto;
    return e;
  }
  function celda(clase, ...hijos) {
    const td = el("td", clase);
    hijos.forEach((h) => td.append(h));
    return td;
  }

  function pintarTabla() {
    const lista = filtrados();
    const tbody = $("#tbodyUsuarios");
    tbody.replaceChildren();
    $("#contadorUsuarios").textContent = lista.length + " de " + usuarios.length;

    lista.slice(0, limite).forEach((u) => {
      const tr = document.createElement("tr");
      const yoMismo = u.id === yo.id;

      const av = el("span", "avatar-tabla", u.foto ? "" : iniciales(u.nombre));
      if (u.foto) av.style.backgroundImage = 'url("' + u.foto.replace(/"/g, "%22") + '")';
      const info = el("div");
      info.append(el("strong", "", (u.nombre || "Sin nombre") + (yoMismo ? " (tú)" : "")), el("small", "", u.correo));
      const usuarioCel = el("div", "celda-usuario");
      usuarioCel.append(av, info);
      tr.append(celda("", usuarioCel));

      tr.append(celda("d-none d-md-table-cell", el("span", "", metodo(u))));
      tr.append(celda("d-none d-lg-table-cell", el("span", "", fecha(u.creado))));
      tr.append(celda("d-none d-lg-table-cell", el("span", "", relativo(u.ultimoAcceso))));

      const completo = perfilCompleto(u);
      tr.append(celda("d-none d-sm-table-cell", el("span", "chip " + (completo ? "chip-ok" : "chip-pend"), completo ? "Completo" : "Pendiente")));

      const estado = el("span", "chip " + (!u.activo ? "chip-susp" : u.rol === "admin" ? "chip-adm" : "chip-ok"),
        !u.activo ? "Suspendido" : u.rol === "admin" ? "Admin" : "Activo");
      tr.append(celda("", estado));

      const bEstado = el("button", "btn-tabla" + (u.activo ? " peligro" : ""), u.activo ? "Suspender" : "Reactivar");
      bEstado.type = "button";
      bEstado.disabled = yoMismo;
      bEstado.addEventListener("click", () => cambiarEstado(u));
      const bRol = el("button", "btn-tabla", u.rol === "admin" ? "Quitar admin" : "Hacer admin");
      bRol.type = "button";
      bRol.disabled = yoMismo;
      bRol.addEventListener("click", () => cambiarRol(u));
      const acciones = el("div", "acciones-tabla");
      acciones.append(bEstado, bRol);
      tr.append(celda("text-end", acciones));

      tbody.append(tr);
    });

    $("#vacio").hidden = lista.length > 0;
    $("#btnMas").hidden = lista.length <= limite;
  }

  async function cambiarEstado(u) {
    const suspender = u.activo;
    const ok = await confirmar(suspender
      ? "¿Suspender a " + u.nombre + "? No podrá iniciar sesión hasta que lo reactives."
      : "¿Reactivar la cuenta de " + u.nombre + "?");
    if (!ok) return;
    const r = await A.admin.estado(u.id, !suspender);
    if (!r.ok) return avisar(r.error, "error");
    avisar(suspender ? "Cuenta suspendida." : "Cuenta reactivada.", "ok");
    refrescar();
  }
  async function cambiarRol(u) {
    const hacer = u.rol !== "admin";
    const ok = await confirmar(hacer
      ? "¿Dar permisos de administrador a " + u.nombre + "?"
      : "¿Quitar los permisos de administrador a " + u.nombre + "?");
    if (!ok) return;
    const r = await A.admin.rol(u.id, hacer ? "admin" : "usuario");
    if (!r.ok) return avisar(r.error, "error");
    avisar(hacer ? "Ahora es administrador." : "Permisos de administrador retirados.", "ok");
    refrescar();
  }
  function pintarTodo() {
    pintarIndicadores();
    pintarGraficos();
    pintarTabla();
    $("#textoActualizado").textContent = "Actualizado " + new Date().toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" });
  }
  async function refrescar() {
    usuarios = await A.admin.listar();
    pintarTodo();
  }


  $("#rango").addEventListener("change", pintarGraficos);
  $("#buscar").addEventListener("input", () => { limite = PAGINA; pintarTabla(); });
  $("#filtro").addEventListener("change", () => { limite = PAGINA; pintarTabla(); });
  $("#btnMas").addEventListener("click", () => { limite += PAGINA; pintarTabla(); });
  $("#btnActualizar").addEventListener("click", async () => { await refrescar(); avisar("Datos actualizados.", "ok"); });
  $("#btnSalir").addEventListener("click", async () => { await A.cerrar(); location.replace("login-zoe.html"); });

  $("#btnDemo").addEventListener("click", async () => {
    const r = A.admin.sembrarDemo(45);
    if (!r.ok) return avisar(r.error, "error");
    await refrescar();
    avisar("Se agregaron 45 usuarios de ejemplo.", "ok");
  });
  $("#btnBorrarDemo").addEventListener("click", async () => {
    const r = A.admin.borrarDemo();
    if (!r.ok) return avisar(r.error, "error");
    await refrescar();
    avisar("Datos de ejemplo eliminados.", "ok");
  });

  //  neutraliza fórmulas para que Excel no las ejecute
  function celdaCsv(v) {
    let s = String(v === undefined || v === null ? "" : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return '"' + s.replace(/"/g, '""') + '"';
  }
  $("#btnCsv").addEventListener("click", () => {
    const filas = [["Nombre", "Correo", "Teléfono", "Método", "Rol", "Estado", "Perfil", "Registro", "Último acceso"]];
    filtrados().forEach((u) => filas.push([
      u.nombre, u.correo, u.telefono, metodo(u), u.rol, u.activo ? "Activo" : "Suspendido",
      perfilCompleto(u) ? "Completo" : "Pendiente", u.creado ? new Date(u.creado).toISOString().slice(0, 10) : "",
      u.ultimoAcceso ? new Date(u.ultimoAcceso).toISOString().slice(0, 16).replace("T", " ") : ""
    ]));
    const csv = "\ufeff" + filas.map((f) => f.map(celdaCsv).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "usuarios-zoe.csv";
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

   Datos-en-vivo
  A.admin.escuchar(
    (lista) => { usuarios = lista; pintarTodo(); },
    (error) => avisar(error, "error")
  );
})();