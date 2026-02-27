const trendTrack = document.getElementById("trendTrack");
const trendPrev = document.getElementById("trendPrev");
const trendNext = document.getElementById("trendNext");

const getScrollAmount = () => {
  if (!trendTrack) return 0;
  const card = trendTrack.querySelector(".trend-card");
  if (!card) return 320;
  const gap = 22;
  return card.getBoundingClientRect().width + gap;
};

const scrollTrends = (direction) => {
  if (!trendTrack) return;
  trendTrack.scrollBy({ left: direction * getScrollAmount(), behavior: "smooth" });
};

if (trendPrev) {
  trendPrev.addEventListener("click", () => scrollTrends(-1));
}

if (trendNext) {
  trendNext.addEventListener("click", () => scrollTrends(1));
}

let autoAdvanceTimer = null;

const startAutoAdvance = () => {
  if (!trendTrack) return;
  stopAutoAdvance();
  autoAdvanceTimer = window.setInterval(() => {
    const maxScroll = trendTrack.scrollWidth - trendTrack.clientWidth - 4;
    if (trendTrack.scrollLeft >= maxScroll) {
      trendTrack.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      scrollTrends(1);
    }
  }, 6000);
};

const stopAutoAdvance = () => {
  if (!autoAdvanceTimer) return;
  window.clearInterval(autoAdvanceTimer);
  autoAdvanceTimer = null;
};

if (trendTrack) {
  trendTrack.addEventListener("mouseenter", stopAutoAdvance);
  trendTrack.addEventListener("mouseleave", startAutoAdvance);
  trendTrack.addEventListener("focusin", stopAutoAdvance);
  trendTrack.addEventListener("focusout", startAutoAdvance);
  startAutoAdvance();
}

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);

document.querySelectorAll(".animate-on-view").forEach((el) => observer.observe(el));

const dayTabs = document.querySelectorAll(".day-tab");
const dayPanels = document.querySelectorAll(".market-day");
const submitDayBtn = document.getElementById("submitDay");
const submitNote = document.getElementById("submitNote");
const openAppBtn = document.getElementById("openApp");
const appLeft = document.getElementById("appLeft");
const playModeBtn = document.getElementById("playModeBtn");
const overviewToggle = document.getElementById("overviewToggle");
const playTitle = document.getElementById("playTitle");
const playSetup = document.getElementById("playSetup");
const playStage = document.getElementById("playStage");
const weeklyStakeInput = document.getElementById("weeklyStake");
const confirmWeekly = document.getElementById("confirmWeekly");
const playDay = document.getElementById("playDay");
const playCount = document.getElementById("playCount");
const playProgress = document.getElementById("playProgress");
const playTag = document.getElementById("playTag");
const playQuestion = document.getElementById("playQuestion");
const playClose = document.getElementById("playClose");
const playOdds = document.getElementById("playOdds");
const playYes = document.getElementById("playYes");
const playNo = document.getElementById("playNo");
const playCard = document.getElementById("playCard");
const nextMarket = document.getElementById("nextMarket");
const prevMarket = document.getElementById("prevMarket");
const nextDay = document.getElementById("nextDay");
const prevDay = document.getElementById("prevDay");
const mobileOverview = document.getElementById("mobileOverview");
const mobilePlay = document.getElementById("mobilePlay");
const headerPlay = document.getElementById("headerPlay");

const marketModal = document.getElementById("marketModal");
const closeMarketModal = document.getElementById("closeMarketModal");
const modalTitle = document.getElementById("modalTitle");
const modalMeta = document.getElementById("modalMeta");
const modalOdds = document.getElementById("modalOdds");
const modalClose = document.getElementById("modalClose");

const timelineModal = document.getElementById("timelineModal");
const closeTimelineModal = document.getElementById("closeTimelineModal");
const timelineBoard = document.getElementById("timelineBoard");
const totalBetEl = document.getElementById("totalBet");
const totalPayoutEl = document.getElementById("totalPayout");
const totalBonusEl = document.getElementById("totalBonus");
const balancePill = document.getElementById("balancePill");
const balanceValue = document.getElementById("balanceValue");
const loginBtn = document.getElementById("loginBtn");
const loginModal = document.getElementById("loginModal");
const closeLogin = document.getElementById("closeLogin");
const confirmLogin = document.getElementById("confirmLogin");
const loginUser = document.getElementById("loginUser");
const loginPass = document.getElementById("loginPass");
const topUpBtn = document.getElementById("topUpBtn");
const topUpModal = document.getElementById("topUpModal");
const closeTopUp = document.getElementById("closeTopUp");
const confirmTopUp = document.getElementById("confirmTopUp");
const topUpAmount = document.getElementById("topUpAmount");
const reviewModal = document.getElementById("reviewModal");
const closeReview = document.getElementById("closeReview");
const reviewAmount = document.getElementById("reviewAmount");
const reviewReturn = document.getElementById("reviewReturn");
const reviewBoard = document.getElementById("reviewBoard");
const editAmount = document.getElementById("editAmount");
const confirmWeeklyTrade = document.getElementById("confirmWeeklyTrade");

