// section 1 : réglages modifiables à un seul endroit
const CONFIG = {
  telephone: "+241065100500",
  whatsapp: "241065100500",
  message: "Bonjour, je souhaite réserver une table chez MUN.",
  // coordonnées de MUN, relevées sur le lien Google Maps fourni
  carte: { lat: 0.4237013, lon: 9.4268834 },
  horaires: { ouverture: 12, fermeture: 23 },
  // page Recrutement : passer actif à true pour afficher une annonce
  recrutement: {
    actif: false,
    titreActif: "Rejoignez l'équipe MUN",
    texteActif: "Poste ouvert : à compléter par le client.",
    texteInactif: "Nous ne recrutons pas pour le moment. Merci de votre intérêt pour MUN."
  }
};
const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;

// section 2 : bouton Contacter, injecté sur toutes les pages
const lienWhatsApp = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(CONFIG.message);
const contacter = document.createElement("div");
contacter.className = "contacter";
contacter.innerHTML = `
  <div class="contacter-panneau" id="contacter-panneau" hidden>
    <a class="action" href="tel:${CONFIG.telephone}" aria-label="Appeler MUN">
      <span class="ico ico-tel" aria-hidden="true"></span>Appeler
    </a>
    <a class="action" href="${lienWhatsApp}" target="_blank" rel="noopener" aria-label="Écrire à MUN sur WhatsApp">
      <span class="ico ico-wa" aria-hidden="true"></span>WhatsApp
    </a>
  </div>
  <button class="contacter-bouton" aria-expanded="false" aria-controls="contacter-panneau">
    <span class="ico ico-casque" aria-hidden="true"></span>
    <span class="sep" aria-hidden="true"></span>
    <span>Contacter</span>
  </button>`;
document.body.append(contacter);
const panneau = contacter.querySelector(".contacter-panneau");
const bouton = contacter.querySelector(".contacter-bouton");
function basculer(ouvrir) {
  bouton.setAttribute("aria-expanded", ouvrir);
  panneau.hidden = !ouvrir;
  if (ouvrir && window.gsap && !reduit) {
    gsap.from(panneau.children, { y: 18, opacity: 0, duration: 0.45, stagger: 0.1, ease: "power2.out" });
  }
}
bouton.addEventListener("click", () => basculer(panneau.hidden));
document.addEventListener("keydown", e => { if (e.key === "Escape") basculer(false); });
document.addEventListener("click", e => { if (!contacter.contains(e.target)) basculer(false); });

// section 3 : en-tête masqué en descendant
const entete = document.querySelector(".entete");
let dernierY = 0;
addEventListener("scroll", () => {
  const y = scrollY;
  entete.classList.toggle("cache", y > dernierY && y > 120);
  dernierY = y;
}, { passive: true });

