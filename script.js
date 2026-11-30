// CHIKUU — INTERACTIVE EXPERIENCE

function goToPage(pageNumber) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const nextPage = document.getElementById(`page${pageNumber}`);

    if (!nextPage) return;

    void nextPage.offsetWidth;
    nextPage.classList.add("active");

    if (pageNumber === 4) {
        startCountdown();
    }

    if (pageNumber === 5) {
        startFireworks();
    }
}


// PASSWORD
function unlockPage() {
    const password = document.getElementById("password").value;
    const error = document.getElementById("error");
    const card = document.querySelector("#page1 .card");

    if (password === "vanshik143") {
        error.textContent = "";
        document.querySelector("#page1 button").textContent = "Unlocked ♡";

        setTimeout(() => goToPage(2), 500);
    } else {
        error.textContent = "Incorrect password. Try again ♡";
        card.classList.remove("shake");
        void card.offsetWidth;
        card.classList.add("shake");
    }
}


// ANSWERS
function reveal(button, answer) {
    button.textContent = answer;
    button.classList.add("revealed");
    button.disabled = true;
}


// COUNTDOWN
let countdownInterval;

function startCountdown() {
    clearInterval(countdownInterval);

    let count = 5;
    const display = document.getElementById("countdown");

    display.textContent = count;

    countdownInterval = setInterval(() => {
        count--;

        if (count > 0) {
            display.textContent = count;
        } else {
            clearInterval(countdownInterval);
            goToPage(5);
        }
    }, 1000);
}


// 3D CARD HOVER
document.querySelectorAll(".card").forEach(card => {
    card.addEventListener("mousemove", event => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -6;
        const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 6;

        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);

        card.style.transform =
            `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px) scale(1.01)`;
    });

    card.addEventListener("mouseleave", () => {
        card.style.transform = "";
    });
});


// ENTER KEY
document.getElementById("password").addEventListener("keydown", event => {
    if (event.key === "Enter") unlockPage();
});


// FIREWORKS
let fireworksFrame;
let fireworksRunning = false;
let particles = [];
let rockets = [];
let lastLaunch = 0;

function startFireworks() {
    const canvas = document.getElementById("fireworks");
    const ctx = canvas.getContext("2d");

    if (fireworksFrame) {
        cancelAnimationFrame(fireworksFrame);
    }

    fireworksRunning = true;
    particles = [];
    rockets = [];
    lastLaunch = 0;

    function resize() {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();

    const colors = [
        "#DCA8C0",
        "#D5B46F",
        "#FFFFFF",
        "#F19DBE",
        "#E9C9A0",
        "#C78DAA"
    ];

    function launchRocket(width, height) {
        rockets.push({
            x: Math.random() * width,
            y: height,
            targetY: height * (0.15 + Math.random() * 0.45),
            speed: 3 + Math.random() * 2,
            color: colors[Math.floor(Math.random() * colors.length)]
        });
    }

    function explode(rocket) {
        const count = 65 + Math.floor(Math.random() * 45);

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 4;

            particles.push({
                x: rocket.x,
                y: rocket.y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                size: 1 + Math.random() * 2.2,
                color: rocket.color
            });
        }
    }

    function animate(timestamp) {
        if (!fireworksRunning) return;

        const rect = canvas.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        ctx.clearRect(0, 0, width, height);

        // Launch new fireworks
        if (timestamp - lastLaunch > 650) {
            launchRocket(width, height);
            lastLaunch = timestamp;
        }

        // Rocket movement
        rockets.forEach((rocket, index) => {
            rocket.y -= rocket.speed;

            ctx.beginPath();
            ctx.arc(rocket.x, rocket.y, 2, 0, Math.PI * 2);
            ctx.fillStyle = rocket.color;
            ctx.fill();

            if (rocket.y <= rocket.targetY) {
                explode(rocket);
                rockets.splice(index, 1);
            }
        });

        // Firework particles
        particles.forEach((particle, index) => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.035;
            particle.vx *= 0.992;
            particle.vy *= 0.992;
            particle.alpha -= 0.012;

            ctx.globalAlpha = Math.max(0, particle.alpha);
            ctx.beginPath();
            ctx.arc(
                particle.x,
                particle.y,
                particle.size,
                0,
                Math.PI * 2
            );

            ctx.fillStyle = particle.color;
            ctx.fill();

            if (particle.alpha <= 0) {
                particles.splice(index, 1);
            }
        });

        ctx.globalAlpha = 1;

        fireworksFrame = requestAnimationFrame(animate);
    }

    fireworksFrame = requestAnimationFrame(animate);
}
