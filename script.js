const designWidth = 393;
const designHeight = 852;

const phoneStage = document.getElementById("phoneStage");
const pages = document.querySelectorAll(".page");
const currentPageText = document.getElementById("currentPageText");
const customCursor = document.getElementById("customCursor");

// 鼠标跟随效果
document.addEventListener('mousemove', (e) => {
  if (customCursor) {
    customCursor.style.left = (e.clientX - 20) + 'px';
    customCursor.style.top = (e.clientY - 20) + 'px';
  }
});

// 触摸跟随效果（手机端）- 使用capture阶段确保优先执行
document.addEventListener('touchmove', (e) => {
  if (customCursor && e.touches.length > 0) {
    const touch = e.touches[0];
    customCursor.style.left = (touch.clientX - 20) + 'px';
    customCursor.style.top = (touch.clientY - 20) + 'px';
  }
}, { passive: true, capture: true });

// 触摸开始时更新位置 - 使用capture阶段确保优先执行
document.addEventListener('touchstart', (e) => {
  if (customCursor && e.touches.length > 0) {
    const touch = e.touches[0];
    customCursor.style.left = (touch.clientX - 20) + 'px';
    customCursor.style.top = (touch.clientY - 20) + 'px';
  }
}, { passive: true, capture: true });

// 根据页面切换鼠标样式
function updateCursorStyle() {
  if (!customCursor) return;
  
  // 第1-6页使用放大镜，第7-12页使用气垫梳
  if (currentPage < 6) {
    customCursor.className = 'custom-cursor magnifier';
  } else {
    customCursor.className = 'custom-cursor comb';
  }
}

let currentPage = 0;
let startY = 0;
let isMoving = false;
let suppressSwipeUntil = 0;

function fitStage() {
  if (!phoneStage) return;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.min(vw / designWidth, vh / designHeight);
  phoneStage.style.transform = `scale(${scale})`;
}

window.addEventListener("resize", fitStage);
window.addEventListener("load", fitStage);

function updateIndicator() {
  if (!currentPageText) return;
  currentPageText.textContent = String(currentPage + 1).padStart(2, "0");
}

function showPage(index) {
  if (index < 0 || index >= pages.length || isMoving) return;

  pages.forEach((page, i) => {
    page.classList.toggle("active", i === index);
  });

  currentPage = index;
  updateIndicator();
  updateCursorStyle();

  if (typeof resetAdTrapGame === "function" && pages[index]?.id === "page8") {
    resetAdTrapGame();
  }

  if (typeof resetRouteChoice === "function" && pages[index]?.id === "page9") {
    resetRouteChoice();
  }

  if (typeof resetSignalJudge === "function" && pages[index]?.id === "page10") {
    resetSignalJudge();
  }

  if (pages[index]?.id === "page12") {
    updatePage12Summary();
  }
}

function nextPage() {
  if (currentPage < pages.length - 1) showPage(currentPage + 1);
}

function prevPage() {
  if (currentPage > 0) showPage(currentPage - 1);
}

document.querySelectorAll(".next-btn").forEach((btn) => {
  btn.addEventListener("click", nextPage);
});

document.querySelectorAll(".prev-btn").forEach((btn) => {
  btn.addEventListener("click", prevPage);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" || e.key === "ArrowRight") nextPage();
  if (e.key === "ArrowUp" || e.key === "ArrowLeft") prevPage();
});

document.addEventListener(
  "touchstart",
  (e) => {
    startY = e.touches[0].clientY;
  },
  { passive: true }
);

document.addEventListener(
  "touchend",
  (e) => {
    if (Date.now() < suppressSwipeUntil) return;

    const endY = e.changedTouches[0].clientY;
    const diff = startY - endY;

    if (Math.abs(diff) < 50) return;
    if (diff > 0) nextPage();
    if (diff < 0) prevPage();
  },
  { passive: true }
);

/* 第2页：梳子上滑展开说明 */
const combCards = document.querySelectorAll("#page2 .comb-card");

function setCombCardState(targetCard, shouldOpen) {
  combCards.forEach((card) => {
    const handle = card.querySelector(".comb-handle");
    const isOpen = shouldOpen && card === targetCard;
    card.classList.toggle("active", isOpen);
    handle?.setAttribute("aria-expanded", isOpen ? "true" : "false");
    if (handle) handle.style.transform = "";
  });
}