const betModal = document.getElementById("betModal");
const closeBetModal = document.getElementById("closeBetModal");
const betDayLabel = document.getElementById("betDayLabel");
const betAmountInput = document.getElementById("betAmount");
const betPayout = document.getElementById("betPayout");
const confirmBet = document.getElementById("confirmBet");

const dayOrder = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const selections = {};
const dayBets = {};
let activeMarketId = null;
let pendingSubmitDay = null;
let playMode = false;
let weeklyStake = 0;
let playDayIndex = 0;
let playMarketIndex = 0;
let loggedIn = false;
const baseBalance = 10000;
let walletBalance = Number(localStorage.getItem("piBalance") || baseBalance);

const logWallet = (type, amount) => {
  const log = JSON.parse(localStorage.getItem("piWalletLog") || "[]");
  log.unshift({
    type,
    amount,
    time: new Date().toISOString(),
  });
  localStorage.setItem("piWalletLog", JSON.stringify(log.slice(0, 20)));
};

const setActiveDay = (day) => {
  dayTabs.forEach((tab) => {
    const isActive = tab.dataset.day === day;
    tab.classList.toggle("is-active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });

  dayPanels.forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.dayPanel === day);
  });

  if (submitNote) {
    submitNote.classList.remove("is-warning");
    submitNote.textContent = "Select at least one market to lock in the day.";
  }
};

const getActiveDay = () => {
  const activeTab = document.querySelector(".day-tab.is-active");
  return activeTab ? activeTab.dataset.day : dayOrder[0];
};

const openModal = (modalEl) => {
  if (!modalEl) return;
  modalEl.classList.add("is-open");
  modalEl.setAttribute("aria-hidden", "false");
};

const closeModal = (modalEl) => {
  if (!modalEl) return;
  modalEl.classList.remove("is-open");
  modalEl.setAttribute("aria-hidden", "true");
};

const updateBalanceUI = () => {
  const formatted = `$${walletBalance.toLocaleString()}`;
  if (balanceValue) balanceValue.textContent = formatted;
  localStorage.setItem("piBalance", String(walletBalance));
  if (balancePill) balancePill.style.display = loggedIn ? "flex" : "none";
};

const openMarketDetails = (card) => {
  if (!card) return;
  activeMarketId = card.dataset.marketId;
  const title = card.querySelector("h3")?.textContent ?? "Market details";
  const tag = card.querySelector(".market-tag")?.textContent ?? "";
  modalTitle.textContent = title;
  modalMeta.textContent = tag;
  modalOdds.textContent = card.dataset.odds || "Yes 50c · No 50c";
  modalClose.textContent = card.dataset.close || "Closes";
  openModal(marketModal);
};

dayTabs.forEach((tab) => {
  tab.addEventListener("click", () => setActiveDay(tab.dataset.day));
});

document.querySelectorAll(".market-card").forEach((card) => {
  card.addEventListener("click", (event) => {
    const isButton = event.target.closest(".bet-btn");
    if (isButton) return;
    openMarketDetails(card);
  });
});

document.querySelectorAll(".market-actions").forEach((group) => {
  group.addEventListener("click", (event) => {
    const button = event.target.closest(".bet-btn");
    if (!button) return;
    event.stopPropagation();
    const buttons = group.querySelectorAll(".bet-btn");
    buttons.forEach((btn) => btn.classList.remove("is-selected"));
    button.classList.add("is-selected");
    const marketId = group.dataset.market;
    const day = marketId?.split("-")[0];
    selections[day] = selections[day] || {};
    selections[day][marketId] = button.dataset.choice;
  });
});

