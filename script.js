const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const vaultStoragePrefix = "shreyaVaultUnlocked:";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// --- EXISTING CORE FUNCTIONS --- //
function createPetals() {
  document.querySelectorAll(".petal-field").forEach((field, fieldIndex) => {
    const count = field.classList.contains("hero-petals") ? 14 : 8;
    for (let index = 0; index < count; index += 1) {
      const petal = document.createElement("span");
      const size = 8 + Math.random() * 18;
      const duration = 10 + Math.random() * 12;
      const delay = -Math.random() * duration;
      const drift = (Math.random() * 160 - 80).toFixed(1);

      petal.className = "petal";
      petal.style.setProperty("--x", `${Math.random() * 100}%`);
      petal.style.setProperty("--s", `${size.toFixed(1)}px`);
      petal.style.setProperty("--d", `${duration.toFixed(1)}s`);
      petal.style.setProperty("--delay", `${delay.toFixed(1)}s`);
      petal.style.setProperty("--drift", `${drift}px`);
      petal.style.setProperty("--r", `${Math.random() * 360}deg`);
      petal.style.setProperty("--o", `${0.22 + Math.random() * 0.42}`);
      petal.style.animationDelay = `${delay - fieldIndex * 0.9}s`;
      field.appendChild(petal);
    }
  });
}

function setupReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || prefersReducedMotion) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        window.setTimeout(() => { entry.target.style.transitionDelay = "0ms"; }, 900);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index % 5, 4) * 70}ms`;
    observer.observe(item);
  });
}

function isVaultUnlocked(id) { return localStorage.getItem(`${vaultStoragePrefix}${id}`) === "true"; }
function setVaultUnlocked(id) { localStorage.setItem(`${vaultStoragePrefix}${id}`, "true"); }

function setupVault() {
  const cards = document.querySelectorAll("[data-vault-card]");
  if (!cards.length) return;

  const refreshCards = () => {
    cards.forEach((card) => {
      const id = card.dataset.vaultId;
      const status = card.querySelector(".vault-status");
      if (isVaultUnlocked(id)) {
        card.classList.add("is-unlocked");
        status.textContent = "Unlocked";
      }
    });
  };

  if (window.location.hash === "#memories") history.replaceState(null, "", "#vault");
  refreshCards();

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const id = card.dataset.vaultId;
      sessionStorage.setItem("pendingVaultEntry", id);
      window.location.href = `game.html?vault=${encodeURIComponent(id)}`;
    });
  });
  window.addEventListener("pageshow", refreshCards);
}

function setupFlowers() {
  const overlay = document.querySelector("[data-flower-overlay]");
  const noteStage = document.querySelector("[data-flower-note]");

  document.querySelectorAll(".flower").forEach((flower) => {
    flower.addEventListener("click", () => {
      // Safety checks
      if (!overlay || !noteStage) return; 
      if (overlay.classList.contains("is-active")) return;

      flower.classList.add("bloomed");
      noteStage.textContent = flower.dataset.message;
      
      // Pass the specific flower into the function so we can reveal its box later
      launchFlowerCurtain(overlay, flower);
    });
  });
}

function launchFlowerCurtain(overlay, activeFlower) {
  const petalCount = window.matchMedia("(max-width: 760px)").matches ? 40 : 80;
  const fragment = document.createDocumentFragment();
  
  overlay.querySelectorAll(".cinematic-petal").forEach((petal) => petal.remove());
  overlay.classList.remove("curtains-open");
  overlay.classList.add("is-active");
  overlay.setAttribute("aria-hidden", "false");

  for (let index = 0; index < petalCount; index += 1) {
    const petal = document.createElement("span");
    const size = 18 + Math.random() * 40; 
    const duration = 2.2 + Math.random() * 2.5;
    const depth = 0.55 + Math.random() * 1.4;
    
    petal.className = "cinematic-petal";
    petal.style.setProperty("--x", `${Math.random() * 100}vw`);
    petal.style.setProperty("--end-x", `${Math.random() * 100}vw`);
    petal.style.setProperty("--s", `${size.toFixed(1)}px`);
    petal.style.setProperty("--z", depth.toFixed(2));
    petal.style.setProperty("--d", `${duration.toFixed(2)}s`);
    petal.style.setProperty("--delay", `${(Math.random() * 1.5).toFixed(2)}s`);
    petal.style.setProperty("--r", `${Math.random() * 360}deg`);
    fragment.appendChild(petal);
  }
  
  overlay.appendChild(fragment);

  // Trigger the curtain opening animation
  setTimeout(() => { 
    overlay.classList.add("curtains-open"); 
  }, 100); // Triggered slightly faster to guarantee it appears
  
  // Wait 6.5 seconds, close the curtain, and reveal the box below the flower
  setTimeout(() => {
    overlay.classList.remove("is-active", "curtains-open");
    overlay.setAttribute("aria-hidden", "true");
    
    // THIS is where the small box appears beneath the flower
    if(activeFlower) {
      activeFlower.classList.add("show-message");
    }

    setTimeout(() => {
      overlay.querySelectorAll(".cinematic-petal").forEach((petal) => petal.remove());
    }, 800); 
  }, 6500); 
}

function setupTilt() {
  if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--rx", `${((0.5 - py) * 11).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${((px - 0.5) * 11).toFixed(2)}deg`);
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--mx", "50%");
      card.style.setProperty("--my", "50%");
    });
  });
}

function shuffle(items) {
  return items.map((value) => ({ value, sort: Math.random() })).sort((a, b) => a.sort - b.sort).map(({ value }) => value);
}

// --- NEW MODULAR GAME ENGINE --- //
const GameEngine = {
  triggerWin: async (vaultId) => {
    const successState = document.querySelector("[data-success-state]");
    document.getElementById("game-message").textContent = "Vault Access Granted";
    setVaultUnlocked(vaultId);
    sessionStorage.removeItem("pendingVaultEntry");
    successState.classList.add("is-visible");
    successState.setAttribute("aria-hidden", "false");
    await sleep(prefersReducedMotion ? 700 : 2600);
    window.location.replace("index.html#vault");
  },
  
  triggerLoss: async () => {
    document.getElementById("game-message").textContent = "Security triggered. Resetting...";
    await sleep(1200);
    window.location.reload();
  }
};

// GAME 1: Identity Card Shuffle (Arrival)
function initIdentityGame(stage, vaultId) {
  stage.innerHTML = `<div class="shreya-board is-shuffling"></div>`;
  const board = stage.querySelector(".shreya-board");
  const names = shuffle(["Shreya", "Ananya", "Ira", "Kavya", "Mira", "Rhea", "Naina", "Tara", "Diya", "Aisha", "Kiara", "Sana"]);
  let attempts = 3;
  let locked = true;

  document.getElementById("game-attempts").textContent = "3 attempts remaining";

  names.forEach((name, index) => {
    const card = document.createElement("button");
    card.className = "identity-card";
    card.textContent = name;
    card.dataset.correct = String(name === "Shreya");
    card.style.setProperty("--shuffle-delay", `${index * 62}ms`);
    card.style.setProperty("--spin", `${index % 2 === 0 ? 1 : -1}`);
    board.appendChild(card);
  });

  setTimeout(() => {
    board.classList.remove("is-shuffling");
    board.classList.add("is-ready");
    locked = false;
    document.getElementById("game-message").textContent = "Choose the real identity.";
  }, 2200);

  board.addEventListener("click", (e) => {
    const card = e.target.closest(".identity-card");
    if (!card || locked || card.classList.contains("is-disabled")) return;

    if (card.dataset.correct === "true") {
      locked = true;
      card.classList.add("is-correct");
      GameEngine.triggerWin(vaultId);
    } else {
      attempts -= 1;
      card.classList.add("is-wrong", "is-disabled");
      document.getElementById("game-attempts").textContent = `${attempts} attempts remaining`;
      if (attempts === 0) {
        locked = true;
        GameEngine.triggerLoss();
      }
    }
  });
}

// GAME 2: Memory Sequence (Story)
async function initSequenceGame(stage, vaultId) {
  stage.innerHTML = `<div class="sequence-board">
    <button class="seq-node" data-id="0"></button><button class="seq-node" data-id="1"></button>
    <button class="seq-node" data-id="2"></button><button class="seq-node" data-id="3"></button>
  </div>`;
  
  const nodes = Array.from(stage.querySelectorAll(".seq-node"));
  const sequence = Array.from({length: 5}, () => Math.floor(Math.random() * 4));
  let userStep = 0;
  let locked = true;

  document.getElementById("game-attempts").textContent = "Memorize the pattern";
  document.getElementById("game-message").textContent = "Observe carefully...";

  await sleep(1000);

  // Play Sequence
  for (let i = 0; i < sequence.length; i++) {
    const node = nodes[sequence[i]];
    node.classList.add("active");
    await sleep(400);
    node.classList.remove("active");
    await sleep(200);
  }

  locked = false;
  document.getElementById("game-message").textContent = "Repeat the pattern.";

  nodes.forEach(node => {
    node.addEventListener("click", () => {
      if (locked) return;
      const id = parseInt(node.dataset.id);
      node.classList.add("pulse");
      setTimeout(() => node.classList.remove("pulse"), 300);

      if (id === sequence[userStep]) {
        userStep++;
        if (userStep === sequence.length) {
          locked = true;
          nodes.forEach(n => n.classList.add("success"));
          GameEngine.triggerWin(vaultId);
        }
      } else {
        locked = true;
        node.classList.add("error");
        GameEngine.triggerLoss();
      }
    });
  });
}

// GAME 3: Timing Precision (Decisions)
function initTimingGame(stage, vaultId) {
  stage.innerHTML = `
    <div class="timing-game">
      <div class="timing-track">
        <div class="timing-target"></div>
        <div class="timing-cursor"></div>
      </div>
      <button class="key-button" id="lock-btn">Lock In Decision</button>
    </div>`;
  
  const cursor = stage.querySelector(".timing-cursor");
  const btn = document.getElementById("lock-btn");
  
  // CHANGED: Only 1 lock needed now
  let locksNeeded = 1; 
  let position = 0;
  let direction = 1;
  let speed = 0.7; 
  let locked = false;
  let animationFrame;

  document.getElementById("game-attempts").textContent = `${locksNeeded} successful lock required`;
  document.getElementById("game-message").textContent = "Lock when the cursor is in the center green zone.";

  function animate() {
    if (locked) return;
    position += speed * direction;
    if (position >= 100 || position <= 0) direction *= -1;
    cursor.style.left = `${position}%`;
    animationFrame = requestAnimationFrame(animate);
  }
  
  animate();

  btn.addEventListener("click", () => {
    if (locked) return;
    locked = true;
    
    // Target is between 40% and 60%
    if (position >= 40 && position <= 60) {
      locksNeeded--;
      cursor.classList.add("success-flash");
      
      if (locksNeeded === 0) {
        GameEngine.triggerWin(vaultId);
      }
    } else {
      cursor.classList.add("error-flash");
      GameEngine.triggerLoss();
    }
  });
}

// GAME 4: Focus Tracker (Focus)
function initFocusGame(stage, vaultId) {
  stage.innerHTML = `<div class="focus-arena"><button class="focus-target"></button></div>`;
  const target = stage.querySelector(".focus-target");
  const arena = stage.querySelector(".focus-arena");
  let clicksNeeded = 1;
  let timer;

  document.getElementById("game-attempts").textContent = `${clicksNeeded} captures remaining`;
  document.getElementById("game-message").textContent = "Catch the moving target.";

  function moveTarget() {
    const maxX = arena.clientWidth - target.clientWidth;
    const maxY = arena.clientHeight - target.clientHeight;
    target.style.left = `${Math.random() * maxX}px`;
    target.style.top = `${Math.random() * maxY}px`;
    
    clearTimeout(timer);
    // Target moves away if you are too slow
    timer = setTimeout(moveTarget, 1200 - (5 - clicksNeeded) * 150); 
  }

  target.addEventListener("click", () => {
    clicksNeeded--;
    document.getElementById("game-attempts").textContent = `${clicksNeeded} captures remaining`;
    
    if (clicksNeeded === 0) {
      clearTimeout(timer);
      target.classList.add("captured");
      GameEngine.triggerWin(vaultId);
    } else {
      target.classList.add("hit");
      setTimeout(() => target.classList.remove("hit"), 100);
      moveTarget();
    }
  });

  setTimeout(moveTarget, 500);
}

// GAME 5: Logic Decrypt (Logic)
function initLogicGame(stage, vaultId) {
  stage.innerHTML = `
    <div class="logic-board">
      <div class="dial-group">
        <button class="dial-btn up" data-index="0">▲</button>
        <span class="dial-val" id="val-0">0</span>
        <button class="dial-btn down" data-index="0">▼</button>
        <span class="dial-hint" id="hint-0">-</span>
      </div>
      <div class="dial-group">
        <button class="dial-btn up" data-index="1">▲</button>
        <span class="dial-val" id="val-1">0</span>
        <button class="dial-btn down" data-index="1">▼</button>
        <span class="dial-hint" id="hint-1">-</span>
      </div>
      <div class="dial-group">
        <button class="dial-btn up" data-index="2">▲</button>
        <span class="dial-val" id="val-2">0</span>
        <button class="dial-btn down" data-index="2">▼</button>
        <span class="dial-hint" id="hint-2">-</span>
      </div>
    </div>
    <button class="key-button logic-verify" id="verify-btn">Verify Code</button>
  `;

  const code = [Math.floor(Math.random()*10), Math.floor(Math.random()*10), Math.floor(Math.random()*10)];
  const current = [0, 0, 0];
  let attempts = 15;
  let locked = false;

  document.getElementById("game-attempts").textContent = `${attempts} attempts remaining`;
  document.getElementById("game-message").textContent = "Crack the 3-digit logic code. Follow the hints.";

  stage.querySelectorAll(".dial-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      if(locked) return;
      const idx = parseInt(btn.dataset.index);
      if (btn.classList.contains("up")) current[idx] = current[idx] === 9 ? 0 : current[idx] + 1;
      if (btn.classList.contains("down")) current[idx] = current[idx] === 0 ? 9 : current[idx] - 1;
      document.getElementById(`val-${idx}`).textContent = current[idx];
      document.getElementById(`hint-${idx}`).textContent = "-"; // Reset hint on change
    });
  });

  document.getElementById("verify-btn").addEventListener("click", () => {
    if(locked) return;
    let correct = 0;
    
    current.forEach((val, idx) => {
      const hintEl = document.getElementById(`hint-${idx}`);
      if (val === code[idx]) {
        hintEl.textContent = "✓";
        hintEl.style.color = "#4d3712";
        correct++;
      } else if (val < code[idx]) {
        hintEl.textContent = "Higher";
      } else {
        hintEl.textContent = "Lower";
      }
    });

    if (correct === 3) {
      locked = true;
      GameEngine.triggerWin(vaultId);
    } else {
      attempts--;
      document.getElementById("game-attempts").textContent = `${attempts} attempts remaining`;
      if (attempts === 0) {
        locked = true;
        GameEngine.triggerLoss();
      }
    }
  });
}

function setupGameRouting() {
  const stage = document.getElementById("game-stage");
  if (!stage) return;

  const params = new URLSearchParams(window.location.search);
  const vaultId = params.get("vault") || sessionStorage.getItem("pendingVaultEntry") || "arrival";
  
  const gameConfig = {
    arrival: { title: "Find The Real", desc: "Twelve identities enter. Only one is genuine. Watch the shuffle.", init: initIdentityGame },
    story: { title: "Memory Sequence", desc: "A true story follows a strict timeline. Memorize and repeat the pattern.", init: initSequenceGame },
    decisions: { title: "Precision Timing", desc: "Good decisions require perfect timing. Lock the core when aligned.", init: initTimingGame },
    focus: { title: "Focus Tracker", desc: "Distractions move fast. Prove your focus by capturing the target 5 times.", init: initFocusGame },
    logic: { title: "Logic Decrypt", desc: "Use the feedback system to deduce the 3-digit combination.", init: initLogicGame }
  };

  const config = gameConfig[vaultId] || gameConfig.arrival;
  
  document.getElementById("game-eyebrow").textContent = `Security Protocol: ${vaultId.toUpperCase()}`;
  document.getElementById("game-title").textContent = config.title;
  document.getElementById("game-desc").textContent = config.desc;

  // Launch specific game
  config.init(stage, vaultId);
}

// --- INITIALIZATION --- //
// Wrapped in DOMContentLoaded to prevent any loading timing issues
document.addEventListener("DOMContentLoaded", () => {
  createPetals();
  setupReveal();
  setupVault();
  setupFlowers();
  setupTilt();
  // We only run parallax if elements exist, safely ignored otherwise
  if(typeof setupHeroParallax === "function") setupHeroParallax();
  if(typeof setupTimelineProgress === "function") setupTimelineProgress();
  setupGameRouting();
});

window.addEventListener("load", () => {
  if (window.location.hash === "#vault") {
    const vault = document.getElementById("vault");
    if (vault) {
      vault.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  }
});