combCards.forEach((card) => {
  const handle = card.querySelector(".comb-handle");
  if (!handle) return;

  let dragStartY = 0;
  let dragging = false;

  const startDrag = (clientY) => {
    dragStartY = clientY;
    dragging = true;
    suppressSwipeUntil = Date.now() + 400;
  };

  const moveDrag = (clientY) => {
    if (!dragging) return;
    const deltaY = clientY - dragStartY;

    if (deltaY < 0) {
      handle.style.transform = `translateY(${Math.max(deltaY, -34)}px)`;
    } else if (card.classList.contains("active")) {
      handle.style.transform = `translateY(${Math.min(deltaY * 0.24 - 6, 12)}px)`;
    }
  };

  const endDrag = (clientY) => {
    if (!dragging) return;
    const deltaY = clientY - dragStartY;
    dragging = false;
    handle.style.transform = "";
    suppressSwipeUntil = Date.now() + 300;

    if (deltaY <= -26) {
      setCombCardState(card, true);
    } else if (deltaY >= 36 && card.classList.contains("active")) {
      setCombCardState(card, false);
    }
  };

  handle.addEventListener("click", (e) => {
    e.preventDefault();
    setCombCardState(card, !card.classList.contains("active"));
  });

  handle.addEventListener(
    "touchstart",
    (e) => {
      e.stopPropagation();
      startDrag(e.touches[0].clientY);
    },
    { passive: true }
  );

  handle.addEventListener(
    "touchmove",
    (e) => {
      e.stopPropagation();
      e.preventDefault();
      moveDrag(e.touches[0].clientY);
    },
    { passive: false }
  );

  handle.addEventListener("touchend", (e) => {
    e.stopPropagation();
    endDrag(e.changedTouches[0].clientY);
  });

  handle.addEventListener("mousedown", (e) => {
    startDrag(e.clientY);
  });

  window.addEventListener("mousemove", (e) => {
    if (dragging) moveDrag(e.clientY);
  });

  window.addEventListener("mouseup", (e) => {
    if (dragging) endDrag(e.clientY);
  });
});

/* 第3页：生长周期切换 */
document.querySelectorAll(".cycle-desc").forEach((desc) => {
  desc.addEventListener("click", () => {
    const cycle = desc.dataset.cycle;
    const page3 = document.getElementById("page3");
    if (!page3) return;

    page3.querySelectorAll(".cycle-desc").forEach((d) => d.classList.remove("active"));
    page3.querySelectorAll(".cycle-image").forEach((img) => img.classList.remove("active"));

    desc.classList.add("active");
    page3.querySelector(`.cycle-image[data-cycle="${cycle}"]`)?.classList.add("active");
  });
});

/* 第4页：脱发类型连线小游戏 */
const typeData = {
  aga: {
    title: "雄激素性脱发",
    text: "这类脱发更常见于发际线逐渐后移、头顶部慢慢变稀，变化通常不是突然发生，而是随着时间一点点加重。它更像一个持续进展的过程，所以判断时更要看整体分布和长期变化。"
  },
  te: {
    title: "休止期脱发",
    text: "这类脱发更常表现为短时间内整体掉发增多，比如洗头、梳头时一下子看到很多头发。它常和压力、作息紊乱、节食、身体状态波动等因素有关，特点是整体性增加，而不是只集中在某一小块区域。"
  },
  aa: {
    title: "斑秃",
    text: "斑秃更常见的表现是局部片状脱发，边界通常比较清楚，看起来像突然少了一块。它和前两类最大的区别在于脱发区域更集中、更成片，因此看到这种情况时更建议尽早关注并及时就医。"
  }
};

const page4MatchGame = document.getElementById("page4MatchGame");
const page4MatchLines = document.getElementById("page4MatchLines");
const page4MatchCards = document.querySelectorAll("#page4 .match-card");
const page4MatchTargets = document.querySelectorAll("#page4 .match-target");
const page4TargetColumn = document.getElementById("page4TargetColumn");
const page4MatchDetail = document.getElementById("page4MatchDetail");
const page4MatchDetailTitle = document.getElementById("page4MatchDetailTitle");
const page4MatchDetailText = document.getElementById("page4MatchDetailText");
const page4MatchDetailClose = document.getElementById("page4MatchDetailClose");

let selectedMatchType = null;
const matchedTypes = new Set();
const matchSuccessOrder = [];

function clearMatchSelection() {
  selectedMatchType = null;
  page4MatchCards.forEach((card) => {
    card.classList.remove("active");
    card.classList.remove("shake");
  });
}

function showMatchDetail(type) {
  const data = typeData[type];
  if (!data || !page4MatchDetail) return;
  page4MatchDetailTitle.textContent = data.title;
  page4MatchDetailText.textContent = data.text;
  page4MatchDetail.hidden = false;
}

function hideMatchDetail() {
  if (page4MatchDetail) page4MatchDetail.hidden = true;
}

function getMatchAnchorPoint(element, side) {
  const gameRect = page4MatchGame.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  return {
    x: side === "right" ? rect.right - gameRect.left - 8 : rect.left - gameRect.left + 8,
    y: rect.top + rect.height / 2 - gameRect.top
  };
}

