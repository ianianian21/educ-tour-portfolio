const data = window.portfolioData;

const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[character]);

const imageMarkup = (src, alt, className = "") => `
  <div class="image-frame ${className}">
    <img src="${escapeHTML(src)}" alt="${escapeHTML(alt)}" loading="lazy">
    <div class="image-fallback" aria-hidden="true"><span>Image coming soon</span><i>✳</i></div>
  </div>
`;

function renderPage() {
  document.title = `${data.trip.title} — ${data.trip.name}`;
  document.querySelectorAll("[data-trip]").forEach((element) => {
    const key = element.dataset.trip;
    if (key in data.trip) element.textContent = data.trip[key];
  });

  document.querySelector("#gallery-grid").innerHTML = data.photos.map((photo, index) => `
    <button class="photo-card reveal" type="button" data-photo-index="${index}" aria-label="Open photo: ${escapeHTML(photo.caption)}">
      ${imageMarkup(photo.src, photo.alt, "photo-image")}
      <span class="photo-meta"><span>${escapeHTML(photo.tag)}</span><strong>${escapeHTML(photo.caption)}</strong></span>
      <span class="photo-open" aria-hidden="true">↗</span>
    </button>
  `).join("");

  document.querySelector("#certificate-grid").innerHTML = data.certificates.map((certificate, index) => `
    <article class="certificate-card reveal">
      <button class="certificate-preview" type="button" data-certificate-index="${index}" aria-label="View ${escapeHTML(certificate.title)}">
        ${imageMarkup(certificate.thumbnail, certificate.alt, "certificate-image")}
        <span class="preview-overlay">Open document ↗</span>
      </button>
      <div class="certificate-info">
        <div><p class="eyebrow">${escapeHTML(certificate.description)}</p><h3>${escapeHTML(certificate.title)}</h3></div>
        <button class="text-link" type="button" data-certificate-index="${index}">View <span aria-hidden="true">↗</span></button>
      </div>
    </article>
  `).join("");

  document.querySelector("#journal-list").innerHTML = data.journal.map((entry, index) => `
    <article class="journal-entry reveal">
      <div class="journal-time"><span>${escapeHTML(entry.time)}</span><span>${escapeHTML(entry.period)}</span></div>
      <div class="journal-copy"><h3>${escapeHTML(entry.title)}</h3><p>${escapeHTML(entry.text)}</p></div>
      <span class="journal-index">0${index + 1}</span>
    </article>
  `).join("");

  document.querySelector("#learning-grid").innerHTML = data.learnings.map((learning) => `
    <article class="learning-card reveal">
      <span class="learning-number">${escapeHTML(learning.number)}</span>
      <span class="learning-spark" aria-hidden="true">✳</span>
      <h3>${escapeHTML(learning.title)}</h3>
      <p>${escapeHTML(learning.text)}</p>
    </article>
  `).join("");

  document.querySelectorAll(".image-frame img").forEach((image) => {
    image.addEventListener("error", () => {
      image.closest(".image-frame").classList.add("is-missing");
      image.remove();
    }, { once: true });
  });
}

function setupReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("is-visible", entry.isIntersecting);
    });
  }, { threshold: 0.12 });
  revealItems.forEach((element) => observer.observe(element));
}

function setupNavigation() {
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    nav.classList.toggle("is-open", !isOpen);
  });
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    menuButton.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  }));
}

function setupGallery() {
  const dialog = document.querySelector("#lightbox");
  const image = dialog.querySelector(".lightbox-image");
  const caption = dialog.querySelector(".lightbox-caption");
  const counter = dialog.querySelector(".lightbox-counter");
  let activeIndex = 0;

  const showPhoto = (index) => {
    activeIndex = (index + data.photos.length) % data.photos.length;
    const photo = data.photos[activeIndex];
    image.src = photo.src;
    image.alt = photo.alt;
    image.hidden = false;
    dialog.querySelector(".lightbox-fallback").hidden = true;
    caption.textContent = photo.caption;
    counter.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(data.photos.length).padStart(2, "0")}`;
  };

  image.addEventListener("error", () => {
    image.hidden = true;
    dialog.querySelector(".lightbox-fallback").hidden = false;
  });
  document.querySelector("#gallery-grid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-photo-index]");
    if (!button) return;
    showPhoto(Number(button.dataset.photoIndex));
    dialog.showModal();
  });
  dialog.querySelector(".lightbox-prev").addEventListener("click", () => showPhoto(activeIndex - 1));
  dialog.querySelector(".lightbox-next").addEventListener("click", () => showPhoto(activeIndex + 1));
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showPhoto(activeIndex - 1);
    if (event.key === "ArrowRight") showPhoto(activeIndex + 1);
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function setupCertificates() {
  const dialog = document.querySelector("#certificate-dialog");
  const content = dialog.querySelector(".certificate-document");
  document.querySelector("#certificate-grid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-certificate-index]");
    if (!button) return;
    const certificate = data.certificates[Number(button.dataset.certificateIndex)];
    dialog.querySelector(".certificate-dialog-title").textContent = certificate.title;
    content.replaceChildren();

    if (certificate.type === "pdf") {
      const frame = document.createElement("iframe");
      frame.src = certificate.file;
      frame.title = certificate.title;
      frame.className = "certificate-pdf";
      content.append(frame);
    } else {
      const image = document.createElement("img");
      image.src = certificate.file;
      image.alt = certificate.alt;
      image.addEventListener("error", () => {
        image.remove();
        const fallback = document.createElement("p");
        fallback.className = "document-fallback";
        fallback.textContent = "Certificate image not found. Add the file at the path set in js/data.js.";
        content.append(fallback);
      }, { once: true });
      content.append(image);
    }
    dialog.showModal();
  });
  dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function setupPreloader() {
  const preloader = document.querySelector(".preloader");
  window.setTimeout(() => {
    preloader.classList.add("is-done");
    document.body.classList.remove("is-loading");
  }, 1500);
}

renderPage();
setupReveal();
setupNavigation();
setupGallery();
setupCertificates();
setupPreloader();