document.querySelectorAll("[data-modal-choice]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!activeMarketId) return;
    const group = document.querySelector(`.market-actions[data-market="${activeMarketId}"]`);
    if (!group) return;
    const choice = btn.dataset.modalChoice;
    const targetBtn = group.querySelector(`.bet-btn[data-choice="${choice}"]`);
    if (targetBtn) {
      targetBtn.click();
    }
    closeModal(marketModal);
  });
});

if (closeMarketModal) {
  closeMarketModal.addEventListener("click", () => closeModal(marketModal));
}

if (closeTimelineModal) {
  closeTimelineModal.addEventListener("click", () => closeModal(timelineModal));
}

if (marketModal) {
  marketModal.addEventListener("click", (event) => {
    if (event.target === marketModal) closeModal(marketModal);
  });
}

if (timelineModal) {
  timelineModal.addEventListener("click", (event) => {
    if (event.target === timelineModal) closeModal(timelineModal);
  });
}

const formatDayLabel = (day) => day.charAt(0).toUpperCase() + day.slice(1);

const payoutMultiplier = 1.8;

const updateSuggestedPayout = () => {
  if (!betAmountInput || !betPayout) return;
  const amount = Number(betAmountInput.value || 0);
  const payout = Math.max(0, amount) * payoutMultiplier;
  betPayout.textContent = `$${payout.toFixed(0)}`;
};

if (betAmountInput) {
  betAmountInput.addEventListener("input", updateSuggestedPayout);
}

if (closeBetModal) {
  closeBetModal.addEventListener("click", () => closeModal(betModal));
}

if (betModal) {
  betModal.addEventListener("click", (event) => {
    if (event.target === betModal) closeModal(betModal);
  });
}

if (loginBtn) {
  loginBtn.addEventListener("click", () => openModal(loginModal));
}

if (closeLogin) {
  closeLogin.addEventListener("click", () => closeModal(loginModal));
}

if (confirmLogin) {
  confirmLogin.addEventListener("click", () => {
    const user = loginUser?.value?.trim();
    const pass = loginPass?.value?.trim();
    if (!user || !pass) return;
    loggedIn = true;
    walletBalance = baseBalance;
    localStorage.setItem("piTrades", JSON.stringify([]));
    localStorage.setItem("piUser", user);
    logWallet("Deposit", baseBalance);
    updateBalanceUI();
    closeModal(loginModal);
  });
}

if (loginModal) {
  loginModal.addEventListener("click", (event) => {
    if (event.target === loginModal) closeModal(loginModal);
  });
}

if (topUpBtn) {
  topUpBtn.addEventListener("click", () => openModal(topUpModal));
}

if (closeTopUp) {
  closeTopUp.addEventListener("click", () => closeModal(topUpModal));
}

if (confirmTopUp) {
  confirmTopUp.addEventListener("click", () => {
    const amount = Number(topUpAmount?.value || 0);
    if (!amount || amount <= 0) return;
    walletBalance = Math.min(baseBalance + 100000, walletBalance + amount);
    logWallet("Top up", amount);
    updateBalanceUI();
    closeModal(topUpModal);
  });
}

if (topUpModal) {
  topUpModal.addEventListener("click", (event) => {
    if (event.target === topUpModal) closeModal(topUpModal);
  });
}

const buildTimeline = () => {
  if (!timelineBoard) return;
  timelineBoard.innerHTML = "";
  dayOrder.forEach((day) => {
    const column = document.createElement("div");
    column.className = "timeline-day";
    column.innerHTML = `<h4>${formatDayLabel(day)}</h4>`;
    const daySelections = selections[day] || {};
    Object.keys(daySelections).forEach((marketId) => {
      const card = document.querySelector(`.market-card[data-market-id="${marketId}"]`);
      if (!card) return;
      const title = card.querySelector("h3")?.textContent ?? "Market";
      const tag = card.querySelector(".market-tag")?.textContent ?? day.toUpperCase();
      const close = card.dataset.close || "Closes";
      const choice = daySelections[marketId] || "yes";
      const item = document.createElement("div");
      item.className = `timeline-item ${choice === "yes" ? "yes" : "no"}`;
      item.innerHTML = `
        <span>${tag}</span>
        <strong>${title}</strong>
        <p>${close}</p>
        <p>Pick: ${choice === "yes" ? "YES" : "NO"}</p>
      `;
      column.appendChild(item);
    });
    timelineBoard.appendChild(column);
  });

  const totalBet = playMode
    ? weeklyStake
    : Object.values(dayBets).reduce((sum, value) => sum + Number(value || 0), 0);
  const totalPayout = playMode
    ? totalBet * payoutMultiplier
    : Object.values(dayBets).reduce((sum, value) => sum + Number(value || 0) * payoutMultiplier, 0);
  const totalBonus = totalPayout * 0.25;
  if (totalBetEl) totalBetEl.textContent = `$${totalBet.toFixed(0)}`;
  if (totalPayoutEl) totalPayoutEl.textContent = `$${totalPayout.toFixed(0)}`;
  if (totalBonusEl) totalBonusEl.textContent = `$${totalBonus.toFixed(0)}`;

  // portfolio population happens on portfolio.html
};