function drawMatchLines() {
  if (!page4MatchGame || !page4MatchLines) return;

  const gameRect = page4MatchGame.getBoundingClientRect();
  page4MatchLines.setAttribute("viewBox", `0 0 ${gameRect.width} ${gameRect.height}`);
  page4MatchLines.innerHTML = "";

  matchedTypes.forEach((type) => {
    const card = document.querySelector(`#page4 .match-card[data-type="${type}"]`);
    const target = document.querySelector(`#page4 .match-target[data-type="${type}"]`);
    if (!card || !target) return;

    const start = getMatchAnchorPoint(card, "right");
    const end = getMatchAnchorPoint(target, "left");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const curveOffset = Math.max(28, Math.abs(end.x - start.x) * 0.35);

    path.setAttribute(
      "d",
      `M ${start.x} ${start.y} C ${start.x + curveOffset} ${start.y}, ${end.x - curveOffset} ${end.y}, ${end.x} ${end.y}`
    );
    path.setAttribute("class", "match-line");
    page4MatchLines.appendChild(path);
  });
}

function reorderMatchedTargets() {
  if (!page4TargetColumn || matchSuccessOrder.length !== page4MatchTargets.length) return;

  matchSuccessOrder.forEach((type, index) => {
    const target = page4TargetColumn.querySelector(`.match-target[data-type="${type}"]`);
    if (target) target.style.order = String(index + 1);
  });

  requestAnimationFrame(() => requestAnimationFrame(drawMatchLines));
}

function handleWrongMatch(card) {
  card.classList.remove("shake");
  void card.offsetWidth;
  card.classList.add("shake");
}

page4MatchCards.forEach((card) => {
  card.addEventListener("click", () => {
    const type = card.dataset.type;
    if (!type || matchedTypes.has(type)) return;

    hideMatchDetail();
    page4MatchCards.forEach((item) => item.classList.remove("active", "shake"));
    selectedMatchType = type;
    card.classList.add("active");
  });
});

page4MatchTargets.forEach((target) => {
  target.addEventListener("click", () => {
    const targetType = target.dataset.type;
    if (!selectedMatchType || !targetType || matchedTypes.has(targetType)) return;

    if (selectedMatchType === targetType) {
      matchedTypes.add(targetType);
      matchSuccessOrder.push(targetType);

      const matchedCard = document.querySelector(`#page4 .match-card[data-type="${targetType}"]`);
      matchedCard?.classList.add("matched");
      matchedCard?.classList.remove("shake");
      target.classList.add("matched");

      clearMatchSelection();
      drawMatchLines();
      showMatchDetail(targetType);

      if (matchedTypes.size === page4MatchTargets.length) {
        reorderMatchedTargets();
      }
    } else {
      const activeCard = document.querySelector("#page4 .match-card.active");
      if (activeCard) handleWrongMatch(activeCard);
      selectedMatchType = null;
      page4MatchCards.forEach((card) => card.classList.remove("active"));
    }
  });
});

page4MatchDetailClose?.addEventListener("click", (e) => {
  e.stopPropagation();
  hideMatchDetail();
});

page4MatchDetail?.addEventListener("click", (e) => {
  if (e.target === page4MatchDetail) hideMatchDetail();
});

/* 第5页：压力流程排序小游戏 */
const stressSortList = document.getElementById("stressSortList");
const stressSortModal = document.getElementById("stressSortModal");
const stressSortClose = document.getElementById("stressSortClose");

let selectedStressItem = null;
let stressGameSolved = false;

function shuffleStressSortItems() {
  if (!stressSortList) return;

  const items = Array.from(stressSortList.querySelectorAll(".stress-sort-item"));
  if (!items.length) return;

  let shuffled = items.slice();

  do {
    shuffled = items.slice();
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
  } while (shuffled.every((item, index) => Number(item.dataset.order) === index + 1));

  shuffled.forEach((item) => {
    item.classList.remove("active", "done");
    stressSortList.appendChild(item);
  });
}

function swapStressItems(first, second) {
  const firstNext = first.nextSibling === second ? first : first.nextSibling;
  stressSortList.insertBefore(first, second);
  stressSortList.insertBefore(second, firstNext);
}

function isStressSortCorrect() {
  if (!stressSortList) return false;
  const items = Array.from(stressSortList.querySelectorAll(".stress-sort-item"));
  return items.every((item, index) => Number(item.dataset.order) === index + 1);
}

function unlockStressExplanation() {
  stressGameSolved = true;
  stressSortList?.querySelectorAll(".stress-sort-item").forEach((item) => {
    item.classList.remove("active");
    item.classList.add("done");
  });

  if (stressSortModal) stressSortModal.hidden = false;
}

function resetStressSelection() {
  selectedStressItem = null;
  stressSortList?.querySelectorAll(".stress-sort-item").forEach((item) => {
    item.classList.remove("active");
  });
}