// section 4 : animations d'entrée et au défilement
if (window.gsap && !reduit) {
  gsap.registerPlugin(ScrollTrigger);
  if (document.querySelector(".accueil")) {
    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    tl.fromTo(".accueil .voile", { opacity: 1 }, { opacity: 0.45, duration: 1.8 }, 0)
      .from(".accueil .num, .accueil h1, .accueil .lead, .accueil .bouton", { y: 30, opacity: 0, duration: 0.8, stagger: 0.18 }, 0.2);
  }
  gsap.utils.toArray("[data-reveal]").forEach(el => {
    gsap.from(el, { y: 36, opacity: 0, duration: 0.8, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });
  if (document.querySelector(".saveurs")) {
    // même entrée que l'accueil : texte en cascade, puis fondu sur la couleur quand la vidéo arrive à l'écran
    gsap.from(".saveurs .w > div:first-child > *", {
      y: 30, opacity: 0, duration: 0.8, stagger: 0.18, ease: "power2.out",
      scrollTrigger: { trigger: ".saveurs", start: "top 70%", once: true }
    });
    gsap.fromTo(".saveurs .voile", { opacity: 1 }, {
      opacity: 0, duration: 1.8, ease: "power2.out",
      scrollTrigger: { trigger: ".saveurs .arche", start: "top 80%", once: true }
    });
  }
  gsap.utils.toArray(".saveurs .arche, .accueil .media").forEach(el => {
    gsap.to(el, { yPercent: -4, ease: "none", scrollTrigger: { trigger: el, scrub: true } });
  });
}

// section 5 : vidéos lues seulement quand elles sont visibles
document.querySelectorAll("video[data-auto]").forEach(v => {
  if (reduit) return;
  new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(v);
});

// section 6 : galerie qui défile, photo agrandie au clic
const galerie = document.querySelector(".galerie");
const fenetre = document.querySelector("dialog");
if (galerie) {
  const piste = document.createElement("div");
  piste.className = "piste";
  const photos = [...galerie.querySelectorAll("button")];
  photos.forEach((b, i) => { b.classList.add(i % 2 ? "petit" : "grand"); piste.append(b); });
  if (!reduit) {
    photos.forEach(b => {
      const copie = b.cloneNode(true);
      copie.setAttribute("aria-hidden", "true");
      copie.tabIndex = -1;
      piste.append(copie);
    });
  }
  galerie.append(piste);
  if (!reduit) {
    piste.style.animationDuration = Math.round(photos.length * 244 / 45) + "s";
    galerie.addEventListener("pointerdown", () => galerie.classList.add("pause"));
    ["pointerup", "pointercancel"].forEach(t => galerie.addEventListener(t, () => galerie.classList.remove("pause")));
  }
  piste.querySelectorAll("button").forEach(b => {
    b.addEventListener("click", () => {
      const img = b.querySelector("img");
      fenetre.querySelector("img").src = img.src;
      fenetre.querySelector("img").alt = img.alt;
      fenetre.showModal();
    });
  });
}
if (fenetre) fenetre.addEventListener("click", e => { if (e.target === fenetre || e.target.tagName === "BUTTON") fenetre.close(); });

// section 7 : état ouvert ou fermé, heure de Libreville
const statut = document.querySelector("[data-statut]");
if (statut) {
  const h = +new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Libreville", hour: "numeric", hour12: false }).format(new Date());
  const { ouverture, fermeture } = CONFIG.horaires;
  statut.textContent = h >= ouverture && h < fermeture ? "Ouvert maintenant, jusqu'à " + fermeture + "h" : "Fermé, ouvre à " + ouverture + "h";
}

// section 8 : carte Google Maps chargée au clic, fermable
const zoneCarte = document.querySelector("#carte");
if (zoneCarte && CONFIG.carte.lat !== null) {
  const { lat, lon } = CONFIG.carte;
  const b = document.createElement("button");
  b.className = "bouton";
  b.textContent = "Afficher la carte";
  b.setAttribute("aria-expanded", "false");
  let cadre = null;
  b.addEventListener("click", () => {
    if (cadre) {
      cadre.remove();
      cadre = null;
      b.textContent = "Afficher la carte";
      b.setAttribute("aria-expanded", "false");
      return;
    }
    cadre = document.createElement("iframe");
    cadre.title = "Carte Google Maps, MUN";
    cadre.loading = "lazy";
    cadre.referrerPolicy = "no-referrer-when-downgrade";
    cadre.src = `https://www.google.com/maps?q=${lat},${lon}&z=17&output=embed`;
    zoneCarte.append(cadre);
    b.textContent = "Fermer la carte";
    b.setAttribute("aria-expanded", "true");
  });
  zoneCarte.append(b);
}

// section 9 : page Recrutement
const recrut = document.querySelector("[data-recrutement]");
if (recrut) {
  const r = CONFIG.recrutement;
  recrut.innerHTML = r.actif
    ? `<h2>${r.titreActif}</h2><p>${r.texteActif}</p>`
    : `<p>${r.texteInactif}</p>`;
}