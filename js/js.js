// --- 1. PRELOADER ---
document.addEventListener("DOMContentLoaded", () => {
    const counter = document.getElementById("counter");
    const loaderBar = document.querySelector(".loader-progress");
    const preloader = document.querySelector(".preloader");

    let count = 0;
    const interval = setInterval(() => {
        count += Math.floor(Math.random() * 10) + 1;
        if (count > 100) count = 100;
        
        counter.innerText = count;
        loaderBar.style.width = `${count}%`;

        if (count === 100) {
            clearInterval(interval);
            gsap.to(preloader, {
                    y: "-100%",
                    opacity: 0,
                    duration: 0.9,
                    ease: "power4.inOut",
                    delay: 0.2,
                    onComplete: () => {
                        preloader.style.display = 'none';
                        preloader.setAttribute('aria-hidden', 'true');
                        preloader.classList.add('hidden');
                        // restore focus to main content for keyboard users
                        const main = document.getElementById('main');
                        if (main) main.focus();
                        // Start other animations after preloader is hidden
                        initAnimations();
                    }
                });
        }
    }, 30);
});

// --- 2. LENIS SMOOTH SCROLL ---
const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);

// --- INITIALIZE ANIMATIONS FUNCTION ---
function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // disable pointer-based effects on touch devices
    const hasHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    // --- 3. CUSTOM CURSOR & MAGNETIC BUTTONS ---
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorOutline = document.querySelector('.cursor-outline');
    const magneticBtns = document.querySelectorAll('.magnetic-btn');

    if (hasHover) {
        window.addEventListener('mousemove', (e) => {
        const posX = e.clientX;
        const posY = e.clientY;

        // Dot follows instantly
        cursorDot.style.left = `${posX}px`;
        cursorDot.style.top = `${posY}px`;

        // Outline follows smoothly
        cursorOutline.animate({
            left: `${posX}px`,
            top: `${posY}px`
        }, { duration: 500, fill: "forwards" });
        });
    }

    // Magnetic Button Logic
    magneticBtns.forEach(btn => {
        if (!hasHover) return; // skip magnetic behaviour on touch
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            gsap.to(btn, { x: x * 0.3, y: y * 0.3, duration: 0.3 });
            gsap.to(cursorOutline, { scale: 1.5, borderColor: 'rgba(255,255,255,0.5)', duration: 0.3 });
        });
        
        btn.addEventListener('mouseleave', () => {
            gsap.to(btn, { x: 0, y: 0, duration: 0.3 });
            gsap.to(cursorOutline, { scale: 1, borderColor: '#ff3b3b', duration: 0.3 });
        });
    });

    // --- 4. SCROLL PROGRESS BAR ---
    window.addEventListener("scroll", () => {
        const scrollTop = document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (scrollTop / scrollHeight) * 100;
        document.querySelector(".scroll-progress-bar").style.width = `${scrolled}%`;
    });

    // --- 5. TEXT SCRAMBLE EFFECT ---
    const scrambleElements = document.querySelectorAll('.scramble-text');
    const chars = '!<>-_\\/[]{}—=+*^?#________';
    
    scrambleElements.forEach(el => {
        const originalText = el.innerText;
        el.addEventListener('mouseenter', () => {
            let iterations = 0;
            const interval = setInterval(() => {
                el.innerText = el.innerText.split('').map((letter, index) => {
                    if (index < iterations) return originalText[index];
                    return chars[Math.floor(Math.random() * chars.length)];
                }).join('');
                
                if (iterations >= originalText.length) clearInterval(interval);
                iterations += 1 / 3;
            }, 30);
        });
    });

    // --- 6. HERO PARALLAX & REVEAL ---
    const heroTl = gsap.timeline();
    heroTl.from('.anim-hero', {
        y: 100, opacity: 0, stagger: 0.1, duration: 1, ease: "power4.out"
    });

    gsap.to(".hero-bg-img", {
        yPercent: 30,
        ease: "none",
        scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true
        }
    });

    // --- 7. SPOTLIGHT CARDS ---
    const cards = document.querySelectorAll('.spotlight-card');
    const techGrid = document.getElementById('tech-grid');
    if (techGrid && hasHover) {
        techGrid.onmousemove = e => {
            for(const card of cards) {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
            }
        };
    }

    // --- 8. 3D TILT EFFECT ---
    const tiltCards = document.querySelectorAll('.tilt-card');
    tiltCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -5; // Max 5deg
            const rotateY = ((x - centerX) / centerX) * 5;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0) rotateY(0)`;
        });
    });

    // --- 9. SECTION TEXT REVEALS ---
    const splitTypes = document.querySelectorAll('.reveal-text');
    splitTypes.forEach((char, i) => {
        gsap.from(char, {
            y: 50,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
                trigger: char,
                start: "top 80%",
            }
        });
    });
}

// --- 10. GODOT GAME LOGIC ---
const patchBtn = document.getElementById('patch-btn');
const codeDisplay = document.getElementById('code-display');
const playerSprite = document.getElementById('player');
const debugOverlay = document.querySelector('.debug-overlay');

// Mobile nav toggle behavior
const mobileToggle = document.getElementById('mobile-toggle');
const nav = document.querySelector('nav');
if (mobileToggle && nav) {
    mobileToggle.addEventListener('click', () => {
        const expanded = mobileToggle.getAttribute('aria-expanded') === 'true';
        mobileToggle.setAttribute('aria-expanded', String(!expanded));
        nav.classList.toggle('open');
    });
}

if (patchBtn) {
    patchBtn.addEventListener('click', () => {
        const fixedCode = `
extends CharacterBody2D
const SPEED = 300.0

func _physics_process(delta):
    # PATCH APPLIED: Logic fixed
    var direction = Input.get_axis("ui_left", "ui_right")
    if direction:
        velocity.x = direction * SPEED
    else:
        velocity.x = move_toward(velocity.x, 0, SPEED)
        
    move_and_slide()
    # SYSTEM: OPTIMAL status`;

        codeDisplay.innerHTML = "";
        let i = 0;
        function typeWriter() {
            if (i < fixedCode.length) {
                codeDisplay.innerHTML += fixedCode.charAt(i);
                i++;
                const editor = document.querySelector('.code-editor');
                editor.scrollTop = editor.scrollHeight;
                setTimeout(typeWriter, 5); 
            } else {
                startGameAnimation();
            }
        }
        typeWriter();
        
        patchBtn.style.display = 'none';
        debugOverlay.innerHTML = "<p style='color:#27c93f'>> COMPILED SUCCESSFULLY</p>";
    });
}

function startGameAnimation() {
    gsap.to(playerSprite, {
        x: 120,
        duration: 0.8,
        yoyo: true,
        repeat: -1,
        ease: "power1.inOut",
        backgroundColor: "#ff3b3b",
        boxShadow: "0 0 20px #ff3b3b"
    });
}