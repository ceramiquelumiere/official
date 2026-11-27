/* ==========================================================================
   CÉRAMIQUE & LUMIÈRE — COMPORTEMENTS (index.js)
   --------------------------------------------------------------------------
   Ce fichier ne contient QUE ce qui bouge : changement de langue, menu,
   FAQ, galerie. Les textes sont dans index.html, le design dans index.css.
   Vous n’avez PAS besoin de le modifier pour ajouter des photos.

   SOMMAIRE
     1. Changement de langue FR / EN
     2. Menu du téléphone (3 traits)
     3. Questions fréquentes animées (FAQ)
     4. Galerie : vignettes + photo agrandie
   ========================================================================== */


/* ==========================================================================
   1. CHANGEMENT DE LANGUE FR / EN
   Chaque texte traduisible porte deux attributs dans index.html :
   data-fr="…" et data-en="…". Le bouton remplace le texte par l’une ou l’autre
   version, avec un fondu.
   ========================================================================== */
(function(){
  var lang="fr",btn=document.getElementById("lang");

  // Remplace tous les textes par la langue choisie
  function apply(){
    document.documentElement.lang=lang;
    document.querySelectorAll("[data-fr]").forEach(function(e){
      e.innerHTML=e.getAttribute("data-"+lang);
    });
    btn.textContent=lang==="fr"?"EN":"FR";
  }

  var busy=false;
  var noMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  btn.addEventListener("click",function(){
    if(busy)return;                                  // ignore les clics trop rapprochés
    var next=lang==="fr"?"en":"fr";
    if(noMotion){lang=next;apply();return;}          // sans animation si demandé par le système
    busy=true;
    var els=[].slice.call(document.querySelectorAll("[data-fr]")).concat([btn]);

    // a) les textes s’effacent (260 ms)
    var outs=els.map(function(e){
      return e.animate([{opacity:1,filter:"blur(0px)"},{opacity:0,filter:"blur(5px)"}],
                       {duration:260,easing:"ease-in",fill:"forwards"});
    });

    // b) on change la langue, puis les textes réapparaissent (520 ms, en cascade)
    setTimeout(function(){
      lang=next;apply();
      els.forEach(function(e,i){
        e.animate([{opacity:0,filter:"blur(5px)"},{opacity:1,filter:"blur(0px)"}],
                  {duration:520,delay:Math.min(i*9,220),easing:"cubic-bezier(.2,.7,.2,1)",fill:"backwards"});
      });
      outs.forEach(function(a){a.cancel();});
      setTimeout(function(){busy=false;},420);
    },260);
  });
})();


/* ==========================================================================
   2. MENU DU TÉLÉPHONE
   Le bouton (3 traits) ajoute/retire la classe « menu-open » sur la page ;
   c’est le CSS (index.css, sections 5 et 6) qui fait apparaître le menu.
   ========================================================================== */
(function(){
  var burger=document.querySelector(".burger"),body=document.body;

  function set(open){
    body.classList.toggle("menu-open",open);
    burger.setAttribute("aria-expanded",open);
  }

  burger.addEventListener("click",function(){set(!body.classList.contains("menu-open"));});
  document.querySelectorAll(".menu a").forEach(function(a){
    a.addEventListener("click",function(){set(false);});             // un lien referme le menu
  });
  document.addEventListener("keydown",function(e){if(e.key==="Escape")set(false);});
  window.addEventListener("resize",function(){if(window.innerWidth>900)set(false);});  // grand écran : on ferme
})();


/* ==========================================================================
   3. QUESTIONS FRÉQUENTES (FAQ) : ouverture et fermeture en douceur
   Pour ajouter une question : copiez un bloc <details> dans index.html.
   Ce code s’applique automatiquement à TOUTES les questions trouvées :
   rien à modifier ici, quel que soit leur nombre.
   ========================================================================== */
(function(){
  var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("details").forEach(function(d){
    var s=d.querySelector("summary");
    if(!s)return;                                          // bloc sans question : on l’ignore
    // Range tout ce qui suit la question dans une boîte .faq-body (si ce n’est pas déjà fait).
    // Ainsi la réponse peut contenir un ou plusieurs paragraphes, une liste, un lien…
    var c=d.querySelector(":scope > .faq-body");
    if(!c){
      c=document.createElement("div");c.className="faq-body";
      while(s.nextSibling)c.appendChild(s.nextSibling);
      d.appendChild(c);
    }
    var target=d.open;
    if(d.open)d.classList.add("is-open");

    s.addEventListener("click",function(e){
      e.preventDefault();
      var opening=!target;target=opening;
      var cur=d.open?c.getBoundingClientRect().height:0;   // hauteur actuelle (si déjà en mouvement)
      if(d._anim)d._anim.cancel();
      d.classList.toggle("is-open",opening);               // fait tourner le « + » (CSS)
      if(opening)d.open=true;
      var nat=c.offsetHeight,to=opening?nat:0;             // hauteur naturelle de la réponse
      if(reduce){d.open=opening;return;}
      var m=function(h){return nat?(12*h/nat)+"px":"0px";};
      d._anim=c.animate([
        {height:cur+"px",opacity:nat?cur/nat:0,marginTop:m(cur)},
        {height:to+"px",opacity:opening?1:0,marginTop:m(to)}
      ],{duration:opening?420:320,easing:"cubic-bezier(.4,0,.2,1)"});   // 420 ms ouverture, 320 ms fermeture
      d._anim.onfinish=function(){d._anim=null;if(!opening)d.open=false;};
    });
  });
})();