const goToNextDay = (currentDay) => {
  const idx = dayOrder.indexOf(currentDay);
  const nextDay = dayOrder[idx + 1];
  if (nextDay) {
    setActiveDay(nextDay);
    return;
  }
  buildTimeline();
  openModal(timelineModal);
};

if (submitDayBtn) {
  submitDayBtn.addEventListener("click", () => {
    const currentDay = getActiveDay();
    const daySelections = selections[currentDay] || {};
    if (Object.keys(daySelections).length === 0) {
      if (submitNote) {
        submitNote.textContent = "Pick at least one market before submitting.";
        submitNote.classList.add("is-warning");
      }
      return;
    }
    pendingSubmitDay = currentDay;
    if (betDayLabel) {
      betDayLabel.textContent = `Set your amount for ${formatDayLabel(currentDay)}.`;
    }
    if (betAmountInput) {
      betAmountInput.value = dayBets[currentDay] ?? 50;
      updateSuggestedPayout();
    }
    openModal(betModal);
  });
}

if (confirmBet) {
  confirmBet.addEventListener("click", () => {
    if (!pendingSubmitDay) return;
    const amount = Number(betAmountInput?.value || 0);
    if (!amount || amount <= 0) {
      if (betAmountInput) betAmountInput.focus();
      return;
    }
    const trades = JSON.parse(localStorage.getItem("piTrades") || "[]");
    const daySelections = selections[pendingSubmitDay] || {};
    const selectionCount = Object.keys(daySelections).length;
    const perMarket = selectionCount ? amount / selectionCount : 0;
    Object.keys(daySelections).forEach((marketId) => {
      const card = document.querySelector(`.market-card[data-market-id="${marketId}"]`);
      if (!card) return;
      trades.push({
        id: marketId,
        day: formatDayLabel(pendingSubmitDay),
        title: card.querySelector("h3")?.textContent ?? "Market",
        choice: daySelections[marketId]?.toUpperCase(),
        amount: perMarket,
        potential: perMarket * payoutMultiplier,
      });
    });
    localStorage.setItem("piTrades", JSON.stringify(trades));
    walletBalance = Math.max(0, walletBalance - amount);
    logWallet("Trade", -amount);
    updateBalanceUI();
    dayBets[pendingSubmitDay] = amount;
    const tab = document.querySelector(`.day-tab[data-day="${pendingSubmitDay}"]`);
    if (tab) tab.classList.add("is-complete");
    closeModal(betModal);
    goToNextDay(pendingSubmitDay);
    pendingSubmitDay = null;
  });
}

if (openAppBtn) {
  openAppBtn.addEventListener("click", () => {
    const url = `${window.location.pathname}#timeline`;
    window.open(url, "_blank");
  });
}

const getMarketsForDay = (day) => {
  const panel = document.querySelector(`.market-day[data-day-panel="${day}"]`);
  if (!panel) return [];
  return Array.from(panel.querySelectorAll(".market-card"));
};

const renderPlayProgress = () => {
  if (!playProgress) return;
  playProgress.innerHTML = "";
  dayOrder.forEach((_, idx) => {
    const dot = document.createElement("span");
    if (idx === playDayIndex) dot.classList.add("is-active");
    playProgress.appendChild(dot);
  });
};

const renderPlayCard = () => {
  const day = dayOrder[playDayIndex];
  const markets = getMarketsForDay(day);
  if (markets.length === 0) return;
  const card = markets[playMarketIndex % markets.length];
  if (playDay) playDay.textContent = formatDayLabel(day);
  if (playCount) playCount.textContent = `Pick 1 of ${markets.length} markets • ${playMarketIndex + 1} of ${markets.length}`;
  if (playTag) playTag.textContent = card.querySelector(".market-tag")?.textContent ?? "";
  if (playQuestion) playQuestion.textContent = card.querySelector("h3")?.textContent ?? "";
  if (playClose) playClose.textContent = card.dataset.close || "";
  if (playOdds) playOdds.textContent = card.dataset.odds || "";
  renderPlayProgress();
};