stressSortList?.querySelectorAll(".stress-sort-item").forEach((item) => {
  item.addEventListener("click", () => {
    if (stressGameSolved) return;

    if (!selectedStressItem) {
      selectedStressItem = item;
      item.classList.add("active");
      return;
    }

    if (selectedStressItem === item) {
      resetStressSelection();
      return;
    }

    swapStressItems(selectedStressItem, item);
    resetStressSelection();

    if (isStressSortCorrect()) unlockStressExplanation();
  });
});

stressSortClose?.addEventListener("click", () => {
  if (stressSortModal) stressSortModal.hidden = true;
});

stressSortModal?.addEventListener("click", (e) => {
  if (e.target === stressSortModal) stressSortModal.hidden = true;
});

if (stressSortModal) stressSortModal.hidden = true;
shuffleStressSortItems();

/* 第6页：可控/不可控拖拽分类 */
const factorCards = document.querySelectorAll("#page6 .factor-drag-card");
const factorZones = document.querySelectorAll("#page6 .factor-drop-zone");
const factorCardBank = document.getElementById("factorCardBank");
const factorSummaryModal = document.getElementById("factorSummaryModal");
const factorSummaryClose = document.getElementById("factorSummaryClose");
const page6HintBtn = document.getElementById("page6HintBtn");
const page6HintPanel = document.getElementById("page6HintPanel");

let factorDragData = null;

function shuffleFactorCards() {
  if (!factorCardBank) return;

  const cards = Array.from(factorCardBank.querySelectorAll(".factor-drag-card"));
  if (!cards.length) return;

  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  cards.forEach((card) => {
    factorCardBank.appendChild(card);
    card.classList.remove("shake", "locked", "dragging-source");
  });
}

function showFactorSummary() {
  if (factorSummaryModal) factorSummaryModal.hidden = false;
}

function hideFactorSummary() {
  if (factorSummaryModal) factorSummaryModal.hidden = true;
}

function clearFactorZoneHover() {
  factorZones.forEach((zone) => zone.classList.remove("is-over"));
}

function getFactorZoneFromPoint(x, y) {
  for (const zone of factorZones) {
    const dropArea = zone.querySelector(".factor-zone-list");
    if (!dropArea) continue;
    const rect = dropArea.getBoundingClientRect();
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
      return zone;
    }
  }
  return null;
}

function allFactorsPlacedCorrectly() {
  const lockedCards = document.querySelectorAll("#page6 .factor-drag-card.locked");
  return lockedCards.length === factorCards.length;
}

function startFactorDrag(card, clientX, clientY) {
  if (card.classList.contains("locked")) return;

  const rect = card.getBoundingClientRect();
  const clone = card.cloneNode(true);
  clone.classList.add("factor-drag-clone");
  clone.style.width = `${rect.width}px`;
  clone.style.height = `${rect.height}px`;
  document.body.appendChild(clone);

  factorDragData = {
    card,
    clone,
    offsetX: clientX - rect.left,
    offsetY: clientY - rect.top,
    startX: clientX,
    startY: clientY,
    moved: false
  };

  card.classList.add("dragging-source");
  card.classList.remove("shake");
  suppressSwipeUntil = Date.now() + 500;

  moveFactorClone(clientX, clientY);
}

function moveFactorClone(clientX, clientY) {
  if (!factorDragData) return;

  const dx = clientX - factorDragData.startX;
  const dy = clientY - factorDragData.startY;

  if (Math.hypot(dx, dy) > 6) factorDragData.moved = true;

  factorDragData.clone.style.left = `${clientX - factorDragData.offsetX}px`;
  factorDragData.clone.style.top = `${clientY - factorDragData.offsetY}px`;

  clearFactorZoneHover();
  const zone = getFactorZoneFromPoint(clientX, clientY);
  if (zone) zone.classList.add("is-over");
}

function finishFactorDrag(clientX, clientY) {
  if (!factorDragData) return;

  const { card, clone, moved } = factorDragData;
  const zone = getFactorZoneFromPoint(clientX, clientY);

  clearFactorZoneHover();
  card.classList.remove("dragging-source");

  if (zone && zone.dataset.zone === card.dataset.target) {
    zone.querySelector(".factor-zone-list")?.appendChild(card);
    card.classList.add("locked");
    card.classList.remove("shake");
    if (allFactorsPlacedCorrectly()) showFactorSummary();
  } else if (moved) {
    card.classList.remove("shake");
    void card.offsetWidth;
    card.classList.add("shake");
  }

  clone.remove();
  factorDragData = null;
  suppressSwipeUntil = Date.now() + 300;
}

factorCards.forEach((card) => {
  card.addEventListener("pointerdown", (e) => {
    if (card.classList.contains("locked")) return;
    e.preventDefault();
    startFactorDrag(card, e.clientX, e.clientY);
  });
});

window.addEventListener(
  "pointermove",
  (e) => {
    if (!factorDragData) return;
    e.preventDefault();
    moveFactorClone(e.clientX, e.clientY);
  },
  { passive: false }
);

window.addEventListener("pointerup", (e) => {
  if (!factorDragData) return;
  finishFactorDrag(e.clientX, e.clientY);
});

