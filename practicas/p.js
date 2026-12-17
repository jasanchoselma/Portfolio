/* Páginas /practicas/: idioma (mismo ajuste que la portada), filtro y enlaces a cada práctica */
(function(){
  var de = document.documentElement, l = "es";
  try { l = localStorage.getItem("lang") || ((navigator.language || "es").slice(0, 2) === "es" ? "es" : "en"); } catch(_) {}
  de.lang = l === "en" ? "en" : "es";

  document.addEventListener("DOMContentLoaded", function(){
    var $ = function(s){ return document.querySelector(s); }, $$ = function(s){ return [].slice.call(document.querySelectorAll(s)); };
    var lb = $("#lang"), qi = $("#q"), ph = qi && qi.placeholder;
    function setPh(){ if(qi) qi.placeholder = de.lang === "en" ? qi.dataset.phEn : ph; }
    setPh();
    if(lb) lb.addEventListener("click", function(){ de.lang = de.lang === "en" ? "es" : "en"; try { localStorage.setItem("lang", de.lang); } catch(_) {} setPh(); });

    // abrir la práctica del enlace (#ips-04) y las de las tarjetas destacadas
    function openHash(){ var id = location.hash.slice(1); if(!id) return; var d = document.getElementById(id); if(d && d.tagName === "DETAILS") d.open = true; }
    openHash(); addEventListener("hashchange", openHash);

    var list = $("#list"); if(!list) return;
    var items = $$(".pr"), q = $("#q"), none = $("#none"), on = null;
    function apply(){
      var s = (q.value || "").trim().toLowerCase(), n = 0;
      items.forEach(function(d){
        var ok = (!on || d.dataset.tags.split("|").indexOf(on) > -1) && (!s || d.dataset.s.indexOf(s) > -1);
        d.hidden = !ok; if(ok) n++;
      });
      none.hidden = n > 0;
    }
    q.addEventListener("input", apply);
    $$(".chip").forEach(function(c){
      c.setAttribute("aria-pressed", "false");
      c.addEventListener("click", function(){
        on = on === c.dataset.t ? null : c.dataset.t;
        $$(".chip").forEach(function(x){ x.setAttribute("aria-pressed", String(x.dataset.t === on)); });
        apply();
      });
    });
    var xb = $("#xall");
    if(xb) xb.addEventListener("click", function(){ var open = items.some(function(d){ return !d.open; }); items.forEach(function(d){ d.open = open; }); });
  });
})();