const enterPlayMode = () => {
  playMode = true;
  if (appLeft) appLeft.classList.add("play-mode");
  if (playTitle) playTitle.textContent = "Play Mode";
  if (playModeBtn) playModeBtn.classList.add("is-active");
  if (overviewToggle) overviewToggle.classList.remove("is-active");
  if (playSetup) playSetup.style.display = "grid";
  if (playStage) playStage.setAttribute("aria-hidden", "false");
};

const exitPlayMode = () => {
  playMode = false;
  if (appLeft) appLeft.classList.remove("play-mode");
  if (playTitle) playTitle.textContent = "Overview";
  if (playModeBtn) playModeBtn.classList.remove("is-active");
  if (overviewToggle) overviewToggle.classList.add("is-active");
  if (playSetup) playSetup.style.display = "none";
  if (playStage) playStage.setAttribute("aria-hidden", "true");
};

if (playModeBtn) {
  playModeBtn.addEventListener("click", () => {
    enterPlayMode();
  });
}

if (headerPlay) {
  headerPlay.addEventListener("click", () => {
    enterPlayMode();
  });
}

if (overviewToggle) {
  overviewToggle.addEventListener("click", () => {
    exitPlayMode();
  });
}

if (mobilePlay) {
  mobilePlay.addEventListener("click", () => {
    enterPlayMode();
    mobilePlay.classList.add("is-active");
    mobileOverview?.classList.remove("is-active");
  });
}

if (mobileOverview) {
  mobileOverview.addEventListener("click", () => {
    exitPlayMode();
    mobileOverview.classList.add("is-active");
    mobilePlay?.classList.remove("is-active");
  });
}

if (confirmWeekly) {
  confirmWeekly.addEventListener("click", () => {
    const amount = Number(weeklyStakeInput?.value || 0);
    if (!amount || amount <= 0) {
      weeklyStakeInput?.focus();
      return;
    }
    weeklyStake = amount;
    playDayIndex = 0;
    playMarketIndex = 0;
    if (playSetup) playSetup.style.display = "none";
    if (playStage) playStage.style.display = "grid";
    renderPlayCard();
  });
}

const commitPlaySelection = (choice) => {
  const day = dayOrder[playDayIndex];
  const markets = getMarketsForDay(day);
  if (markets.length === 0) return;
  const card = markets[playMarketIndex % markets.length];
  const marketId = card.dataset.marketId;
  selections[day] = selections[day] || {};
  selections[day][marketId] = choice;
  const tab = document.querySelector(`.day-tab[data-day="${day}"]`);
  if (tab) tab.classList.add("is-complete");
  playDayIndex += 1;
  playMarketIndex = 0;
  if (playDayIndex >= dayOrder.length) {
    openReview();
    return;
  }
  renderPlayCard();
};

if (nextMarket) {
  nextMarket.addEventListener("click", () => {
    playMarketIndex += 1;
    renderPlayCard();
  });
}

if (prevMarket) {
  prevMarket.addEventListener("click", () => {
    playMarketIndex = Math.max(0, playMarketIndex - 1);
    renderPlayCard();
  });
}

if (playYes) {
  playYes.addEventListener("click", () => commitPlaySelection("yes"));
}

if (playNo) {
  playNo.addEventListener("click", () => commitPlaySelection("no"));
}

const attachPlaySwipe = () => {
  if (!playCard) return;
  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let currentY = 0;
  let dragging = false;

  const onDown = (e) => {
    dragging = true;
    startX = e.clientX || e.touches?.[0]?.clientX || 0;
    startY = e.clientY || e.touches?.[0]?.clientY || 0;
    playCard.classList.add("dragging");
  };

  const onMove = (e) => {
    if (!dragging) return;
    currentX = (e.clientX || e.touches?.[0]?.clientX || 0) - startX;
    currentY = (e.clientY || e.touches?.[0]?.clientY || 0) - startY;
    playCard.style.transform = `translate(${currentX}px, ${currentY}px)`;
  };

  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    playCard.classList.remove("dragging");
    if (currentX > 80) {
      commitPlaySelection("yes");
    } else if (currentX < -80) {
      commitPlaySelection("no");
    } else if (currentY < -80) {
      playMarketIndex += 1;
      renderPlayCard();
    }
    playCard.style.transform = "translate(0, 0)";
    currentX = 0;
    currentY = 0;
  };

  playCard.addEventListener("pointerdown", onDown);
  playCard.addEventListener("pointermove", onMove);
  playCard.addEventListener("pointerup", onUp);
  playCard.addEventListener("pointerleave", onUp);
  playCard.addEventListener("touchstart", onDown, { passive: true });
  playCard.addEventListener("touchmove", onMove, { passive: true });
  playCard.addEventListener("touchend", onUp);
};