window.addEventListener("pointercancel", () => {
  if (!factorDragData) return;

  const { card, clone } = factorDragData;
  clearFactorZoneHover();
  card.classList.remove("dragging-source");
  clone.remove();
  factorDragData = null;
  suppressSwipeUntil = Date.now() + 300;
});

factorSummaryClose?.addEventListener("click", (e) => {
  e.stopPropagation();
  hideFactorSummary();
});

factorSummaryModal?.addEventListener("click", (e) => {
  if (e.target === factorSummaryModal) hideFactorSummary();
});

page6HintBtn?.addEventListener("click", () => {
  if (page6HintPanel) page6HintPanel.hidden = !page6HintPanel.hidden;
});

page6HintPanel?.addEventListener("click", () => {
  page6HintPanel.hidden = true;
});

if (factorSummaryModal) factorSummaryModal.hidden = true;
shuffleFactorCards();

/* 第7页：一题一翻卡误区判断 */
const mythQuestions = [
  {
    statement: "频繁洗头会导致脱发",
    correctAnswer: "false",
    correctText: "识破误区 +1",
    explanation: "洗头并不会导致脱发。脱发主要与遗传、荷尔蒙等因素有关。保持头皮清洁，有助于减少头皮屑和头皮炎症，对头发健康是有益的。"
  },
  {
    statement: "戴帽子会直接导致脱发",
    correctAnswer: "false",
    correctText: "识破误区 +1",
    explanation: "头发的生长依赖于毛囊的健康状态，而毛囊深埋在头皮的真皮层中。普通帽子对头皮的轻微压迫或摩擦，并不会损伤毛囊结构。"
  },
  {
    statement: "梳头越多掉得越多",
    correctAnswer: "false",
    correctText: "识破误区 +1",
    explanation: " 正常情况下，人每天会自然脱落50-100根头发，洗头、梳头时因为有外力作用，掉发会更集中，看起来就显得多，但这属于正常的新陈代谢。"
  }
];

const mythDots = document.querySelectorAll("#mythProgress .myth-dot");
const mythQuestionText = document.getElementById("mythQuestionText");
const mythQuestionMark = document.getElementById("mythQuestionMark");
const mythAnswerButtons = document.querySelectorAll("#page7 .myth-answer-btn");
const mythAnswerRow = document.getElementById("mythAnswerRow");
const mythResultWrap = document.getElementById("mythResultWrap");
const mythResultTag = document.getElementById("mythResultTag");
const mythResultText = document.getElementById("mythResultText");
const mythNextBtn = document.getElementById("mythNextBtn");

let mythQuestionIndex = 0;
let mythAnswered = false;
let mythCorrectCount = 0;

function updateMythDots() {
  mythDots.forEach((dot, index) => {
    dot.classList.toggle("active", index === mythQuestionIndex);
    dot.classList.toggle("done", index < mythQuestionIndex);
  });
}

function resetMythNextButton() {
  if (!mythNextBtn) return;
  mythNextBtn.textContent =
    mythQuestionIndex === mythQuestions.length - 1 ? "完成并进入下一页" : "继续下一题";
}

function renderMythQuestion() {
  const current = mythQuestions[mythQuestionIndex];
  if (!current || !mythQuestionText) return;

  mythAnswered = false;
  mythQuestionText.textContent = current.statement;

  if (mythResultTag) {
    mythResultTag.textContent = "";
    mythResultTag.classList.remove("wrong");
  }

  if (mythResultText) mythResultText.textContent = "";
  if (mythQuestionMark) mythQuestionMark.classList.remove("bounce");
  if (mythAnswerRow) mythAnswerRow.hidden = false;
  if (mythResultWrap) mythResultWrap.hidden = true;

  resetMythNextButton();
  updateMythDots();
}

function showMythResult(selectedAnswer) {
  const current = mythQuestions[mythQuestionIndex];
  if (!current || mythAnswered) return;

  mythAnswered = true;
  const isCorrect = selectedAnswer === current.correctAnswer;

  if (isCorrect) {
    mythCorrectCount++;
  }

  if (mythResultTag) {
    mythResultTag.textContent = isCorrect ? current.correctText : "再想一想";
    mythResultTag.classList.toggle("wrong", !isCorrect);
  }

  if (mythResultText) {
    mythResultText.textContent = current.explanation;
  }

  if (!isCorrect && mythQuestionMark) {
    mythQuestionMark.classList.remove("bounce");
    void mythQuestionMark.offsetWidth;
    mythQuestionMark.classList.add("bounce");
  }

  if (mythAnswerRow) mythAnswerRow.hidden = true;
  if (mythResultWrap) mythResultWrap.hidden = false;
}

mythAnswerButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    showMythResult(btn.dataset.answer || "");
  });
});

