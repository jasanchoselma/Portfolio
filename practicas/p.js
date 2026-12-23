/* Páginas /practicas/: idioma (mismo ajuste que la portada), filtro y ficha de cada práctica */
(function(){
  var de = document.documentElement, l = "es";
  de.classList.add("js");
  try { l = localStorage.getItem("lang") || ((navigator.language || "es").slice(0, 2) === "es" ? "es" : "en"); } catch(_) {}
  de.lang = l === "en" ? "en" : "es";

  document.addEventListener("DOMContentLoaded", function(){
    var $ = function(s){ return document.querySelector(s); }, $$ = function(s){ return [].slice.call(document.querySelectorAll(s)); };
    var lb = $("#lang"), qi = $("#q"), ph = qi && qi.placeholder;
    function setPh(){ if(qi) qi.placeholder = de.lang === "en" ? qi.dataset.phEn : ph; }
    setPh();
    if(lb) lb.addEventListener("click", function(){ de.lang = de.lang === "en" ? "es" : "en"; try { localStorage.setItem("lang", de.lang); } catch(_) {} setPh(); });

    /* el canto de las tarjetas se enciende donde está el cursor */
    if(matchMedia("(hover:hover) and (pointer:fine)").matches) document.addEventListener("pointermove", function(e){
      var c = e.target.closest && e.target.closest(".pc,.ft,.blk,.others a"); if(!c) return;
      var r = c.getBoundingClientRect(); c.style.setProperty("--gx", e.clientX - r.left + "px"); c.style.setProperty("--gy", e.clientY - r.top + "px");
    }, { passive: true });

    var list = $("#list"); if(!list) return;
    var items = $$(".pc"), dlg = $("#fx"), body = $("#fx-body"), slug = document.body.dataset.slug || "", cur = -1, opener = null;

    /* ---- ficha ---- */
    function fill(i, swap){
      var a = items[i]; if(!a) return; cur = i;
      var id = a.id, n = items.length, pv = items[(i - 1 + n) % n], nx = items[(i + 1) % n];
      $(".fx-head").setAttribute("data-file", id + ".md");
      $("#fx-path").textContent = "~/practicas/" + slug + "/" + id + ".md";
      $("#fx-meta").innerHTML = a.querySelector(".pc-meta").innerHTML;
      $("#fx-t").innerHTML = a.querySelector("h3").innerHTML;
      body.innerHTML = a.querySelector(".pc-full").innerHTML;
      $("#fx-prev .t").innerHTML = pv.querySelector(".code").textContent + " · " + pv.querySelector("h3").innerHTML;
      $("#fx-next .t").innerHTML = nx.querySelector(".code").textContent + " · " + nx.querySelector("h3").innerHTML;
      if(swap){ body.classList.remove("swap"); void body.offsetWidth; body.classList.add("swap"); dlg.scrollTop = 0; }
      try { history.replaceState(null, "", "#" + id); } catch(_) {}
    }
    function open(i){
      if(!dlg || !dlg.showModal){ location.hash = items[i].id; return; }
      if(dlg.open){ fill(i, true); return; }
      opener = document.activeElement; fill(i, false); dlg.showModal(); de.classList.add("fx-lock"); dlg.scrollTop = 0;
    }
    function idx(id){ for(var k = 0; k < items.length; k++) if(items[k].id === id) return k; return -1; }
    if(dlg){
      $("#fx-close").addEventListener("click", function(){ dlg.close(); });
      $("#fx-prev").addEventListener("click", function(){ fill((cur - 1 + items.length) % items.length, true); });
      $("#fx-next").addEventListener("click", function(){ fill((cur + 1) % items.length, true); });
      dlg.addEventListener("click", function(e){ if(e.target === dlg) dlg.close(); });
      dlg.addEventListener("keydown", function(e){
        if(e.key === "ArrowRight"){ e.preventDefault(); fill((cur + 1) % items.length, true); }
        if(e.key === "ArrowLeft"){ e.preventDefault(); fill((cur - 1 + items.length) % items.length, true); }
      });
      dlg.addEventListener("close", function(){
        de.classList.remove("fx-lock"); var a = items[cur];
        try { history.replaceState(null, "", location.pathname + location.search); } catch(_) {}
        if(a){ (opener && opener.isConnected ? opener : a.querySelector(".pc-hit")).focus({ preventScroll: true }); }
      });
    }
    // tarjetas y destacadas abren la ficha sin saltar
    document.addEventListener("click", function(e){
      var t = e.target.closest && e.target.closest('a[href^="#"]'); if(!t) return;
      var i = idx(t.getAttribute("href").slice(1)); if(i < 0) return;
      e.preventDefault(); open(i);
    });
    // enlace directo (#ips-04)
    function openHash(){ var i = idx(location.hash.slice(1)); if(i > -1){ items[i].scrollIntoView({ block: "center" }); open(i); } }
    openHash(); addEventListener("hashchange", openHash);

    /* ---- filtro ---- */
    var q = $("#q"), none = $("#none"), on = null;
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
  });
})();
