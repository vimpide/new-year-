const canvas = document.querySelector("#confetti");
const button = document.querySelector("#celebrate");
const status = document.querySelector("#status");
const year = document.querySelector("#year");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const context = canvas.getContext("2d");
const colors = ["#f6c86b", "#ff8a5c", "#9b87ff", "#70e1c2", "#f8f7ff"];

let particles = [];
let animationFrame = null;
let lastTime = 0;

year.textContent = new Date().getFullYear();

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

function createBurst(x, y, count) {
  for (let index = 0; index < count; index += 1) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.75) * 14,
      gravity: 0.16 + Math.random() * 0.12,
      width: 5 + Math.random() * 7,
      height: 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      life: 0,
      ttl: 100 + Math.random() * 70,
    });
  }

  if (animationFrame === null) {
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
    context.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
    context.restore();
  }

  if (particles.length > 0) {
    animationFrame = requestAnimationFrame(animate);
  } else {
    animationFrame = null;
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

function celebrate() {
  if (reduceMotion.matches) {
    status.textContent = "Wishing you a wonderful year ahead!";
    return;
  }

  const bounds = button.getBoundingClientRect();
  createBurst(bounds.left + bounds.width / 2, bounds.top + bounds.height / 2, 110);
  createBurst(window.innerWidth / 2, window.innerHeight * 0.22, 70);
  status.textContent = "Hope this year is extraordinary for you!";
}

button.addEventListener("click", celebrate);
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

if (!reduceMotion.matches) {
  createBurst(window.innerWidth / 2, window.innerHeight * 0.22, 80);
}