mythNextBtn?.addEventListener("click", () => {
  if (!mythAnswered) return;

  if (mythQuestionIndex < mythQuestions.length - 1) {
    mythQuestionIndex += 1;
    renderMythQuestion();
  } else {
    nextPage();
  }
});

renderMythQuestion();

/* 第8页：合规广告词识别 */
const adTrapGrid = document.getElementById("adCopyGrid");
const adTrapWords = Array.from(document.querySelectorAll("#page8 .ad-word"));
const adTrapStatus = document.getElementById("adTrapStatus");
const adTrapModal = document.getElementById("adTrapModal");
const adTrapModalClose = document.getElementById("adTrapModalClose");
const adTrapHintToggle = document.getElementById("adTrapHintToggle");
const adTrapHintInline = document.getElementById("adTrapHintInline");

const compliantWordTotal = adTrapWords.filter((word) => word.dataset.normal).length;
let foundCompliantWords = new Set();
let adTrapSolved = false;

function shuffleAdTrapWords() {
  if (!adTrapGrid) return;

  const words = Array.from(adTrapGrid.querySelectorAll(".ad-word"));
  words.forEach((word) => word.classList.remove("featured"));

  for (let i = words.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }

  words.forEach((word) => {
    adTrapGrid.appendChild(word);
  });
}

function updateAdTrapStatus() {
  if (!adTrapStatus) return;
  adTrapStatus.textContent = `已找出 ${foundCompliantWords.size} / ${compliantWordTotal} 个合规广告词`;
}

function openAdTrapModal() {
  if (!adTrapModal) return;
  adTrapModal.hidden = false;
}

function closeAdTrapModal() {
  if (!adTrapModal) return;
  adTrapModal.hidden = true;
}

function resetAdTrapGame() {
  foundCompliantWords = new Set();
  adTrapSolved = false;

  shuffleAdTrapWords();

  adTrapWords.forEach((word) => {
    word.classList.remove("found", "wrong");
    word.disabled = false;
  });

  if (adTrapHintInline) adTrapHintInline.hidden = true;
  closeAdTrapModal();
  updateAdTrapStatus();
}

adTrapWords.forEach((word) => {
  word.addEventListener("click", () => {
    if (word.dataset.normal) {
      const key = word.textContent.trim();
      if (foundCompliantWords.has(key)) return;

      foundCompliantWords.add(key);
      word.classList.add("found");
      updateAdTrapStatus();

      if (foundCompliantWords.size === compliantWordTotal && !adTrapSolved) {
        adTrapSolved = true;
        if (adTrapStatus) {
          adTrapStatus.textContent = `你已找全 ${compliantWordTotal} 个合规广告词`;
        }
        openAdTrapModal();
      }
      return;
    }

    word.classList.remove("wrong");
    void word.offsetWidth;
    word.classList.add("wrong");
  });
});

adTrapHintToggle?.addEventListener("click", () => {
  if (!adTrapHintInline) return;
  adTrapHintInline.hidden = !adTrapHintInline.hidden;
});

adTrapModalClose?.addEventListener("click", closeAdTrapModal);

adTrapModal?.addEventListener("click", (e) => {
  if (e.target === adTrapModal) closeAdTrapModal();
});

/* 第9页：管理路径分层展开 */
const manageStepCards = Array.from(document.querySelectorAll("#page9 .manage-step-card"));
const manageDetailNum = document.getElementById("manageDetailNum");
const manageDetailTitle = document.getElementById("manageDetailTitle");
const manageDetailText = document.getElementById("manageDetailText");
const manageProgressFill = document.getElementById("manageProgressFill");

const manageStepData = [
  {
    key: "observe",
    num: "01",
    title: "先观察变化",
    text: "看的是持续时间、掉发量变化、整体密度变化，不要只凭一两次洗头就下结论。"
  },
  {
    key: "care",
    num: "02",
    title: "维持基础护理",
    text: "规律作息、正常洗护、减少反复更换产品，这些是基础管理，不是速效解决。"
  },
  {
    key: "avoid",
    num: "03",
    title: "不要盲目尝试",
    text: "不要把全部希望放在单一洗发水、偏方或营销承诺上。"
  },
  {
    key: "assess",
    num: "04",
    title: "异常时及时评估",
    text: "如果持续加重、局部片状脱发或伴随头皮异常，就进入专业评估阶段。"
  }
];

function renderManageStep(stepKey) {
  const stepIndex = Math.max(
    0,
    manageStepData.findIndex((item) => item.key === stepKey)
  );
  const currentStep = manageStepData[stepIndex];
  if (!currentStep) return;

  manageStepCards.forEach((card) => {
    card.classList.toggle("active", card.dataset.step === currentStep.key);
  });

  if (manageDetailNum) manageDetailNum.textContent = currentStep.num;
  if (manageDetailTitle) manageDetailTitle.textContent = currentStep.title;
  if (manageDetailText) manageDetailText.textContent = currentStep.text;
  if (manageProgressFill) {
    manageProgressFill.style.width = `${((stepIndex + 1) / manageStepData.length) * 100}%`;
  }
}

