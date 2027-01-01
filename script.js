const canvas = document.querySelector("#confetti");
const button = document.querySelector("#celebrate");
const status = document.querySelector("#status");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const context = canvas.getContext("2d");
const colors = ["#f6c86b", "#ff8a5c", "#9b87ff", "#70e1c2", "#f8f7ff"];
const maxParticles = 240;

let particles = [];
let animationFrame = null;
let lastTime = 0;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function createBurst(x, y, count) {
  const available = Math.max(0, maxParticles - particles.length);
  const burstCount = Math.min(count, available);

  for (let index = 0; index < burstCount; index += 1) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.75) * 14,
      gravity: 0.16 + Math.random() * 0.12,
      width: 5 + Math.random() * 7,
      height: 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: Math.random() > 0.8 ? "circle" : "rect",
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      life: 0,
      ttl: 100 + Math.random() * 70,
    });
  }

  if (animationFrame === null && particles.length > 0) {
    lastTime = performance.now();
    animationFrame = requestAnimationFrame(animate);
  }
}

function animate(time) {
  const delta = Math.min((time - lastTime) / 16.67, 2);
  lastTime = time;
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles = particles.filter((particle) => particle.life < particle.ttl && particle.y < window.innerHeight + 40);

  for (const particle of particles) {
    particle.life += delta;
    particle.vx *= Math.pow(0.99, delta);
    particle.vy = particle.vy * Math.pow(0.99, delta) + particle.gravity * delta;
    particle.x += particle.vx * delta;
    particle.y += particle.vy * delta;
    particle.rotation += particle.spin * delta;

    context.save();
    context.translate(particle.x, particle.y);
    context.rotate(particle.rotation);
    context.globalAlpha = Math.max(0, 1 - particle.life / particle.ttl);
    context.fillStyle = particle.color;

    if (particle.shape === "circle") {
      context.beginPath();
      context.arc(0, 0, particle.width / 2, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
    }

    context.restore();
  }

  if (particles.length > 0) {
    animationFrame = requestAnimationFrame(animate);
  } else {
    animationFrame = null;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function clearConfetti() {
  particles = [];

  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }

  context.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

function celebrate() {
  if (reduceMotion.matches) {
    status.textContent = "Wishing you a wonderful 2027!";
    return;
  }

  const bounds = button.getBoundingClientRect();
  createBurst(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2, 110);
  createBurst(window.innerWidth / 2, window.innerHeight * 0.22, 70);
  status.textContent = "Hope 2027 is extraordinary for you!";
}

button.addEventListener("click", celebrate);
window.addEventListener("resize", resizeCanvas);

if (typeof reduceMotion.addEventListener === "function") {
  reduceMotion.addEventListener("change", (event) => {
    if (event.matches) {
      clearConfetti();
    }
  });
}

resizeCanvas();

if (!reduceMotion.matches) {
  createBurst(window.innerWidth / 2, window.innerHeight * 0.22, 80);
}