/* ==========================================================================
   4. GALERIE : VIGNETTES + PHOTO AGRANDIE
   Les photos sont décrites dans index.html, section « GALERIE » :
   UNE LIGNE <button class="tile" …> = UNE PHOTO.
   Ce code lit toutes les lignes trouvées, quel que soit leur nombre,
   construit les vignettes et gère l’agrandissement (flèches, clavier,
   balayage du doigt). Rien à changer ici pour ajouter ou retirer des photos.
   ========================================================================== */
(function(){
  var grid=document.getElementById("grid");
  var tiles=[].slice.call(grid.querySelectorAll(".tile[data-photo]"));

  // Protège les textes insérés dans le HTML (guillemets, &, <)
  function esc(t){
    return String(t).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
  }

  // 4a. Lit les attributs de chaque ligne et construit la vignette
  var items=tiles.map(function(t){
    var it={
      src:t.getAttribute("data-photo"),
      fr:t.getAttribute("data-titre")||"",
      cf:t.getAttribute("data-type")||""
    };
    it.en=t.getAttribute("data-titre-en")||it.fr;     // sans version anglaise : on garde le français
    it.ce=t.getAttribute("data-type-en")||it.cf;

    t.innerHTML=
      '<img src="'+esc(it.src)+'" alt="'+esc(it.fr)+'" loading="lazy" decoding="async">'+
      '<span class="cap">'+
        '<b data-fr="'+esc(it.fr)+'" data-en="'+esc(it.en)+'">'+esc(it.fr)+'</b>'+
        '<small data-fr="'+esc(it.cf)+'" data-en="'+esc(it.ce)+'">'+esc(it.cf)+'</small>'+
      '</span>';
    return it;
  });

  // 4b. Fenêtre d’agrandissement (créée une seule fois)
  var lb=document.createElement("div");
  lb.className="lb";lb.setAttribute("role","dialog");lb.setAttribute("aria-modal","true");
  lb.innerHTML=
    '<button class="lb-x" type="button" aria-label="Fermer">&times;</button>'+
    '<button class="lb-p" type="button" aria-label="Précédent">&lsaquo;</button>'+
    '<figure><img alt=""><figcaption></figcaption></figure>'+
    '<button class="lb-n" type="button" aria-label="Suivant">&rsaquo;</button>';
  document.body.appendChild(lb);

  var im=lb.querySelector("img"),cp=lb.querySelector("figcaption"),cur=0,x0=null;

  // Affiche la photo numéro i (en boucle) avec sa légende dans la langue en cours
  function show(i){
    if(!items.length)return;
    cur=(i+items.length)%items.length;
    var it=items[cur],en=document.documentElement.lang==="en";
    im.src=it.src;im.alt=it.fr;
    cp.textContent=(en?it.en:it.fr)+(it.cf?" — "+(en?it.ce:it.cf):"");
  }
  function openLb(i){show(i);document.body.classList.add("lb-open");lb.classList.add("on");lb.querySelector(".lb-x").focus();}
  function closeLb(){lb.classList.remove("on");document.body.classList.remove("lb-open");}

  // 4c. Clics, clavier et balayage
  grid.addEventListener("click",function(e){
    var t=e.target.closest(".tile[data-photo]");
    if(t)openLb(tiles.indexOf(t));
  });
  lb.addEventListener("click",function(e){
    if(e.target===lb||e.target.closest(".lb-x"))closeLb();       // fond ou croix : fermer
    else if(e.target.closest(".lb-p"))show(cur-1);               // flèche gauche
    else if(e.target.closest(".lb-n"))show(cur+1);               // flèche droite
  });
  document.addEventListener("keydown",function(e){
    if(!lb.classList.contains("on"))return;
    if(e.key==="Escape")closeLb();
    else if(e.key==="ArrowLeft")show(cur-1);
    else if(e.key==="ArrowRight")show(cur+1);
  });
  lb.addEventListener("touchstart",function(e){x0=e.changedTouches[0].clientX;},{passive:true});
  lb.addEventListener("touchend",function(e){
    if(x0===null)return;
    var dx=e.changedTouches[0].clientX-x0;x0=null;
    if(Math.abs(dx)>50)show(cur+(dx<0?1:-1));                    // balayage : photo suivante / précédente
  },{passive:true});
})();