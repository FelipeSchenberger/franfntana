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

  // --- INTERACCIÓN SECCIÓN SOBRE MÍ (Toggle Consultorio / Cancha) ---
  const initAboutToggle = () => {
    const aboutSection = document.getElementById('sobre-mi');
    const toggle = document.querySelector('.about-toggle');
    const toggleBtns = document.querySelectorAll('.about-toggle__btn');
    const aboutCard = document.getElementById('about-card');
    const bioContents = document.querySelectorAll('.sobre-mi__bio-content');
    const tooltip = document.getElementById('about-tooltip');
    
    if (!toggle || !aboutCard) return;

    let hasInteracted = false;

    // Cambiar de modo
    const setMode = (mode) => {
      const isField = mode === 'field';

      // Actualizar estado visual y de accesibilidad del toggle
      toggle.classList.toggle('is-field-active', isField);

      toggleBtns.forEach(btn => {
        const btnMode = btn.getAttribute('data-mode');
        const isActive = btnMode === mode;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        btn.setAttribute('tabindex', isActive ? '0' : '-1');
        
        // Quitar pulse del botón una vez que se interactuó
        if (btnMode === 'field' && isField) {
          btn.classList.remove('has-pulse');
        }
      });

      // Flip 3D de la tarjeta
      aboutCard.classList.toggle('is-flipped', isField);

      // Alternar textos de bio con animación suave
      bioContents.forEach(content => {
        const contentMode = content.getAttribute('data-mode');
        if (contentMode === mode) {
          content.hidden = false;
          requestAnimationFrame(() => {
            content.classList.add('is-active');
          });
        } else {
          content.classList.remove('is-active');
          setTimeout(() => {
            if (!content.classList.contains('is-active')) {
              content.hidden = true;
            }
          }, 400);
        }
      });

      // Ocultar tooltip
      if (tooltip) {
        tooltip.classList.remove('is-visible');
      }
    };

    // Event listeners para los botones
    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        hasInteracted = true;
        const mode = btn.getAttribute('data-mode');
        setMode(mode);
      });

      // Soporte para navegación accesible por teclado (flechas)
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const targetMode = btn.getAttribute('data-mode') === 'clinic' ? 'field' : 'clinic';
          const targetBtn = document.querySelector(`.about-toggle__btn[data-mode="${targetMode}"]`);
          if (targetBtn) {
            hasInteracted = true;
            targetBtn.focus();
            setMode(targetMode);
          }
        }
      });
    });

    // Tooltip activado con scroll al llegar a la sección Sobre Mí
    if (tooltip && aboutSection) {
      const tooltipObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !hasInteracted) {
            setTimeout(() => {
              if (!hasInteracted) {
                tooltip.classList.add('is-visible');
                // Auto ocultar tras 4.5 segundos
                setTimeout(() => {
                  tooltip.classList.remove('is-visible');
                }, 4500);
              }
            }, 1200);
            tooltipObserver.unobserve(aboutSection);
          }
        });
      }, { threshold: 0.25 });

      tooltipObserver.observe(aboutSection);
    }
  };

  // Inicializar toggle sobre mí
  initAboutToggle();

  // --- VALIDACIÓN Y ENVÍO A WHATSAPP ---
  const contactForm = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      if (contactForm.checkValidity()) {
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Abriendo WhatsApp...';
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.9';
        submitBtn.style.background = '#25d366';
        submitBtn.style.color = '#fff';

        const nombre = document.getElementById('nombre')?.value?.trim() || '';
        const deporteSelect = document.getElementById('deporte');
        const deporte = (deporteSelect && deporteSelect.value)
          ? deporteSelect.options[deporteSelect.selectedIndex].text
          : '';
        const mensaje = document.getElementById('mensaje')?.value?.trim() || '';

        let waText = `Hola Franco! Te contacto desde la web. Me llamo ${nombre}`;
        if (deporte) {
          waText += `, juego al ${deporte}`;
        }
        waText += `.\n\n${mensaje}`;

        const waUrl = `https://wa.me/34614340661?text=${encodeURIComponent(waText)}`;
        window.open(waUrl, '_blank');

        setTimeout(() => {
          contactForm.reset();
          submitBtn.textContent = originalText;
          submitBtn.disabled = false;
          submitBtn.style.opacity = '';
          submitBtn.style.background = '';
          submitBtn.style.color = '';
        }, 1800);

      } else {
        contactForm.reportValidity();
      }
    });
  }
});
