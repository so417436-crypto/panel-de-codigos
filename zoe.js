/* ZOE · comportamientos pequeños compartidos por todas las pantallas. */
(function () {
  "use strict";

  /* 1. Confirmación: cualquier <form data-confirmar="texto"> pregunta antes de enviarse. */
  document.addEventListener("submit", function (e) {
    var texto = e.target.getAttribute && e.target.getAttribute("data-confirmar");
    if (texto && !window.confirm(texto)) e.preventDefault();
  });

  /* 2. Mostrar / ocultar contraseña (botón del ojo). */
  document.querySelectorAll(".toggle-password").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var campo = document.getElementById(btn.dataset.target);
      if (!campo) return;
      var oculto = campo.type === "password";
      campo.type = oculto ? "text" : "password";
      btn.innerHTML = oculto ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
      btn.setAttribute("aria-label", oculto ? "Ocultar contraseña" : "Mostrar contraseña");
    });
  });

  /* 3. Fuerza de la contraseña (solo en registro y restablecer). El servidor valida de nuevo. */
  var pass = document.getElementById("password");
  var barra = document.getElementById("fuerzaBarra");
  if (pass && barra && document.getElementById("reglas")) {
    var pintar = function () {
      var v = pass.value;
      var reglas = { len: v.length >= 8, may: /[A-Z]/.test(v), min: /[a-z]/.test(v), num: /\d/.test(v) };
      document.querySelectorAll("#reglas li").forEach(function (li) { li.classList.toggle("ok", reglas[li.dataset.regla]); });
      var cumplidas = Object.keys(reglas).filter(function (k) { return reglas[k]; }).length;
      var puntos = cumplidas + (cumplidas === 4 && /[^A-Za-z0-9]/.test(v) ? 1 : 0);
      var pct = v ? puntos * 20 : 0;
      barra.style.width = pct + "%";
      barra.className = "progress-bar " + (puntos <= 2 ? "bg-danger" : puntos === 3 ? "bg-warning" : "bg-success");
      barra.parentElement.setAttribute("aria-valuenow", pct);
    };
    pass.addEventListener("input", pintar);
    pintar();
  }
})();
