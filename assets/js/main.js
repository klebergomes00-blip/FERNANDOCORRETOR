gsap.registerPlugin(ScrollTrigger);

        // ==========================================
        // 1. CONFIGURAÇÃO SMOOTH SCROLLING (LENIS)
        // ==========================================
        const lenis = new Lenis({
            lerp: 0.07,
            smoothWheel: true,
            orientation: 'vertical',
        });

        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);

        // ==========================================
        // 2. SELEÇÃO DE ELEMENTOS E PREPARAÇÃO
        // ==========================================
        const loader = document.getElementById('loader');
        const canvas = document.getElementById('hero-canvas');
        const context = canvas.getContext('2d');

        const splitLettering = new SplitType('.main-lettering', { 
            types: 'lines, chars',
            lineClass: 'split-line',
            charClass: 'split-char'
        });
        gsap.set(splitLettering.chars, { opacity: 0, y: 50 });

        let isInitialized = false;

        // ==========================================
        // 3. SETUP DA SEQUÊNCIA DE IMAGENS (CANVAS)
        // ==========================================
        /*
          INSTRUÇÕES DE EXPORTAÇÃO PARA O USUÁRIO:
          1. Abra seu vídeo no Premiere/After Effects/Media Encoder.
          2. Exporte como "JPEG Sequence".
          3. Crie uma pasta `frames` dentro da sua pasta `midea` atual.
          4. Certifique-se de que o nome fique como: frame_0001.jpg, frame_0002.jpg ...
          5. Ajuste o frameCount abaixo para a quantidade exata de imagens exportadas.
        */

        const frameCount = 50; // Altere isso para o número total de frames que você exportou
        const currentFrame = index => (
            `media/frames/frame-001 (${index + 1}).jpg` // Padrão baseado nas imagens que você gerou
        );

        const images = [];
        const frames = { frame: 0 };

        // Define a resolução real da sua imagem. (Ex: Full HD)
        // O CSS "object-fit: cover" cuidará para redimensionar corretamente sem distorcer.
        canvas.width = 1920;
        canvas.height = 1080;

        let loadedImages = 0;

        for (let i = 0; i < frameCount; i++) {
            const img = new Image();
            img.src = currentFrame(i);

            img.onload = () => {
                loadedImages++;
                // Quando a primeira imagem carregar, já desenha ela na tela.
                if (i === 0) renderFrame();

                // Libera a página quando carregar uma boa quantidade de imagens (ex: 20%)
                // Isso evita que o usuário espere 150 imagens antes de ver o site
                if (loadedImages === Math.floor(frameCount * 0.2)) {
                    initCinematicExperience();
                }
            };

            img.onerror = () => {
                loadedImages++;
                // Proteção: Se a imagem não for encontrada, tentamos prosseguir de qualquer forma
                if (loadedImages === Math.floor(frameCount * 0.2)) {
                    initCinematicExperience();
                }
            };
            images.push(img);
        }

        // Função responsável por desenhar a imagem atual no Canvas
        function renderFrame() {
            if (images[frames.frame] && images[frames.frame].complete && images[frames.frame].naturalWidth !== 0) {
                context.clearRect(0, 0, canvas.width, canvas.height);
                context.drawImage(images[frames.frame], 0, 0, canvas.width, canvas.height);
            }
        }

        // ==========================================
        // 4. INICIALIZAÇÃO DA NARRATIVA & SCROLL
        // ==========================================
        function initCinematicExperience() {
            if (isInitialized) return;
            isInitialized = true;

            const tlIntro = gsap.timeline();

            // Esconde loader
            tlIntro.to(loader, {
                opacity: 0,
                duration: 1.2,
                ease: 'power2.inOut',
                onComplete: () => loader.style.display = 'none'
            });

            // Aparece elementos do header
            tlIntro.to('.header-logo, .header-menu-item', {
                opacity: 1,
                duration: 1,
                stagger: 0.1,
                ease: 'power2.out'
            }, "-=0.5");

            // Aparece o lettering
            tlIntro.to(splitLettering.chars, {
                y: 0,
                opacity: 1,
                duration: 1.2,
                stagger: 0.015,
                ease: 'power4.out'
            }, "-=0.8");

            // Aparece CTA e Realtor Info
            tlIntro.to('.cta-container, .realtor-info', {
                opacity: 1,
                y: 0,
                duration: 1,
                stagger: 0.2,
                ease: 'power2.out'
            }, "-=0.6");

            gsap.fromTo('.cta-container, .realtor-info',
                { y: 20 },
                { y: 0, duration: 1, ease: 'power2.out', stagger: 0.2, delay: 1.2 }
            );

            // Indicador de Scroll
            tlIntro.to('.scroll-indicator', {
                opacity: 1,
                duration: 1,
                ease: 'power2.out'
            }, "-=0.4");


            // ATO 2 - O SCROLL ANIMA O CANVAS
            const tlScroll = gsap.timeline({
                scrollTrigger: {
                    trigger: "#hero-scroll-container",
                    start: "top top",
                    end: "bottom bottom",
                    scrub: 0.5, // Suaviza discretamente o frame do Canvas
                }
            });

            // SCROLL -> FRAME DO CANVAS
            tlScroll.to(frames, {
                frame: frameCount - 1,
                snap: "frame", // Garante que será um número inteiro para puxar no array
                ease: "none",
                duration: 1, // Duração controlada pelo scrollTrigger
                onUpdate: renderFrame
            }, 0);

            // Desaparece indicador de scroll
            tlScroll.to('.scroll-indicator', {
                opacity: 0,
                y: 20,
                duration: 0.1
            }, 0);

            // Escala sutil do Canvas (parallax)
            tlScroll.to(canvas, {
                scale: 1,
                ease: "none",
                duration: 1
            }, 0);

            // Lettering: sobe ligeiramente e desaparece gradualmente na segunda metade do scroll
            tlScroll.to('.lettering-container', {
                y: -100,
                opacity: 0,
                ease: "power2.inOut",
                duration: 0.7
            }, 0.2);

            // Realtor info: parallax com velocidade diferente
            tlScroll.to('.realtor-info', {
                y: -80,
                ease: "none",
                duration: 1
            }, 0);

            // CTA ganha destaque no ATO 3, movendo levemente
            tlScroll.to('.cta-container', {
                y: -20,
                ease: "none",
                duration: 1
            }, 0);
        }

        // Fallback de Segurança: Inicia a animação de qualquer forma após 4 segundos.
        // Se as imagens não existirem ou demorarem muito, a página não fica presa no loader.
        setTimeout(() => {
            if (!isInitialized) {
                document.getElementById('setup-msg').innerText = "Imagens não localizadas. Exibindo página em modo fallback...";
                setTimeout(initCinematicExperience, 1000);
            }
        }, 4000);

        // ==========================================
        // 5. ANIMAÇÕES DA SEGUNDA DOBRA (GLASSMORPHISM)
        // ==========================================
        
        const curadoriaSection = document.getElementById('curadoria');
        const bgVideo = document.querySelector('.curadoria-bg-video');

        if (curadoriaSection) {
            
            // --- 5.1 Play/Pause e Lazy Load via ScrollTrigger ---
            if (bgVideo) {
                ScrollTrigger.create({
                    trigger: '#curadoria',
                    start: 'top 150%', // Carrega antes de entrar na tela
                    end: 'bottom top',
                    onEnter: () => {
                        if (!bgVideo.getAttribute('src')) {
                            bgVideo.setAttribute('src', bgVideo.getAttribute('data-src'));
                            bgVideo.load();
                        }
                        bgVideo.play().catch(e => console.log('Autoplay prevent:', e));
                    },
                    onLeave: () => bgVideo.pause(),
                    onEnterBack: () => bgVideo.play().catch(e => console.log('Autoplay prevent:', e)),
                    onLeaveBack: () => bgVideo.pause(),
                });
            }

            // --- 5.2 GSAP: Animação de Entrada e Transição (Crossfade) ---
            ScrollTrigger.matchMedia({
                // Desktop / Tablet / Mobile
                "all": function() {
                    
                    // Transição suave da seção inteira (Crossfade)
                    gsap.fromTo('#curadoria', 
                        { opacity: 0 },
                        {
                            opacity: 1,
                            ease: 'none',
                            scrollTrigger: {
                                trigger: '#curadoria',
                                start: 'top 95%', // Começa a aparecer quando a pontinha entra na tela
                                end: 'top 30%',   // Fica 100% visível quando chega em 30% da tela
                                scrub: true       // Animação atrelada ao scroll
                            }
                        }
                    );

                    // Glass card - fade in movendo para cima (independente do scrub, dispara 1x)
                    const curadoriaTl = gsap.timeline({
                        scrollTrigger: {
                            trigger: '#curadoria',
                            start: 'top 60%', // Inicia a animação quando a seção entra em 60% da tela
                            once: true // Animação ocorre apenas 1 vez (fade in normal)
                        }
                    });

                    curadoriaTl.fromTo('.curadoria-glass-card', 
                        { opacity: 0, y: 50 }, 
                        { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }, 
                        0
                    );
                }
            });
        }


        // ==========================================
        // 6. ANIMAÇÕES DA TERCEIRA DOBRA (PROPERTIES)
        // ==========================================
        const propertiesSection = document.getElementById('properties');
        if (propertiesSection) {
            
            // 6.1 Intro fade in
            gsap.fromTo('.properties-intro',
                { opacity: 0, y: 50 },
                { 
                    opacity: 1, 
                    y: 0, 
                    duration: 1, 
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: '.section-properties',
                        start: 'top 70%',
                        once: true
                    }
                }
            );

            // 6.2 Lazy load & Play/Pause dos vídeos baseados na visibilidade e estado ativo
            const propVideos = document.querySelectorAll('.prop-media-element');
            const propMediaWrappers = document.querySelectorAll('.prop-media-wrapper');
            const propInfos = document.querySelectorAll('.prop-info');
            const propProgressFill = document.querySelector('.prop-progress-fill');
            const propCurrentSpan = document.querySelector('.prop-current');

            // Set initial state
            gsap.set(propProgressFill, { width: "33.33%" });

            function updateActiveProperty(index) {
                // Update media
                propMediaWrappers.forEach((wrapper, i) => {
                    if (i === index) {
                        wrapper.classList.add('active');
                        // Toca o vídeo se for um elemento video e tem data-src
                        const vid = wrapper.querySelector('video');
                        if (vid) {
                            if (!vid.getAttribute('src')) {
                                vid.setAttribute('src', vid.getAttribute('data-src'));
                                vid.load();
                            }
                            vid.play().catch(e => console.log('Autoplay prevent:', e));
                        }
                    } else {
                        wrapper.classList.remove('active');
                        const vid = wrapper.querySelector('video');
                        if (vid && !vid.paused) {
                            vid.pause();
                        }
                    }
                });

                // Update infos
                propInfos.forEach((info, i) => {
                    if (i === index) {
                        info.classList.add('active');
                    } else {
                        info.classList.remove('active');
                    }
                });

                // Update counter and progress bar
                propCurrentSpan.innerText = `0${index + 1}`;
                const progressPct = ((index + 1) / 3) * 100;
                gsap.to(propProgressFill, {
                    width: `${progressPct}%`,
                    duration: 0.5,
                    ease: "power2.out"
                });
            }

            // 6.3 Scroll Storytelling Logic
            ScrollTrigger.matchMedia({
                // Apenas Desktop: Pin longo e transições baseadas no progresso
                "(min-width: 769px)": function() {
                    
                    const tlProperties = gsap.timeline({
                        scrollTrigger: {
                            trigger: ".properties-stage-wrapper",
                            start: "top top",
                            end: "bottom bottom",
                            scrub: true,
                            onUpdate: (self) => {
                                const progress = self.progress;
                                // Definir breakpoints para cada propriedade
                                // 0.0 - 0.33 -> Prop 1
                                // 0.33 - 0.66 -> Prop 2
                                // 0.66 - 1.0 -> Prop 3
                                let activeIndex = 0;
                                if (progress >= 0.33 && progress < 0.66) {
                                    activeIndex = 1;
                                } else if (progress >= 0.66) {
                                    activeIndex = 2;
                                }
                                
                                // Apenas atualiza se o index mudou
                                if (document.querySelector(`.prop-scene-${activeIndex}`).classList.contains('active') === false) {
                                    updateActiveProperty(activeIndex);
                                }
                            }
                        }
                    });

                },
                // Mobile: Transições baseadas em rolagem normal sem Pin longo (ou Pin menor)
                "(max-width: 768px)": function() {
                    const tlProperties = gsap.timeline({
                        scrollTrigger: {
                            trigger: ".properties-stage-wrapper",
                            start: "top top",
                            end: "bottom bottom",
                            scrub: true,
                            onUpdate: (self) => {
                                const progress = self.progress;
                                let activeIndex = 0;
                                if (progress >= 0.33 && progress < 0.66) {
                                    activeIndex = 1;
                                } else if (progress >= 0.66) {
                                    activeIndex = 2;
                                }
                                
                                if (document.querySelector(`.prop-scene-${activeIndex}`).classList.contains('active') === false) {
                                    updateActiveProperty(activeIndex);
                                }
                            }
                        }
                    });
                }
            });
            
            // Pausar os vídeos quando a seção inteira sair da tela
            ScrollTrigger.create({
                trigger: '.properties-stage-wrapper',
                start: 'top bottom',
                end: 'bottom top',
                onLeave: () => {
                    propVideos.forEach(vid => {
                        if (vid && !vid.paused) vid.pause();
                    });
                },
                onLeaveBack: () => {
                    propVideos.forEach(vid => {
                        if (vid && !vid.paused) vid.pause();
                    });
                }
            });

        }

        // ==========================================
        // 7. ANIMAÇÕES DA QUARTA DOBRA (O CORRETOR)
        // ==========================================
        const agentSection = document.getElementById('agent');
        if (agentSection) {
            
            // Efeito de transição suave da 3ª para 4ª dobra (Unfold/Expand)
            gsap.fromTo(agentSection,
                { 
                    clipPath: 'inset(5% 2% 0% 2% round 30px)',
                    filter: 'brightness(0.5)'
                },
                {
                    clipPath: 'inset(0% 0% 0% 0% round 0px)',
                    filter: 'brightness(1)',
                    ease: 'none',
                    scrollTrigger: {
                        trigger: agentSection,
                        start: 'top 100%', 
                        end: 'top 0%',      
                        scrub: true
                    }
                }
            );
            
            // Timeline principal da dobra
            const tlAgent = gsap.timeline({
                scrollTrigger: {
                    trigger: agentSection,
                    start: "top 60%", // Inicia quando o topo da seção chega a 60% da tela
                    once: true
                }
            });

            // 1. Revelar a Mídia (clip-path e scale)
            tlAgent.to('.agent-media-container', {
                clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                duration: 1.5,
                ease: "power3.inOut"
            }, 0);

            tlAgent.to('.agent-media', {
                scale: 1,
                duration: 1.5,
                ease: "power3.out"
            }, 0.2);

            // 2. Animar o Glass Card 
            tlAgent.fromTo('.agent-glass-card', 
                { opacity: 0, x: -30 }, 
                {
                    opacity: 1,
                    x: 0,
                    duration: 1.2,
                    ease: "power3.out"
                }, 
            0.4);

            // Parallax sutil na imagem do corretor (apenas rolando)
            gsap.fromTo('.agent-media', 
                { yPercent: -4 },
                {
                    yPercent: 4,
                    ease: "none",
                    scrollTrigger: {
                        trigger: agentSection,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: true
                    }
                }
            );
        }


        // ==========================================
        // 8. ANIMAÇÕES DA QUINTA DOBRA (MÉTODO)
        // ==========================================
        const methodSection = document.getElementById('metodo');
        if (methodSection) {
            ScrollTrigger.matchMedia({
                "(min-width: 992px)": function() {
                    const wrapper = document.querySelector('.method-cards-wrapper');
                    const rightContainer = document.querySelector('.method-right');
                    
                    if(wrapper && rightContainer) {
                        function getScrollAmount() {
                            let scrollWidth = wrapper.scrollWidth;
                            let containerWidth = rightContainer.offsetWidth;
                            if (scrollWidth <= containerWidth) return 0;
                            return -(scrollWidth - containerWidth);
                        }

                        const tween = gsap.to(wrapper, {
                            x: getScrollAmount,
                            ease: "none"
                        });

                        ScrollTrigger.create({
                            trigger: ".method-scroll-area",
                            start: "top top",
                            end: "+=200%",
                            pin: ".method-pin-content",
                            animation: tween,
                            scrub: 1,
                            invalidateOnRefresh: true
                        });
                    }
                }
            });
        }

        // ==========================================
        // 9. ANIMAÇÕES DA SEXTA DOBRA (EXPERIÊNCIA)
        // ==========================================
        const expSection = document.getElementById('experiencia');
        if (expSection) {
            
            // DADOS EDITÁVEIS
            const stats = [
                {
                    value: 4,
                    prefix: "",
                    suffix: "",
                    label: "ANOS DE EXPERIÊNCIA"
                },
                {
                    value: 30,
                    prefix: "+ DE ",
                    suffix: " MILHÕES",
                    label: "EM NEGÓCIOS REALIZADOS"
                },
                {
                    value: 120,
                    prefix: "+ DE ",
                    suffix: "",
                    label: "NEGÓCIOS FECHADOS"
                },
                {
                    text: "Goiânia e Aparecida de Goiânia",
                    label: "REGIÕES ATENDIDAS"
                }
            ];

            const statsContainer = document.getElementById('stats-container');
            
            // Injeção Dinâmica
            if (statsContainer) {
                stats.forEach((stat, index) => {
                    let valueHTML = '';
                    if (stat.text) {
                        valueHTML = `<span class="stat-text-val">${stat.text}</span>`;
                    } else {
                        valueHTML = `
                            ${stat.prefix ? `<span class="stat-prefix">${stat.prefix}</span>` : ''}
                            <span class="stat-number" data-target="${stat.value}">0</span>
                            ${stat.suffix ? `<span class="stat-suffix">${stat.suffix}</span>` : ''}
                        `;
                    }

                    const statHTML = `
                        <div class="stat-item" id="stat-item-${index}">
                            <div class="stat-line"></div>
                            <div class="stat-value-wrapper">
                                ${valueHTML}
                            </div>
                            <div class="stat-label">${stat.label}</div>
                        </div>
                    `;
                    statsContainer.insertAdjacentHTML('beforeend', statHTML);
                });
            }

            // Animações de Entrada (GSAP)
            const tlExp = gsap.timeline({
                scrollTrigger: {
                    trigger: expSection,
                    start: "top 70%",
                    once: true
                }
            });

            // 1. Textos editoriais
            tlExp.fromTo('.experience-overline', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" })
                 .fromTo('.experience-headline', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, "-=0.4")
                 .fromTo('.experience-text', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, "-=0.6")
                 .fromTo('.experience-quote', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.8, ease: "power2.out" }, "-=0.4");

            // 2. Estatísticas (Stagger)
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            tlExp.to('.stat-item', {
                opacity: 1,
                y: 0,
                duration: 0.8,
                stagger: 0.2,
                ease: "power2.out",
                onComplete: () => {
                    // Após a entrada, desenhar as linhas
                    gsap.to('.stat-line', { width: '100%', duration: 0.8, stagger: 0.2, ease: "power2.out" });
                }
            }, "-=0.5");

            // 3. Contagem Animada
            const statNumbers = document.querySelectorAll('.stat-number');
            
            statNumbers.forEach((el) => {
                const targetValue = parseInt(el.getAttribute('data-target'), 10) || 0;
                
                // Se a pessoa preferir menos movimento, mostra direto
                if (prefersReducedMotion) {
                    el.innerText = targetValue > 0 ? targetValue : "XX";
                    return;
                }
                
                // Se o placeholder for 0, animar até um valor visual provisório ou deixar como "XX"
                // Como não temos valores reais ainda, e 0 foi pedido como placeholder:
                if (targetValue === 0) {
                    el.innerText = "XX"; 
                    return; // Não anima se for 0/placeholder
                }

                // GSAP Counter Animation
                ScrollTrigger.create({
                    trigger: el,
                    start: "top 85%",
                    once: true,
                    onEnter: () => {
                        gsap.to(el, {
                            innerHTML: targetValue,
                            duration: 2,
                            ease: "power2.out",
                            snap: { innerHTML: 1 }, // Arredonda para inteiros
                            onUpdate: function() {
                                el.innerHTML = Math.round(this.targets()[0].innerHTML);
                            }
                        });
                    }
                });
            });

            // 4. Frase de Transição final
            gsap.fromTo('.experience-outro', 
                { opacity: 0, y: 30 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: '.experience-outro',
                        start: "top 85%",
                        once: true
                    }
                }
            );
        }

        // ==========================================
        // 10. ANIMAÇÕES DA SÉTIMA DOBRA (MARQUEE)
        // ==========================================
        const marqueeSection = document.getElementById('experiencias');
        if (marqueeSection) {
            
            // Animação de entrada inicial da seção toda
            const tlMarquee = gsap.timeline({
                scrollTrigger: {
                    trigger: marqueeSection,
                    start: "top 70%",
                    once: true
                }
            });

            tlMarquee.fromTo('.testim-overline', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" })
                     .fromTo('.testim-headline', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, "-=0.4")
                     .fromTo('.marquee-container', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: "power2.out" }, "-=0.4");
            
            // Transição para a próxima dobra
            gsap.fromTo('.testim-outro', 
                { opacity: 0, y: 30 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 1,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: '.testim-outro',
                        start: "top 85%",
                        once: true
                    }
                }
            );

            // --- Scroll Velocity Effect ---
            const tracks = document.querySelectorAll('.marquee-track');
            if (tracks.length > 0) {
                let lastScrollY = window.scrollY;
                let scrollVelocity = 0;
                let isScrolling = false;

                window.addEventListener('scroll', () => {
                    const currentScrollY = window.scrollY;
                    scrollVelocity = Math.abs(currentScrollY - lastScrollY);
                    lastScrollY = currentScrollY;
                    isScrolling = true;
                }, { passive: true });

                function tick() {
                    if (!isScrolling) {
                        scrollVelocity *= 0.92; // Suave desaceleração
                    }
                    isScrolling = false;
                    
                    // Velocidade base 1x. Soma com a velocidade do scroll (limitada a um maximo para não quebrar a tela)
                    let clampedVelocity = Math.min(scrollVelocity, 120);
                    let speed = 1 + (clampedVelocity * 0.15); 
                    
                    tracks.forEach(track => {
                        const animations = track.getAnimations();
                        animations.forEach(anim => {
                            anim.playbackRate = speed;
                        });
                    });

                    requestAnimationFrame(tick);
                }
                tick();
            }
        }

        // ==========================================
        // 08. ONDE ENCONTRAR (REGIÕES)
        // ==========================================
        const locationsSection = document.getElementById('onde-encontrar');
        
        if (locationsSection) {
            // Imóveis Mockados
            const properties = [
                {
                    id: 1,
                    title: "Casa em Condomínio",
                    location: "Jardins Lisboa (Próx. Portal Sul)",
                    price: "R$ 2.500.000",
                    lat: -16.7760,
                    lng: -49.3490,
                    image: "media/imoveis/34924.jpg"
                },
                {
                    id: 2,
                    title: "Sobrado Moderno",
                    location: "Jardins Mônaco",
                    price: "R$ 1.800.000",
                    lat: -16.7710,
                    lng: -49.3080,
                    image: "media/imoveis/34924.jpg"
                },
                {
                    id: 3,
                    title: "Apartamento Premium",
                    location: "Setor Garavelo",
                    price: "R$ 850.000",
                    lat: -16.7880,
                    lng: -49.3250,
                    image: "media/imoveis/34924.jpg"
                },
                {
                    id: 4,
                    title: "Penthouse Exclusiva",
                    location: "Jardins Viena",
                    price: "R$ 2.100.000",
                    lat: -16.7700,
                    lng: -49.3175,
                    image: "media/imoveis/34924.jpg"
                },
                {
                    id: 5,
                    title: "Mansão Contemporânea",
                    location: "Jardins Madri",
                    price: "R$ 3.200.000",
                    lat: -16.7640,
                    lng: -49.3300,
                    image: "media/imoveis/34924.jpg"
                }
            ];

            // Inicializar Mapa do Leaflet
            // Coordenadas centrais de Goiânia
            const mapCenter = [-16.6869, -49.2648];
            const map = L.map('leaflet-map', {
                center: mapCenter,
                zoom: 12,
                scrollWheelZoom: false, // Desabilitar scroll zoom para não atrapalhar a navegação do site
                minZoom: 11
            });

            // Limites (maxBounds) para manter o foco em Goiânia e Aparecida
            const southWest = L.latLng(-16.9, -49.4);
            const northEast = L.latLng(-16.5, -49.1);
            const bounds = L.latLngBounds(southWest, northEast);
            map.setMaxBounds(bounds);

            // Adicionar Tiles do OpenStreetMap (Com filtro CSS escuro aplicado para contraste)
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
                maxZoom: 19
            }).addTo(map);

            // Renderizar Lista de Imóveis no DOM
            const listPanel = document.getElementById('properties-list');
            
            // Ícone Customizado HTML
            const customIcon = L.divIcon({
                className: 'custom-pin-wrapper',
                html: '<div class="custom-pin"></div>',
                iconSize: [32, 32],
                iconAnchor: [16, 16],
                popupAnchor: [0, -16]
            });

            // Estruturas para mapeamento de eventos
            const markers = {};
            const listElements = {};
            const markerBounds = L.latLngBounds();

            properties.forEach(prop => {
                // 1. Criar Card na Lista
                const card = document.createElement('div');
                card.className = 'property-card';
                card.setAttribute('data-id', prop.id);
                card.innerHTML = `
                    <h3 class="prop-card-title">${prop.title}</h3>
                    <div class="prop-card-location">${prop.location}</div>
                    <div class="prop-card-price">${prop.price}</div>
                `;
                listPanel.appendChild(card);
                listElements[prop.id] = card;

                // 2. Criar Pin no Mapa
                const marker = L.marker([prop.lat, prop.lng], { icon: customIcon }).addTo(map);
                markers[prop.id] = marker;
                markerBounds.extend([prop.lat, prop.lng]);

                // 3. Conteúdo do Popup
                const popupContent = `
                    <div class="popup-inner">
                        <img src="${prop.image}" alt="${prop.title}" class="popup-img">
                        <div class="popup-info">
                            <h4 class="popup-title">${prop.title}</h4>
                            <span class="popup-loc">${prop.location}</span>
                            <span class="popup-price">${prop.price}</span>
                            <a href="#contato" class="popup-btn">Ver detalhes</a>
                        </div>
                    </div>
                `;
                marker.bindPopup(popupContent, { maxWidth: 280, minWidth: 250 });

                // Eventos de Interação
                
                // Hover no Marker -> Destaca a Lista
                marker.on('mouseover', () => {
                    const iconEl = marker.getElement().querySelector('.custom-pin');
                    if (iconEl) iconEl.classList.add('active');
                    
                    // Highlight da lista correspondente
                    card.classList.add('active');
                    // Rolar a lista até o elemento suavemente
                    card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                });

                marker.on('mouseout', () => {
                    const iconEl = marker.getElement().querySelector('.custom-pin');
                    if (iconEl) iconEl.classList.remove('active');
                    
                    card.classList.remove('active');
                });

                // Hover na Lista -> Destaca e abre Popup no Mapa
                card.addEventListener('mouseenter', () => {
                    card.classList.add('active');
                    const iconEl = marker.getElement().querySelector('.custom-pin');
                    if (iconEl) iconEl.classList.add('active');
                });

                card.addEventListener('mouseleave', () => {
                    card.classList.remove('active');
                    const iconEl = marker.getElement().querySelector('.custom-pin');
                    if (iconEl) iconEl.classList.remove('active');
                });

                card.addEventListener('click', () => {
                    map.flyTo([prop.lat, prop.lng], 14, { duration: 1.5 });
                    marker.openPopup();
                });
            });

            // Ajustar o zoom para mostrar todos os marcadores com pequeno delay para o container ser renderizado
            setTimeout(() => {
                map.fitBounds(markerBounds, { padding: [50, 50], maxZoom: 14 });
            }, 500);

            // ScrollTrigger para animar a entrada da seção
            const tlLocations = gsap.timeline({
                scrollTrigger: {
                    trigger: locationsSection,
                    start: "top 70%",
                    once: true
                }
            });

            tlLocations.fromTo('.loc-overline', { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.6, ease: "power2.out" })
                       .fromTo('.loc-headline', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, "-=0.4")
                       .fromTo('.loc-text', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }, "-=0.6")
                       .fromTo('.locations-map-layout', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, "-=0.4");
        }

        // ==========================================
        // 10. O PRÓXIMO PASSO (FECHAMENTO / FOOTER)
        const WHATSAPP_NUMBER = "5562999999999";
        // ==========================================
        const closingSection = document.getElementById('fechamento');

        if (closingSection) {
            
            // DADOS EDITORIAIS DO CORRETOR (PLACEHOLDERS)
            const agent = {
                name: "Level Up Agency",
                creci: "[XXXXX]",
                city1: "GOIÂNIA · GO",
                city2: "APARECIDA DE GOIÂNIA · GO",
                propertyUrl: "#", // Link para ver os imóveis
                instagramUrl: "", // Deixe vazio para esconder o link
                email: "", // Deixe vazio para esconder
                privacyUrl: "#", // Política de privacidade
                termsUrl: "#", // Termos de uso
                // O WHATSAPP_NUMBER da seção 09 será utilizado para o contato
                whatsappDefaultMsg: "Olá! Gostaria de conversar sobre uma oportunidade imobiliária."
            };

            // Popula os dados no HTML
            const elName = document.getElementById('agent-name-display');
            const elCreci = document.getElementById('agent-creci-display');
            const elCity1 = document.getElementById('agent-city1-display');
            const elCity2 = document.getElementById('agent-city2-display');
            const elCopyright = document.getElementById('copyright-display');
            
            const btnProperty = document.getElementById('final-property-btn');
            const btnInsta = document.getElementById('agent-instagram');
            const btnEmail = document.getElementById('agent-email');
            const btnWhatsFooter = document.getElementById('agent-whatsapp-link');
            const btnPrivacy = document.getElementById('privacy-url');
            const btnTerms = document.getElementById('terms-url');
            
            if (elName) elName.textContent = agent.name;
            if (elCreci) elCreci.textContent = `CRECI ${agent.creci}`;
            if (elCity1) elCity1.textContent = agent.city1;
            if (elCity2) elCity2.textContent = agent.city2;
            if (elCopyright) elCopyright.innerHTML = `&copy; 2026 ${agent.name}. Todos os direitos reservados.`;

            // Configura Links Secundários
            if (btnProperty && agent.propertyUrl) {
                btnProperty.href = agent.propertyUrl;
            }
            if (btnPrivacy && agent.privacyUrl) btnPrivacy.href = agent.privacyUrl;
            if (btnTerms && agent.termsUrl) btnTerms.href = agent.termsUrl;

            // Links Sociais / Contato do Footer
            if (btnInsta && agent.instagramUrl) {
                btnInsta.href = agent.instagramUrl;
                btnInsta.style.display = 'block';
            }
            if (btnEmail && agent.email) {
                btnEmail.href = `mailto:${agent.email}`;
                btnEmail.style.display = 'block';
            }
            
            // O botão de whatsapp do footer recebe mensagem genérica se clicado direto do rodapé
            if (btnWhatsFooter) {
                // Aqui estamos considerando que WHATSAPP_NUMBER foi declarado na seção 09
                // Se o script da seção 09 foi executado antes, WHATSAPP_NUMBER existe no escopo global
                // Senão, é necessário re-declarar se eles não estiverem na mesma página
                try {
                    const encodedDefaultMsg = encodeURIComponent(agent.whatsappDefaultMsg);
                    btnWhatsFooter.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedDefaultMsg}`;
                    btnWhatsFooter.style.display = 'block';
                } catch(e) {
                    console.warn('Variável WHATSAPP_NUMBER não encontrada para o footer link.');
                }
            }

            // O Link do CTA Principal (final-whatsapp-btn) é gerido pela seção 09
            // para puxar a última intenção (Comprar/Vender/Investir). Se a seção 09
            // não existir na página, precisamos dar um fallback aqui.
            const btnMainWhatsApp = document.getElementById('final-whatsapp-btn');
            if (btnMainWhatsApp && !document.getElementById('conversao')) {
                const encodedMsg = encodeURIComponent(agent.whatsappDefaultMsg);
                btnMainWhatsApp.href = `https://wa.me/5562999999999?text=${encodedMsg}`;
            }

            // Animações de Entrada (ScrollTrigger)
            const tlClosing = gsap.timeline({
                scrollTrigger: {
                    trigger: closingSection,
                    start: "top 70%",
                    once: true
                }
            });

            tlClosing.fromTo('.closing-overline', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" })
                     .fromTo('.closing-headline', { opacity: 0, y: 40, clipPath: 'inset(100% 0 0 0)' }, { opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0)', duration: 1.2, ease: "power3.out" }, "-=0.6")
                     .fromTo('.closing-text', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, "-=0.8")
                     .fromTo('.closing-ctas', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, "-=0.6")
                     .fromTo('.closing-footer', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: "power2.out" }, "-=0.4")
                     .fromTo('.footer-bottom', { opacity: 0 }, { opacity: 1, duration: 1, ease: "power2.out" }, "-=0.5");
        }