attachPlaySwipe();

const canAdvanceDay = () => {
  const day = dayOrder[playDayIndex];
  return selections[day] && Object.keys(selections[day]).length > 0;
};

if (nextDay) {
  nextDay.addEventListener("click", () => {
    if (!canAdvanceDay()) return;
    playDayIndex = Math.min(dayOrder.length - 1, playDayIndex + 1);
    playMarketIndex = 0;
    renderPlayCard();
  });
}

if (prevDay) {
  prevDay.addEventListener("click", () => {
    playDayIndex = Math.max(0, playDayIndex - 1);
    playMarketIndex = 0;
    renderPlayCard();
  });
}

const openReview = () => {
  if (!reviewBoard) return;
  reviewBoard.innerHTML = "";
  dayOrder.forEach((day) => {
    const column = document.createElement("div");
    column.className = "timeline-day";
    column.innerHTML = `<h4>${formatDayLabel(day)}</h4>`;
    const daySelections = selections[day] || {};
    Object.keys(daySelections).forEach((marketId) => {
      const card = document.querySelector(`.market-card[data-market-id="${marketId}"]`);
      if (!card) return;
      const title = card.querySelector("h3")?.textContent ?? "Market";
      const tag = card.querySelector(".market-tag")?.textContent ?? day.toUpperCase();
      const choice = daySelections[marketId] || "yes";
      const item = document.createElement("div");
      item.className = `timeline-item ${choice === "yes" ? "yes" : "no"}`;
      item.innerHTML = `<span>${tag}</span><strong>${title}</strong><p>Pick: ${choice.toUpperCase()}</p>`;
      column.appendChild(item);
    });
    reviewBoard.appendChild(column);
  });
  if (reviewAmount) reviewAmount.textContent = `$${weeklyStake.toLocaleString()}`;
  if (reviewReturn) reviewReturn.textContent = `$${(weeklyStake * payoutMultiplier).toFixed(0)}`;
  openModal(reviewModal);
};

if (closeReview) {
  closeReview.addEventListener("click", () => closeModal(reviewModal));
}

if (editAmount) {
  editAmount.addEventListener("click", () => {
    closeModal(reviewModal);
    if (playSetup) playSetup.style.display = "grid";
  });
}

if (confirmWeeklyTrade) {
  confirmWeeklyTrade.addEventListener("click", () => {
    const trades = JSON.parse(localStorage.getItem("piTrades") || "[]");
    const totalSelections = dayOrder.reduce((sum, day) => {
      const daySelections = selections[day] || {};
      return sum + Object.keys(daySelections).length;
    }, 0);
    const perMarket = totalSelections ? weeklyStake / totalSelections : 0;
    dayOrder.forEach((day) => {
      const daySelections = selections[day] || {};
      Object.keys(daySelections).forEach((marketId) => {
        const card = document.querySelector(`.market-card[data-market-id="${marketId}"]`);
        if (!card) return;
        trades.push({
          id: marketId,
          day: formatDayLabel(day),
          title: card.querySelector("h3")?.textContent ?? "Market",
          choice: daySelections[marketId]?.toUpperCase(),
          amount: perMarket,
          potential: perMarket * payoutMultiplier,
        });
      });
    });
    localStorage.setItem("piTrades", JSON.stringify(trades));
    walletBalance = Math.max(0, walletBalance - weeklyStake);
    logWallet("Weekly trade", -weeklyStake);
    updateBalanceUI();
    closeModal(reviewModal);
    buildTimeline();
    openModal(timelineModal);
    exitPlayMode();
  });
}

if (reviewModal) {
  reviewModal.addEventListener("click", (event) => {
    if (event.target === reviewModal) closeModal(reviewModal);
  });
}

updateBalanceUI();
