document.addEventListener('DOMContentLoaded', () => {
  // --- NAVEGACIÓN Y MENÚ MÓVIL ---
  const navbar = document.getElementById('navbar');
  const burgerBtn = document.getElementById('burger-btn');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Navbar transparente vs sólida al scrollear
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Toggle menú móvil
  burgerBtn.addEventListener('click', () => {
    const isExpanded = burgerBtn.getAttribute('aria-expanded') === 'true';
    burgerBtn.setAttribute('aria-expanded', !isExpanded);
    navMenu.classList.toggle('open');
    document.body.style.overflow = isExpanded ? 'auto' : 'hidden'; // Prevenir scroll de fondo
  });

  // Cerrar menú móvil al clickear un link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      burgerBtn.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('open');
      document.body.style.overflow = 'auto';
    });
  });

  // --- ANIMACIONES ON SCROLL (Intersection Observer) ---
  const revealElements = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
  
  const revealOptions = {
    threshold: 0.15, // Porcentaje de elemento visible antes de disparar
    rootMargin: "0px 0px -50px 0px" 
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Dejar de observar una vez que se animó
        observer.unobserve(entry.target); 
      }
    });
  }, revealOptions);

  revealElements.forEach(el => {
    revealObserver.observe(el);
  });

  // --- NÚMEROS INCREMENTALES (Pádel Stats) ---
  const statNumbers = document.querySelectorAll('.stat-number');
  let statsAnimated = false;

  const statsOptions = {
    threshold: 0.5
  };

  const animateValue = (obj, start, end, duration) => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease out quad function
      const easeOut = progress * (2 - progress); 
      obj.innerHTML = Math.floor(easeOut * (end - start) + start);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        obj.innerHTML = end; // Asegurar que termina en el número exacto
        if(obj.nextElementSibling && obj.nextElementSibling.textContent.includes('%')) {
             // obj.innerHTML += '%'; // Opcional: si quisieras agregar el % por JS
        }
      }
    };
    window.requestAnimationFrame(step);
  };

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !statsAnimated) {
        statsAnimated = true;
        statNumbers.forEach(stat => {
          const target = parseInt(stat.getAttribute('data-target'), 10);
          animateValue(stat, 0, target, 2000); // 2 segundos de animación
        });
      }
    });
  }, statsOptions);

  if (statNumbers.length > 0) {
     statsObserver.observe(document.querySelector('.padel__stats'));
  }

  // --- CARGAR DATOS DINÁMICOS (Formación y Blog) ---
  
  // Renderizar Formación
  const renderFormation = async () => {
    const container = document.getElementById('timeline-container');
    if (!container) return;

    try {
      const response = await fetch('/data/formation.json');
      const data = await response.json();
      
      let html = '';
      data.forEach((item, index) => {
        const isCurrent = item.current ? 'timeline-item--current' : '';
        const delay = index * 150; // Delay progresivo para la animación
        
        // Formatear tipo
        let tipoDisplay = 'Curso';
        if(item.type === 'degree') tipoDisplay = 'Título';
        if(item.type === 'congress') tipoDisplay = 'Congreso';
        if(item.type === 'experience') tipoDisplay = 'Experiencia';

        html += `
          <div class="timeline-item ${isCurrent} reveal-left" style="--delay: ${delay}ms">
            <div class="timeline-date">${item.year}</div>
            <span class="timeline-type-badge timeline-type-badge--${item.type}">${tipoDisplay}</span>
            <h3 class="timeline-title">${item.title}</h3>
            <div class="timeline-institution">${item.institution}</div>
            <p class="timeline-desc">${item.description}</p>
          </div>
        `;
      });
      container.innerHTML = html;

      // Observar los nuevos elementos agregados para animación
      const newReveals = container.querySelectorAll('.reveal-left');
      newReveals.forEach(el => revealObserver.observe(el));

    } catch (error) {
      console.error('Error cargando formación:', error);
      container.innerHTML = '<p class="timeline-desc">Información en actualización.</p>';
    }
  };

  // Renderizar Artículos de Blog
  const renderArticles = async () => {
    const grid = document.getElementById('articles-grid');
    if (!grid) return;

    try {
      const response = await fetch('/data/articles.json');
      const data = await response.json();
      
      let html = '';
      data.slice(0, 3).forEach((article, index) => { // Mostrar solo los últimos 3
        const delay = index * 150;
        // Formatear fecha
        const dateObj = new Date(article.date);
        const dateString = dateObj.toLocaleDateString('es-AR', { year: 'numeric', month: 'long', day: 'numeric' });

        html += `
          <article class="article-card reveal-up" style="--delay: ${delay}ms">
            <div class="article-card__body">
              <div class="article-card__meta">
                <span class="article-category">${article.category}</span>
                <span class="article-read-time">${article.readTime}</span>
              </div>
              <h3 class="article-card__title">${article.title}</h3>
              <p class="article-card__excerpt">${article.excerpt}</p>
              <a href="/blog/${article.slug}" class="article-card__link">
                Leer artículo <span aria-hidden="true">→</span>
              </a>
            </div>
          </article>
        `;
      });
      grid.innerHTML = html;

      // Observar nuevos elementos
      const newReveals = grid.querySelectorAll('.reveal-up');
      newReveals.forEach(el => revealObserver.observe(el));

    } catch (error) {
      console.error('Error cargando artículos:', error);
      grid.innerHTML = '<p style="color: var(--c-text-2)">Los artículos no están disponibles en este momento.</p>';
    }
  };

  // Ejecutar carga de datos
  renderFormation();
  renderArticles();

  // --- VALIDACIÓN DE FORMULARIO DE CONTACTO ---
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      if (contactForm.checkValidity()) {
        // Estado de carga
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.7';

        const nombre = document.getElementById('nombre').value;
        const email = document.getElementById('email').value;
        const deporte = document.getElementById('deporte').value;
        const mensaje = document.getElementById('mensaje').value;

        // 1. Enviar email vía Formspree
        try {
          const ENDPOINT = "https://formspree.io/f/TU_FORM_ID"; // ⚠️ Reemplazar con el ID real
          await fetch(ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json"
            },
            body: JSON.stringify({
              nombre,
              email,
              deporte,
              mensaje
            })
          });
        } catch (err) {
          console.error("Error al enviar el formulario:", err);
          // Continuamos de todos modos hacia WhatsApp para no bloquear al usuario
        }

        // 2. Construir mensaje para WhatsApp
        let waText = `Hola Franco! Soy ${nombre} (${email}). `;
        if (deporte) {
          waText += `Mi deporte/actividad es: ${deporte}. `;
        }
        waText += `\n\nMensaje:\n${mensaje}`;

        const waUrl = `https://wa.me/34614340661?text=${encodeURIComponent(waText)}`;

        // Mostrar estado brevemente y redirigir
        submitBtn.textContent = 'Redirigiendo a WhatsApp...';
        submitBtn.style.background = '#25d366'; // Verde WhatsApp
        submitBtn.style.color = '#fff';
        
        window.open(waUrl, '_blank');
        
        // Restaurar form
        setTimeout(() => {
          contactForm.reset();
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
          submitBtn.style.opacity = '1';
          submitBtn.style.background = 'var(--c-accent)';
          submitBtn.style.color = '#0a0f18';
        }, 2000);

      } else {
        // Mostrar errores nativos de HTML5
        contactForm.reportValidity();
      }
    });
  }
});