function resetRouteChoice() {
  renderManageStep("observe");
}

manageStepCards.forEach((card) => {
  card.addEventListener("click", () => {
    renderManageStep(card.dataset.step || "observe");
  });
});

/* 第10页：异常信号判断 */
const signalCheckItems = Array.from(document.querySelectorAll("#page10 .signal-check-item"));
const signalConfirmBtn = document.getElementById("signalConfirmBtn");
const signalResultModal = document.getElementById("signalResultModal");
const signalResultClose = document.getElementById("signalResultClose");
const signalResultCard = document.getElementById("signalResultCard");
const signalResultCount = document.getElementById("signalResultCount");
const signalResultMain = document.getElementById("signalResultMain");
const signalResultText = document.getElementById("signalResultText");
const signalResultBadge = document.getElementById("signalResultBadge");

let signalSelectedKeys = new Set();

function updateSignalSelectionState() {
  const hasNoHair = signalSelectedKeys.has("none");

  signalCheckItems.forEach((item) => {
    const key = item.dataset.signal || "";
    const isSelected = signalSelectedKeys.has(key);
    const shouldDisable = hasNoHair && key !== "none";
    item.classList.toggle("is-selected", isSelected);
    item.classList.toggle("is-disabled", shouldDisable);
  });
}

function fillSignalResultContent() {
  const hasNoHair = signalSelectedKeys.has("none");
  const abnormalCount = hasNoHair ? 0 : signalSelectedKeys.size;

  if (hasNoHair) {
    if (signalResultCount) signalResultCount.textContent = "当前选择：没有脱发情况";
    if (signalResultMain) signalResultMain.textContent = "先观察并记录";
    if (signalResultText) {
      signalResultText.textContent =
        "当前没有明显脱发情况，先保持正常作息和基础护理，不需要因为零散信息过度担心。";
    }
  } else if (abnormalCount <= 1) {
    if (signalResultCount) signalResultCount.textContent = `当前异常项 ${abnormalCount} 项`;
    if (signalResultMain) signalResultMain.textContent = "先观察并记录";
    if (signalResultText) {
      signalResultText.textContent =
        "当前异常信号较少，先继续观察掉发变化、持续时间和头皮状态，再判断是否需要进一步处理。";
    }
  } else {
    if (signalResultCount) signalResultCount.textContent = `当前异常项 ${abnormalCount} 项`;
    if (signalResultMain) signalResultMain.textContent = "建议尽快就医评估";
    if (signalResultText) {
      signalResultText.textContent =
        "已经出现多个异常信号，不建议继续只靠自行猜测或反复换产品，更适合尽快进行专业评估。";
    }
  }

}

function openSignalResultModal() {
  fillSignalResultContent();

  if (signalResultModal) {
    signalResultModal.hidden = false;
  }

  if (signalResultCard) {
    signalResultCard.classList.remove("is-pop");
    void signalResultCard.offsetWidth;
    signalResultCard.classList.add("is-pop");
  }
}

function closeSignalResultModal() {
  if (signalResultModal) signalResultModal.hidden = true;
  if (signalResultCard) signalResultCard.classList.remove("is-pop");
}

function resetSignalJudge() {
  signalSelectedKeys = new Set();

  signalCheckItems.forEach((item) => {
    item.classList.remove("is-selected", "is-disabled");
  });

  if (signalResultModal) signalResultModal.hidden = true;
  if (signalResultCard) signalResultCard.classList.remove("is-pop");
  if (signalResultCount) signalResultCount.textContent = "当前异常项 0 项";
  if (signalResultMain) signalResultMain.textContent = "先观察并记录";
  if (signalResultText) {
    signalResultText.textContent =
      "当前异常信号较少，先继续观察掉发变化、持续时间和头皮状态，再判断是否需要进一步处理。";
  }
  if (signalResultBadge) signalResultBadge.textContent = "你完成了异常信号判断";
}

signalCheckItems.forEach((item) => {
  item.addEventListener("click", () => {
    const key = item.dataset.signal || "";

    if (key === "none") {
      if (signalSelectedKeys.has("none")) {
        signalSelectedKeys.delete("none");
      } else {
        signalSelectedKeys = new Set(["none"]);
      }
    } else {
      if (signalSelectedKeys.has("none")) {
        return;
      }

      if (signalSelectedKeys.has(key)) {
        signalSelectedKeys.delete(key);
      } else {
        signalSelectedKeys.add(key);
      }
    }

    updateSignalSelectionState();
  });
});

signalConfirmBtn?.addEventListener("click", () => {
  openSignalResultModal();
});

signalResultClose?.addEventListener("click", closeSignalResultModal);

signalResultModal?.addEventListener("click", (e) => {
  if (e.target === signalResultModal) closeSignalResultModal();
});

