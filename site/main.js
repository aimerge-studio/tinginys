(function () {
  "use strict";

  const calculator = globalThis.TinginysCalculator;
  const numberFormat = new Intl.NumberFormat("lt-LT");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const DISC_SIZE = 800;
  const DISC_CENTRE = 400;
  const DISC_RADIUS = 342;
  // Each recipe has its own cut face, chosen with <body data-cut="...">.
  const cutStyles = {
    classic: { base: "#25150f", shards: ["#f7e2ba", "#edcb94", "#dcae6e", "#f9e8ca", "#c98f52"] },
    milk: { base: "#4a2c1b", shards: ["#f7e2ba", "#edcb94", "#dcae6e", "#f9e8ca"] },
    white: { base: "#f3e4c6", shards: ["#c98f52", "#dcae6e", "#b87945", "#a8693a"] },
    dark: { base: "#100604", shards: ["#edcb94", "#dcae6e", "#c98f52", "#3d1c10", "#572a18"] },
    nuts: { base: "#25150f", shards: ["#f7e2ba", "#edcb94", "#a9683a", "#8a4c27", "#f5ead6", "#9c2f2a"] },
    oats: { base: "#3d2415", shards: ["#e3cda4", "#c9a674", "#8d5a33", "#6f3f22", "#efe0c0"] }
  };
  const cutStyle = cutStyles[document.body.dataset.cut] || cutStyles.classic;
  const biscuitColours = cutStyle.shards;

  function grams(value) {
    return `${numberFormat.format(value)} g`;
  }

  function randomGenerator(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Both the cut face and the side of the log are built from these same shards.
  function drawBiscuitShard(ctx, random, x, y, width, height, rotation) {
    const corner = Math.min(width, height) * 0.17;
    const points = [
      [-width / 2 + random() * corner, -height / 2],
      [width / 2 - random() * corner, -height / 2 + random() * corner],
      [width / 2, -height / 2 + random() * corner],
      [width / 2 - random() * corner, height / 2],
      [width / 2 - random() * width * 0.3, height / 2 - random() * corner],
      [-width / 2 + random() * corner, height / 2],
      [-width / 2, height / 2 - random() * corner],
      [-width / 2 + random() * corner, -height / 2 + random() * corner]
    ];

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.beginPath();
    points.forEach(function (point, index) {
      if (index === 0) ctx.moveTo(point[0], point[1]);
      else ctx.lineTo(point[0], point[1]);
    });
    ctx.closePath();
    ctx.fillStyle = biscuitColours[Math.floor(random() * biscuitColours.length)];
    ctx.fill();
    ctx.lineWidth = 1.5 + random() * 2;
    ctx.strokeStyle = "rgba(79,42,21,0.62)";
    ctx.stroke();
    ctx.clip();

    const flecks = 2 + Math.floor(random() * 5);
    for (let fleck = 0; fleck < flecks; fleck += 1) {
      ctx.beginPath();
      ctx.arc((random() - 0.5) * width, (random() - 0.5) * height, 0.6 + random() * 1.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(91,49,23,0.42)";
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(-width * 0.38, -height * 0.32);
    ctx.lineTo(width * 0.28, -height * 0.36);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(255,250,224,0.5)";
    ctx.stroke();
    ctx.restore();
  }

  function makePattern(ratio) {
    const pattern = document.createElement("canvas");
    pattern.width = DISC_SIZE;
    pattern.height = DISC_SIZE;
    pattern.ratio = ratio;
    const ctx = pattern.getContext("2d");
    const random = randomGenerator(Math.floor(Math.random() * 4294967296));

    ctx.save();
    ctx.beginPath();
    ctx.arc(DISC_CENTRE, DISC_CENTRE, DISC_RADIUS, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = cutStyle.base;
    ctx.fillRect(0, 0, DISC_SIZE, DISC_SIZE);

    for (let i = 0; i < 850; i += 1) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * DISC_RADIUS;
      const size = 0.5 + random() * 2.2;
      ctx.fillStyle = random() > 0.5 ? "rgba(255,235,205,0.09)" : "rgba(0,0,0,0.18)";
      ctx.fillRect(DISC_CENTRE + Math.cos(angle) * distance, DISC_CENTRE + Math.sin(angle) * distance, size, size);
    }

    const density = Math.min(1, Math.max(0, ratio * 1.65));
    const shardCount = density === 0 ? 0 : Math.round(55 + density * 180);
    for (let i = 0; i < shardCount; i += 1) {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * (DISC_RADIUS + 20);
      const scale = 0.75 + density * 0.55;
      drawBiscuitShard(
        ctx,
        random,
        DISC_CENTRE + Math.cos(angle) * distance,
        DISC_CENTRE + Math.sin(angle) * distance,
        (18 + Math.pow(random(), 1.4) * 62) * scale,
        (12 + Math.pow(random(), 1.3) * 39) * scale,
        random() * Math.PI
      );
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(DISC_CENTRE, DISC_CENTRE, DISC_RADIUS - 4, 0, Math.PI * 2);
    ctx.lineWidth = 9;
    ctx.strokeStyle = "#fff7e8";
    ctx.stroke();
    return pattern;
  }

  function makeLogTextures(ratio) {
    const side = document.createElement("canvas");
    side.width = 720;
    side.height = 140;
    const ctx = side.getContext("2d");
    const random = randomGenerator(Math.floor(Math.random() * 4294967296));
    const density = Math.min(1, Math.max(0, ratio * 1.65));
    ctx.fillStyle = cutStyle.base;
    ctx.fillRect(0, 0, side.width, side.height);

    const shardCount = density === 0 ? 0 : Math.round(45 + density * 90);
    for (let i = 0; i < shardCount; i += 1) {
      const scale = 0.7 + density * 0.45;
      drawBiscuitShard(
        ctx,
        random,
        random() * side.width,
        random() * side.height,
        (12 + random() * 35) * scale,
        (7 + random() * 20) * scale,
        random() * Math.PI
      );
    }
    return { side, face: makePattern(ratio), ratio };
  }

  function createCuttingBoard() {
    const canvas = document.getElementById("tinginys-canvas");
    const cutButton = document.getElementById("cut-button");
    const cutCount = document.getElementById("cut-count");
    const cutStatus = document.getElementById("cut-status");
    if (!canvas || !cutButton) return { setBiscuitRatio: function () {} };

    const context = canvas.getContext("2d", { alpha: true });
    let biscuitRatio = 0.4;
    let currentPattern;
    let animation = null;
    let activePointer = null;
    let pointerX = 480;
    let keyboardX = 480;
    let guideUntil = 0;
    let cuts = 0;
    let frameRequest = 0;

    function drawGuide(x, alpha) {
      const dx = x - DISC_CENTRE;
      const halfHeight = Math.sqrt(Math.max(0, (DISC_RADIUS - 10) ** 2 - dx ** 2));
      context.save();
      context.globalAlpha = alpha;
      context.setLineDash([14, 10]);
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(x, DISC_CENTRE - halfHeight);
      context.lineTo(x, DISC_CENTRE + halfHeight);
      context.lineWidth = 9;
      context.strokeStyle = "#1b100c";
      context.stroke();
      context.lineWidth = 4;
      context.strokeStyle = "#dfff4f";
      context.stroke();
      context.restore();
    }

    function draw(time) {
      context.setTransform(canvas.width / DISC_SIZE, 0, 0, canvas.height / DISC_SIZE, 0, 0);
      context.clearRect(0, 0, DISC_SIZE, DISC_SIZE);
      context.beginPath();
      context.arc(DISC_CENTRE + 11, DISC_CENTRE + 13, DISC_RADIUS, 0, Math.PI * 2);
      context.fillStyle = "#dfff4f";
      context.fill();

      if (!animation) {
        context.drawImage(currentPattern, 0, 0);
        if (activePointer !== null || time < guideUntil) drawGuide(pointerX, 1);
        return;
      }

      const progress = Math.min(1, Math.max(0, (time - animation.started) / 850));
      animation.progress = progress;
      context.drawImage(animation.freshPattern, 0, 0);

      const direction = animation.direction;
      context.save();
      context.translate(DISC_CENTRE + direction * 75 * progress, DISC_CENTRE + 630 * progress * progress);
      context.rotate(direction * 0.55 * progress);
      context.translate(-DISC_CENTRE, -DISC_CENTRE);
      context.beginPath();
      if (direction < 0) context.rect(0, 0, animation.x, DISC_SIZE);
      else context.rect(animation.x, 0, DISC_SIZE - animation.x, DISC_SIZE);
      context.clip();
      context.globalAlpha = 1 - Math.max(0, (progress - 0.78) / 0.22);
      context.drawImage(animation.oldPattern, 0, 0);
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(animation.x, DISC_CENTRE - DISC_RADIUS);
      context.lineTo(animation.x, DISC_CENTRE + DISC_RADIUS);
      context.lineWidth = 5;
      context.strokeStyle = "#dfff4f";
      context.stroke();
      context.restore();

      if (progress < 0.22) drawGuide(animation.x, 1 - progress / 0.22);
    }

    function finishCut() {
      if (!animation) return;
      currentPattern = Math.abs(animation.freshPattern.ratio - biscuitRatio) > 0.001
        ? makePattern(biscuitRatio)
        : animation.freshPattern;
      animation = null;
      cancelAnimationFrame(frameRequest);
      cutButton.disabled = false;
      canvas.removeAttribute("aria-disabled");
      cuts += 1;
      cutCount.textContent = String(cuts + 1).padStart(3, "0");
      cutStatus.textContent = `Riekė nukrito. Šviežias pjūvis numeris ${cuts + 1}.`;
      draw(performance.now());
    }

    function frame(time) {
      if (!animation) return;
      draw(time);
      if (animation.progress >= 1 || reducedMotion.matches) finishCut();
      else frameRequest = requestAnimationFrame(frame);
    }

    function cut(x) {
      if (animation) return;
      const cutX = Math.round(Math.min(590, Math.max(210, x)));
      animation = {
        x: cutX,
        direction: cutX < DISC_CENTRE ? -1 : 1,
        oldPattern: currentPattern,
        freshPattern: makePattern(biscuitRatio),
        started: performance.now(),
        progress: 0
      };
      activePointer = null;
      guideUntil = 0;
      cutButton.disabled = true;
      canvas.setAttribute("aria-disabled", "true");
      if (reducedMotion.matches) finishCut();
      else frameRequest = requestAnimationFrame(frame);
    }

    function eventX(event) {
      const bounds = canvas.getBoundingClientRect();
      return ((event.clientX - bounds.left) / bounds.width) * DISC_SIZE;
    }

    canvas.addEventListener("pointerdown", function (event) {
      if (animation || (event.pointerType === "mouse" && event.button !== 0)) return;
      canvas.focus({ preventScroll: true });
      activePointer = event.pointerId;
      pointerX = Math.min(620, Math.max(180, eventX(event)));
      canvas.setPointerCapture(event.pointerId);
      draw(performance.now());
    });
    canvas.addEventListener("pointermove", function (event) {
      if (event.pointerId !== activePointer) return;
      pointerX = Math.min(620, Math.max(180, eventX(event)));
      draw(performance.now());
    });
    canvas.addEventListener("pointerup", function (event) {
      if (event.pointerId !== activePointer) return;
      pointerX = Math.min(620, Math.max(180, eventX(event)));
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
      activePointer = null;
      cut(pointerX);
    });
    canvas.addEventListener("pointercancel", function () {
      activePointer = null;
      if (!animation) draw(performance.now());
    });
    canvas.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        keyboardX = Math.min(590, Math.max(210, keyboardX + (event.key === "ArrowLeft" ? -25 : 25)));
        pointerX = keyboardX;
        guideUntil = performance.now() + 1600;
        if (!animation) draw(performance.now());
      } else if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        cut(keyboardX);
      }
    });
    cutButton.addEventListener("click", function () { cut(keyboardX); });

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(1, Math.round(bounds.width * pixelRatio));
      const height = Math.max(1, Math.round(bounds.height * pixelRatio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      draw(performance.now());
    }

    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);
    reducedMotion.addEventListener("change", function () {
      if (reducedMotion.matches && animation) finishCut();
    });

    currentPattern = makePattern(biscuitRatio);
    resize();

    return {
      setBiscuitRatio: function (ratio) {
        const nextRatio = Math.min(1, Math.max(0, Number.isFinite(ratio) ? ratio : 0.4));
        if (Math.abs(nextRatio - biscuitRatio) < 0.001) return;
        biscuitRatio = nextRatio;
        if (!animation) {
          currentPattern = makePattern(biscuitRatio);
          draw(performance.now());
        }
      }
    };
  }

  function createLogVisual() {
    const canvas = document.getElementById("log-canvas");
    if (!canvas) return { update: function () {} };

    const context = canvas.getContext("2d", { alpha: true });
    const pixelsPerCm = 8.5;
    let width = 600;
    let height = 152;
    let ratio = 0.4;
    let textures = makeLogTextures(ratio);
    let sidePattern = context.createPattern(textures.side, "repeat");
    let currentLength = 32;
    let targetLength = 32;
    let animation = null;
    let frameRequest = 0;

    function draw() {
      context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
      context.clearRect(0, 0, width, height);
      const boardY = height - 20;

      context.fillStyle = "#b87945";
      context.fillRect(10, boardY, width - 20, 8);
      context.fillStyle = "#1b100c";
      context.fillRect(10, boardY, width - 20, 2);
      context.fillRect(24, boardY + 8, 8, 5);
      context.fillRect(width - 32, boardY + 8, 8, 5);
      if (currentLength <= 0) return;

      const radiusY = Math.min(48, height * 0.32);
      const endX = 42;
      const centreY = boardY - radiusY - 2;
      const bodyLength = currentLength * pixelsPerCm;
      const bodyEnd = endX + bodyLength;
      const visibleEnd = Math.min(width + 4, bodyEnd);
      const top = centreY - radiusY;

      context.fillStyle = "#dfff4f";
      context.fillRect(endX + 5, boardY - 6, Math.max(0, Math.min(bodyLength, width - endX)), 6);
      context.fillStyle = sidePattern;
      context.fillRect(endX, top, Math.max(0, visibleEnd - endX), radiusY * 2);
      context.fillStyle = "#1b100c";
      context.fillRect(endX, top, Math.max(0, visibleEnd - endX), 3);
      context.fillRect(endX, top + radiusY * 2 - 3, Math.max(0, visibleEnd - endX), 3);

      const visibleLength = Math.min(currentLength, (width - endX) / pixelsPerCm);
      context.strokeStyle = "rgba(255,247,232,0.56)";
      context.lineWidth = 1;
      for (let cm = 2; cm < visibleLength; cm += 2) {
        const x = Math.round(endX + cm * pixelsPerCm) + 0.5;
        context.beginPath();
        context.moveTo(x, top + 4);
        context.lineTo(x, top + radiusY * 2 - 4);
        context.stroke();
      }

      context.save();
      context.beginPath();
      context.ellipse(endX, centreY, 20, radiusY, 0, 0, Math.PI * 2);
      context.clip();
      context.drawImage(textures.face, endX - radiusY, top, radiusY * 2, radiusY * 2);
      context.restore();
      context.beginPath();
      context.ellipse(endX, centreY, 20, radiusY, 0, 0, Math.PI * 2);
      context.lineWidth = 3;
      context.strokeStyle = "#fff7e8";
      context.stroke();

      const label = `${Math.round(currentLength)} cm`;
      context.font = "800 14px Helvetica, Arial, sans-serif";
      const labelWidth = context.measureText(label).width;
      if (bodyLength > labelWidth + 28) {
        const labelX = bodyEnd > width
          ? width - labelWidth - 18
          : endX + Math.max(18, bodyLength - labelWidth - 18);
        context.fillStyle = "#dfff4f";
        context.fillRect(labelX - 8, centreY - 13, labelWidth + 16, 26);
        context.fillStyle = "#1b100c";
        context.fillText(label, labelX, centreY + 5);
      }
    }

    function frame(time) {
      if (!animation) return;
      const progress = Math.min(1, (time - animation.started) / 360);
      const eased = 1 - Math.pow(1 - progress, 3);
      currentLength = animation.from + (animation.to - animation.from) * eased;
      draw();
      if (progress < 1) frameRequest = requestAnimationFrame(frame);
      else {
        currentLength = animation.to;
        animation = null;
        draw();
      }
    }

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      draw();
    }

    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize", resize);
    reducedMotion.addEventListener("change", function () {
      if (!reducedMotion.matches) return;
      cancelAnimationFrame(frameRequest);
      animation = null;
      currentLength = targetLength;
      draw();
    });
    resize();

    return {
      update: function (result) {
        targetLength = result.logLengthCm;
        if (Math.abs(result.biscuitRatio - ratio) > 0.001) {
          ratio = result.biscuitRatio;
          textures = makeLogTextures(ratio);
          sidePattern = context.createPattern(textures.side, "repeat");
        }
        cancelAnimationFrame(frameRequest);
        if (reducedMotion.matches || targetLength === currentLength) {
          animation = null;
          currentLength = targetLength;
          draw();
          return;
        }
        animation = { from: currentLength, to: targetLength, started: performance.now() };
        frameRequest = requestAnimationFrame(frame);
      }
    };
  }

  const cuttingBoard = createCuttingBoard();
  const logVisual = createLogVisual();

  function setupCalculator() {
    const form = document.getElementById("calc-form");
    if (!form || !calculator) return;

    const plural = calculator.plural;
    const people = document.getElementById("people");
    const hunger = document.getElementById("hunger");
    const biscuits = document.getElementById("biscuits");
    const nuts = document.getElementById("nuts");
    const peopleInputs = document.getElementById("people-inputs");
    const biscuitInputs = document.getElementById("biscuit-inputs");
    const hungerOutput = document.getElementById("hunger-output");
    const batchLabel = document.getElementById("batch-label");
    const nutsResult = document.getElementById("nuts-result");
    const zeroNote = document.getElementById("zero-note");
    const summary = document.getElementById("calc-summary");
    const hungerLevels = [
      { amount: 0.65, name: "po kąsnelį", description: "Po kąsnelį — viena riekė, bent jau plane." },
      { amount: 1, name: "normalus alkis", description: "Kaip reikiant — dvi riekės žmogui." },
      { amount: 1.45, name: "kur mano dalis?", description: "Kur mano dalis? — po tris riekės, be derybų." }
    ];

    function selectedMode() {
      return form.elements.mode.value === "biscuits" ? "biscuits" : "people";
    }

    function update() {
      const mode = selectedMode();
      const hungerLevel = hungerLevels[Number(hunger.value)] || hungerLevels[1];
      peopleInputs.hidden = mode === "biscuits";
      biscuitInputs.hidden = mode !== "biscuits";
      people.disabled = mode === "biscuits";
      hunger.disabled = mode === "biscuits";
      biscuits.disabled = mode !== "biscuits";
      hungerOutput.textContent = hungerLevel.description;

      const result = calculator.calculate({
        mode,
        people: people.value,
        hunger: hungerLevel.amount,
        biscuits: biscuits.value,
        nuts: nuts.checked
      });
      const amounts = result.ingredients;

      document.getElementById("result-biscuits").textContent = grams(amounts.biscuits);
      document.getElementById("result-butter").textContent = grams(amounts.butter);
      document.getElementById("result-milk").textContent = result.wholeCans
        ? `${grams(amounts.milk)} · ${result.milkCans} ${plural(result.milkCans, "skardinė", "skardinės", "skardinių")}`
        : grams(amounts.milk);
      document.getElementById("result-cocoa").textContent = `${grams(amounts.cocoa)} · apie ${result.cocoaSpoons} valg. š.`;
      document.getElementById("result-nuts").textContent = grams(amounts.nuts);
      nutsResult.hidden = !result.withNuts;
      document.getElementById("result-length").textContent = result.logLengthCm ? `Apie ${result.logLengthCm} cm` : "0 cm";
      document.getElementById("result-slices").textContent = `${result.slices} ${plural(result.slices, "riekė", "riekės", "riekių")}`;
      zeroNote.hidden = amounts.biscuits !== 0;

      batchLabel.textContent = mode === "people"
        ? `${result.people} ${plural(result.people, "žmogui", "žmonėms", "žmonėms")} · ${hungerLevel.name}`
        : `Iš ${grams(amounts.biscuits)} sausainių`;
      document.getElementById("pattern-note").textContent = amounts.biscuits
        ? `Pjūvyje dabar apie ${Math.round(result.biscuitRatio * 100)} % sausainių. Pjūvis viršuje jau prisitaikė.`
        : "Be sausainių pjūvis liko be šukių. Panašu į labai tamsų tuščią lėkštę.";
      summary.textContent = amounts.biscuits
        ? `${grams(amounts.biscuits)} sausainių, ${grams(amounts.butter)} sviesto, ${grams(amounts.milk)} kondensuoto pieno ir ${grams(amounts.cocoa)} kakavos. Rąstelis apie ${result.logLengthCm} cm, ${result.slices} ${plural(result.slices, "riekė", "riekės", "riekių")}. Šaldyti bent ${result.chillHours} valandas.`
        : "Nulinė partija. Įrašyk daugiau sausainių arba valgytojų.";

      cuttingBoard.setBiscuitRatio(result.biscuitRatio);
      logVisual.update(result);
    }

    form.addEventListener("input", update);
    form.addEventListener("submit", function (event) { event.preventDefault(); });
    update();
  }

  function setupLazyMethod() {
    const slider = document.getElementById("lazy-level");
    const output = document.getElementById("lazy-value");
    const list = document.getElementById("method-list");
    if (!slider || !output || !list) return;

    const methods = {
      1: [
        "Sausainius sulaužyk į maždaug 1–2 cm gabalėlius. Ne miltus — pjūvyje turi matytis šukės.",
        "Nedidelėje keptuvėje ant silpnos ugnies ištirpink sviestą. Įpilk kondensuoto pieno, įberk kakavos ir maišyk, kol mišinys taps vientisas. Neužvirink.",
        "Nukašk keptuvę ir palauk apie 5 minutes, kad karštas kakavos mišinys šiek tiek atauštų.",
        "Supilk mišinį į sausainius. Jei naudoji riešutus, suberk ir juos. Maišyk, kol visos šukės pasidengs kakava.",
        "Dėk masę ant kepimo popieriaus arba maistinės plėvelės. Tvirtai suformuok rąstelį ir sandariai suvyniok.",
        "Šaldyk bent 6 valandas, o geriausia per naktį. Pjaustyk maždaug 2 cm riekėmis aštriu peiliu."
      ],
      2: [
        "Sausainius sulaužyk į maždaug 1–2 cm gabalėlius. Smulkinti iki miltų nebūtina — net ir tinginys turi turėti charakterį.",
        "Ant silpnos ugnies ištirpink sviestą, įpilk kondensuoto pieno ir įberk kakavos. Išmaišyk, nukelk nuo ugnies ir palauk 5 minutes.",
        "Supilk kakavos mišinį ant sausainių, suberk riešutus, jei juos naudoji, ir gerai išmaišyk.",
        "Ant kepimo popieriaus arba maistinės plėvelės suformuok tvirtą rąstelį ir sandariai suvyniok.",
        "Šaldyk bent 6 valandas. Pjaustyk apie 2 cm riekėmis, kai šaldytuvas jau padarė savo dalį."
      ],
      3: [
        "Sulaužyk sausainius į didelį indą. Gabalėliai tegul būna skirtingi — lygumas čia ne vertinimo kriterijus.",
        "Keptuvėje ant silpnos ugnies ištirpink sviestą su kondensuotu pienu ir kakava. Maišyk iki vientisos masės ir nukelk nuo ugnies.",
        "Supilk ant sausainių, įmesk riešutus, jei naudoji, išmaišyk ir tvirtai suformuok rąstelį kepimo popieriuje arba maistinėje plėvelėje.",
        "Suvyniok ir šaldyk bent 6 valandas. Pjaustyk šaltą, maždaug 2 cm riekėmis."
      ],
      4: [
        "Ištirpink sviestą, sumaišyk su kondensuotu pienu ir kakava. Indas vienas, ugnis silpna, mintys trumpos.",
        "Suberk sausainių gabalėlius ir norimus riešutus. Išmaišyk, dėk ant plėvelės ar popieriaus ir suvyniok į rąstelį.",
        "Šaldyk bent 6 valandas. Tada pjaustyk. Peilis čia reikalingesnis už motyvaciją."
      ],
      5: [
        "Ištirpink sviestą, sumaišyk su pienu ir kakava, suberk sausainius bei riešutus. Maišyk, kol viskas taps panašu į tinginį.",
        "Suvyniok į rąstelį ir šaldyk bent 6 valandas. Po to pjaustyk riekėmis. Viskas."
      ],
      6: [
        "Vienam inde ištirpink sviestą, suberk visus ingredientus, sumaišyk, suvyniok į rąstelį ir šaldyk 6 valandas. Indą nuplaus rytojaus tu."
      ]
    };
    const labels = {
      1: "1 — kaip iš knygos",
      2: "2 — beveik netingiu",
      3: "3 — be ceremonijų",
      4: "4 — viskas vienoje keptuvėje",
      5: "5 — dvi mintys ir tiek",
      6: "6 — indą plaus rytoj"
    };

    function updateMethod() {
      const level = slider.value;
      output.textContent = labels[level];
      const items = methods[level].map(function (text) {
        const item = document.createElement("li");
        item.textContent = text;
        return item;
      });
      list.replaceChildren.apply(list, items);
    }

    slider.addEventListener("input", updateMethod);
    updateMethod();
  }

  // Recipe pages: the amounts live in the ingredient list, this only scales them.
  function setupBatch() {
    const input = document.getElementById("batch-people");
    if (!input || !calculator) return;
    const basePeople = Number(input.defaultValue);
    const amounts = document.querySelectorAll("[data-amount]");
    const status = document.getElementById("batch-status");

    input.addEventListener("input", function () {
      const people = Math.floor(Math.min(200, Math.max(0, Number(input.value) || 0)));
      amounts.forEach(function (element) {
        const unit = element.dataset.unit;
        const amount = calculator.scaleAmount(Number(element.dataset.amount), people / basePeople, unit);
        element.textContent = `${numberFormat.format(amount)} ${unit}`;
      });
      status.textContent = people
        ? `Kiekiai ${people} ${calculator.plural(people, "žmogui", "žmonėms", "žmonių")}.`
        : "Nulis valgytojų. Rąstelis lieka teorinis.";
    });
  }

  function setupKcal() {
    const input = document.getElementById("kcal-grams");
    const output = document.getElementById("kcal-result");
    if (!input || !output) return;
    input.addEventListener("input", function () {
      const amount = Math.min(5000, Math.max(0, Number(input.value) || 0));
      output.textContent = `apie ${numberFormat.format(Math.round(amount * Number(input.dataset.kcal) / 500) * 5)} kcal`;
    });
  }

  setupCalculator();
  setupLazyMethod();
  setupBatch();
  setupKcal();
})();
