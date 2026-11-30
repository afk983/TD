const canvas = document.getElementById("sparkle-canvas");
const ctx = canvas.getContext("2d");

canvas.width = 600;
canvas.height = 820;

const colors = [
  "#fff7cc",
  "#ffd700",
  "#ff9900",
  "#ff4d4d",
  "#ffffff",
  "#ff80bf",
];
let avatarOutline = [];
let sparks = [];
let progress = 0;
let burstTimer = 0;

class Spark {
  constructor(x, y, color, force = null) {
    this.x = x;
    this.y = y;
    const angle = force?.angle ?? Math.random() * Math.PI * 2;
    const speed = force?.speed ?? Math.random() * 2.2 + 0.3;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.size = Math.random() * 2.2 + 0.8;
    this.alpha = 1;
    this.decay = Math.random() * 0.018 + 0.012;
    this.color = color ?? colors[Math.floor(Math.random() * colors.length)];
    this.trail = [];
  }

  update() {
    this.trail.unshift({ x: this.x, y: this.y });
    if (this.trail.length > 4) this.trail.pop();
    this.x += this.vx;
    this.y += this.vy;
    this.vx *= 0.992;
    this.vy = this.vy * 0.992 + 0.018;
    this.alpha -= this.decay;
  }

  draw() {
    if (this.alpha <= 0) return;

    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = Math.max(0.5, this.size * 0.7);
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;

    if (this.trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(this.trail[0].x, this.trail[0].y);
      for (let i = 1; i < this.trail.length; i++) {
        ctx.lineTo(this.trail[i].x, this.trail[i].y);
      }
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function getPointOnAvatar(t) {
  if (avatarOutline.length === 0) {
    const a = ((t % 1) + 1) * Math.PI * 2;
    return {
      x: 300 + Math.cos(a) * 210,
      y: 410 + Math.sin(a) * 280,
    };
  }

  const index = Math.floor((((t % 1) + 1) % 1) * avatarOutline.length);
  return avatarOutline[index];
}

function createOutlineBurst(point) {
  const color = colors[Math.floor(Math.random() * colors.length)];
  for (let i = 0; i < 18; i++) {
    const angle = (Math.PI * 2 * i) / 18 + Math.random() * 0.12;
    sparks.push(
      new Spark(point.x, point.y, color, {
        angle,
        speed: Math.random() * 2.8 + 1.2,
      }),
    );
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  progress += 0.0028;
  burstTimer++;

  const head1 = getPointOnAvatar(progress);
  const head2 = getPointOnAvatar(progress + 0.5);

  for (let i = 0; i < 3; i++) {
    sparks.push(new Spark(head1.x, head1.y));
    sparks.push(new Spark(head2.x, head2.y));
  }

  if (burstTimer % 45 === 0) {
    createOutlineBurst(getPointOnAvatar(Math.random()));
  }

  for (let i = 0; i < 1; i++) {
    const point = getPointOnAvatar(Math.random());
    sparks.push(new Spark(point.x, point.y));
  }

  for (let i = sparks.length - 1; i >= 0; i--) {
    sparks[i].update();
    sparks[i].draw();
    if (sparks[i].alpha <= 0) sparks.splice(i, 1);
  }

  requestAnimationFrame(animate);
}

const avatarCanvas = document.getElementById("avatar-canvas");
const avatarCtx = avatarCanvas.getContext("2d");
const avatar = new Image();

avatar.onload = () => {
  avatarCtx.imageSmoothingEnabled = true;
  avatarCtx.imageSmoothingQuality = "high";
  const scale = Math.min(
    avatarCanvas.width / avatar.naturalWidth,
    avatarCanvas.height / avatar.naturalHeight,
  );
  const drawWidth = avatar.naturalWidth * scale;
  const drawHeight = avatar.naturalHeight * scale;
  const offsetX = (avatarCanvas.width - drawWidth) / 2;
  const offsetY = (avatarCanvas.height - drawHeight) / 2;

  avatarCtx.clearRect(0, 0, avatarCanvas.width, avatarCanvas.height);
  avatarCtx.drawImage(avatar, offsetX, offsetY, drawWidth, drawHeight);

  const imageData = avatarCtx.getImageData(
    0,
    0,
    avatarCanvas.width,
    avatarCanvas.height,
  );
  const outline = [];
  const step = 2;

  for (let y = 0; y < avatarCanvas.height; y += step) {
    for (let x = 0; x < avatarCanvas.width; x += step) {
      const index = (y * avatarCanvas.width + x) * 4;
      if (imageData.data[index + 3] > 20) {
        let onEdge = false;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx * step;
          const ny = y + dy * step;
          if (
            nx < 0 ||
            nx >= avatarCanvas.width ||
            ny < 0 ||
            ny >= avatarCanvas.height
          ) {
            onEdge = true;
            break;
          }
          const neighbor = (ny * avatarCanvas.width + nx) * 4;
          if (imageData.data[neighbor + 3] <= 20) {
            onEdge = true;
            break;
          }
        }
        if (onEdge) outline.push({ x, y });
      }
    }
  }

  avatarOutline = outline;
};

avatar.src = "avata.png";
animate();

const PASSWORD = "2001";
const passwordScreen = document.getElementById("password-screen");
const passwordForm = document.getElementById("password-form");
const passwordInput = document.getElementById("password-input");
const passwordError = document.getElementById("password-error");
const photoFrame = document.querySelector(".photo-frame");
const backgroundMusic = document.getElementById("background-music");

function unlockPage() {
  passwordScreen.classList.add("hidden");
  document.body.classList.remove("locked");
  photoFrame.classList.remove("locked");
  sessionStorage.setItem("pageUnlocked", "true");

  if (backgroundMusic) {
    backgroundMusic.play().catch(() => {
      // Trình duyệt có thể yêu cầu tương tác trước khi phát âm thanh.
    });
  }
}

if (sessionStorage.getItem("pageUnlocked") === "true") {
  unlockPage();
} else {
  photoFrame.classList.add("locked");
  passwordInput.focus();
}

passwordForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (passwordInput.value === PASSWORD) {
    passwordError.textContent = "";
    unlockPage();
  } else {
    passwordError.textContent = "Không đúng rồi bạn ơi!";
    passwordInput.value = "";
    passwordInput.focus();
  }
});