signalResultCard?.addEventListener("animationend", () => {
  signalResultCard.classList.remove("is-pop");
});

window.addEventListener("resize", () => {
  if (matchedTypes.size > 0) drawMatchLines();
});

/* 第11页：行动完成度计算 */
function updateCompletionStatus() {
  const checkboxes = document.querySelectorAll('#page11 .task-checkbox');
  const completedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
  const totalCount = checkboxes.length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  
  const completionPercentage = document.getElementById('completionPercentage');
  const encouragement = document.getElementById('encouragement');
  
  if (completionPercentage) {
    completionPercentage.textContent = `${percentage}%`;
  }
  
  if (encouragement) {
    if (completedCount >= 5) {
      encouragement.hidden = false;
    } else {
      encouragement.hidden = true;
    }
  }
}

// 监听第11页的复选框变化
document.querySelectorAll('#page11 .task-checkbox').forEach(checkbox => {
  checkbox.addEventListener('change', updateCompletionStatus);
});

// 当页面切换到第11页时，重新计算完成度
function checkPage11() {
  if (currentPage === 10) { // 第11页的索引是10
    updateCompletionStatus();
  }
}

// 监听页面切换
const pageChangeButtons = document.querySelectorAll('.next-btn, .prev-btn');
pageChangeButtons.forEach(btn => {
  btn.addEventListener('click', checkPage11);
});

// 监听键盘导航
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
    setTimeout(checkPage11, 100);
  }
});

/* 第12页：总结页更新 */
function updatePage12Summary() {
  const mythCountElement = document.getElementById('mythCount');
  const feedbackTextElement = document.getElementById('feedbackText');
  
  if (!mythCountElement || !feedbackTextElement) return;
  
  // 更新误区识别数量
  mythCountElement.textContent = mythCorrectCount.toString();
  
  // 根据误区识别数量显示不同的反馈文字
  if (mythCorrectCount < 2) {
    feedbackTextElement.textContent = "与其被脱发焦虑困住，不如多了解一点科学知识。少信偏方，少踩误区，看懂了脱发的真相，心里就不会慌，也能少走很多弯路。";
  } else {
    feedbackTextElement.textContent = "你对脱发知识储备十分扎实，既能理性看待问题，又能有效缓解自身焦虑，不被流言与误区所困扰。";
  }
}

/* 重置所有游戏和选择 */
function resetAllGames() {
  // 重置第3页：生长周期切换
  document.querySelectorAll("#page3 .cycle-desc").forEach((d) => d.classList.remove("active"));
  document.querySelectorAll("#page3 .cycle-image").forEach((img) => img.classList.remove("active"));
  document.querySelector("#page3 .cycle-desc[data-cycle='growth']")?.classList.add("active");
  document.querySelector("#page3 .cycle-image[data-cycle='growth']")?.classList.add("active");
  
  // 重置第4页：脱发类型连线小游戏
  matchedTypes.clear();
  matchSuccessOrder.length = 0;
  clearMatchSelection();
  document.querySelectorAll("#page4 .match-card").forEach((card) => {
    card.classList.remove("matched", "active", "shake");
  });
  document.querySelectorAll("#page4 .match-target").forEach((target) => {
    target.classList.remove("matched");
    target.style.order = "";
  });
  if (page4MatchLines) page4MatchLines.innerHTML = "";
  hideMatchDetail();
  
  // 重置第5页：压力流程排序小游戏
  stressGameSolved = false;
  resetStressSelection();
  shuffleStressSortItems();
  if (stressSortModal) stressSortModal.hidden = true;
  
  // 重置第6页：可控/不可控拖拽分类
  shuffleFactorCards();
  if (factorSummaryModal) factorSummaryModal.hidden = true;
  if (page6HintPanel) page6HintPanel.hidden = true;
  
  // 重置第7页：一题一翻卡误区判断
  mythQuestionIndex = 0;
  mythCorrectCount = 0;
  mythAnswered = false;
  renderMythQuestion();
  
  // 重置第8页：合规广告词识别
  if (typeof resetAdTrapGame === "function") resetAdTrapGame();
  
  // 重置第9页：路径选择
  if (typeof resetRouteChoice === "function") resetRouteChoice();
  
  // 重置第10页：信号判断
  if (typeof resetSignalJudge === "function") resetSignalJudge();
  
  // 重置第11页：行动完成度
  document.querySelectorAll('#page11 .task-checkbox').forEach(checkbox => {
    checkbox.checked = false;
  });
  updateCompletionStatus();
}

document.getElementById("restartBtn")?.addEventListener("click", () => {
  resetAllGames();
  showPage(0);
});

updateIndicator();
showPage(0);
updateCursorStyle();

// 初始化自定义鼠标位置
if (customCursor) {
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;
  customCursor.style.left = (centerX - 20) + 'px';
  customCursor.style.top = (centerY - 20) + 'px';
}