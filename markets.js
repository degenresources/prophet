const feed = document.getElementById("marketFeed");
const tabs = document.getElementById("categoryTabs");
const grid = document.getElementById("marketGrid");
const scrollToggle = document.getElementById("scrollToggle");
const overviewToggle = document.getElementById("overviewToggle");
const tradeModal = document.getElementById("tradeModal");
const closeTradeModal = document.getElementById("closeTradeModal");
const tradeTitle = document.getElementById("tradeTitle");
const tradeMeta = document.getElementById("tradeMeta");
const tradeOdds = document.getElementById("tradeOdds");
const tradeChoice = document.getElementById("tradeChoice");
const tradeAmount = document.getElementById("tradeAmount");
const confirmTrade = document.getElementById("confirmTrade");

const categories = [
  "All",
  "Macro",
  "Rates",
  "Equities",
  "FX",
  "Energy",
  "Crypto",
  "Housing",
  "Labor",
  "Geopolitics",
  "Tech",
  "Commodities",
];

const questionSeeds = {
  Macro: ["Global PMI surprise", "US CPI below", "GDP beats"],
  Rates: ["Fed cuts", "10Y yield above", "2Y yield below"],
  Equities: ["S&P 500 closes green", "NASDAQ above", "Russell rallies"],
  FX: ["EURUSD above", "USDJPY below", "Dollar index holds"],
  Energy: ["WTI above", "Brent opens", "Gasoline demand spikes"],
  Crypto: ["BTC above", "ETH above", "Stablecoin supply grows"],
  Housing: ["Mortgage rates fall", "Housing starts rise", "Home prices dip"],
  Labor: ["Jobs report above", "Claims below", "Wage growth slows"],
  Geopolitics: ["Ceasefire holds", "Sanctions expand", "Oil supply disrupted"],
  Tech: ["AI spend accelerates", "Chip exports tighten", "Cloud revenue beats"],
  Commodities: ["Gold above", "Copper rallies", "Soybeans spike"],
};

const markets = Array.from({ length: 100 }).map((_, idx) => {
  const catKeys = Object.keys(questionSeeds);
  const category = catKeys[idx % catKeys.length];
  const seed = questionSeeds[category][idx % questionSeeds[category].length];
  const value = Math.floor(50 + (idx * 7) % 200);
  const question = `${seed} ${value}${category === "FX" ? "" : "?"}`;
  const oddsYes = 30 + (idx * 13) % 40;
  const oddsNo = 100 - oddsYes;
  return {
    id: `m-${idx + 1}`,
    category,
    question,
    oddsYes,
    oddsNo,
    closes: `Closes ${(idx % 28) + 1} Mar 20:00 UTC`,
  };
});

const dwellTimes = {};
const categoryTimes = {};
let activeId = null;
let activeStart = null;
let activeCategory = null;
let currentCategory = "All";
let currentView = "scroll";
let pendingTrade = null;

const recordDwell = () => {
  if (!activeId || activeStart === null) return;
  const delta = Date.now() - activeStart;
  dwellTimes[activeId] = (dwellTimes[activeId] || 0) + delta;
  if (activeCategory) {
    categoryTimes[activeCategory] = (categoryTimes[activeCategory] || 0) + delta;
  }
};

const scoreMarket = (market) => {
  const base = 1;
  const dwell = (dwellTimes[market.id] || 0) / 5000;
  const catBoost = (categoryTimes[market.category] || 0) / 8000;
  return base + dwell + catBoost;
};

const makeSvg = (title, category) => {
  const colors = {
    Macro: ["#1f4b99", "#0f1d38"],
    Rates: ["#245c7a", "#10222d"],
    Equities: ["#2f6b4e", "#0e1f16"],
    FX: ["#6a3b8a", "#1a0f24"],
    Energy: ["#7a4a24", "#1c1208"],
    Crypto: ["#7a6a24", "#1c1608"],
    Housing: ["#3a6c7a", "#0f1a1f"],
    Labor: ["#5a2d4f", "#1a0c18"],
    Geopolitics: ["#6b2f2f", "#1a0d0d"],
    Tech: ["#2f3e7a", "#0d1326"],
    Commodities: ["#5d5a2a", "#15140b"],
  };
  const [c1, c2] = colors[category] || ["#2a4b7a", "#0d1426"];
  const svg = `
    <svg xmlns='http://www.w3.org/2000/svg' width='640' height='420'>
      <defs>
        <linearGradient id='g' x1='0' x2='1' y1='0' y2='1'>
          <stop offset='0%' stop-color='${c1}' />
          <stop offset='100%' stop-color='${c2}' />
        </linearGradient>
      </defs>
      <rect width='640' height='420' fill='url(#g)' />
      <circle cx='520' cy='80' r='70' fill='rgba(255,255,255,0.08)' />
      <circle cx='120' cy='320' r='90' fill='rgba(255,255,255,0.06)' />
      <text x='40' y='110' fill='white' font-size='26' font-family='Space Grotesk, sans-serif'>${category}</text>
      <text x='40' y='160' fill='white' font-size='22' font-family='Space Grotesk, sans-serif'>${title}</text>
    </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const renderTabs = () => {
  tabs.innerHTML = "";
  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = `ghost ${cat === currentCategory ? "is-active" : ""}`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      currentCategory = cat;
      renderTabs();
      resetFeed();
    });
    tabs.appendChild(btn);
  });
};

let renderIndex = 0;

const getSortedMarkets = () => {
  const list = currentCategory === "All"
    ? markets
    : markets.filter((m) => m.category === currentCategory);
  return [...list].sort((a, b) => scoreMarket(b) - scoreMarket(a));
};

const resetFeed = () => {
  renderIndex = 0;
  feed.innerHTML = "";
  appendBatch();
};

const saveTrade = (market, choice, amount = 100) => {
  const trades = JSON.parse(localStorage.getItem("piTrades") || "[]");
  trades.push({
    id: market.id,
    day: "Feed",
    title: market.question,
    choice,
    amount,
    potential: amount * 1.8,
  });
  localStorage.setItem("piTrades", JSON.stringify(trades));
  const balance = Number(localStorage.getItem("piBalance") || 10000);
  localStorage.setItem("piBalance", Math.max(0, balance - amount));
  const log = JSON.parse(localStorage.getItem("piWalletLog") || "[]");
  log.unshift({ type: "Trade", amount: -amount, time: new Date().toISOString() });
  localStorage.setItem("piWalletLog", JSON.stringify(log.slice(0, 20)));
};

const openTrade = (market, choice) => {
  pendingTrade = { market, choice };
  if (tradeTitle) tradeTitle.textContent = market.question;
  if (tradeMeta) tradeMeta.textContent = `${market.category} • ${market.closes}`;
  if (tradeOdds) tradeOdds.textContent = `Yes ${market.oddsYes}c · No ${market.oddsNo}c`;
  if (tradeChoice) tradeChoice.textContent = choice;
  if (tradeModal) {
    tradeModal.classList.add("is-open");
    tradeModal.setAttribute("aria-hidden", "false");
  }
};

const closeTrade = () => {
  if (!tradeModal) return;
  tradeModal.classList.remove("is-open");
  tradeModal.setAttribute("aria-hidden", "true");
};

const attachSwipe = (card, market) => {
  let startX = 0;
  let currentX = 0;
  let dragging = false;

  const onDown = (e) => {
    dragging = true;
    startX = e.clientX || e.touches?.[0]?.clientX || 0;
    card.classList.add("dragging");
  };

  const onMove = (e) => {
    if (!dragging) return;
    currentX = (e.clientX || e.touches?.[0]?.clientX || 0) - startX;
    card.style.transform = `translateX(${currentX}px)`;
  };

  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    card.classList.remove("dragging");
    if (currentX > 80) {
      card.classList.add("trade-yes");
      card.dataset.trade = "YES";
      openTrade(market, "YES");
    } else if (currentX < -80) {
      card.classList.add("trade-no");
      card.dataset.trade = "NO";
      openTrade(market, "NO");
    }
    card.style.transform = "translateX(0)";
    currentX = 0;
  };

  card.addEventListener("pointerdown", onDown);
  card.addEventListener("pointermove", onMove);
  card.addEventListener("pointerup", onUp);
  card.addEventListener("pointerleave", onUp);
  card.addEventListener("touchstart", onDown, { passive: true });
  card.addEventListener("touchmove", onMove, { passive: true });
  card.addEventListener("touchend", onUp);
};

const appendBatch = () => {
  const list = getSortedMarkets();
  const slice = list.slice(renderIndex, renderIndex + 15);
  slice.forEach((market) => {
    const card = document.createElement("article");
    card.className = "feed-card";
    card.dataset.id = market.id;
    card.dataset.category = market.category;
    card.innerHTML = `
      <img src="${makeSvg(market.question, market.category)}" alt="${market.question}" />
      <button class="feed-close" aria-label="Close">×</button>
      <div class="feed-overlay">
        <span>${market.category}</span>
        <h3>${market.question}</h3>
        <p>${market.closes}</p>
        <p>Yes ${market.oddsYes}c · No ${market.oddsNo}c</p>
      </div>
      <div class="trade-hint center">
        <span>No ←</span>
        <span>Swipe</span>
        <span>→ Yes</span>
      </div>
    `;
    attachSwipe(card, market);
    const closeBtn = card.querySelector(".feed-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        if (feed) feed.style.display = "none";
        if (grid) grid.style.display = "grid";
      });
    }
    feed.appendChild(card);
  });
  renderIndex += slice.length;
};

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        recordDwell();
        activeId = entry.target.dataset.id;
        activeCategory = entry.target.dataset.category;
        activeStart = Date.now();
      }
    });
  },
  { threshold: 0.6, root: feed }
);

const initObserver = () => {
  document.querySelectorAll(".feed-card").forEach((card) => {
    const market = markets.find((m) => m.id === card.dataset.id);
    if (market) card.dataset.category = market.category;
    observer.observe(card);
  });
};

const onScroll = () => {
  if (!feed) return;
  const nearBottom = feed.scrollTop + feed.clientHeight >= feed.scrollHeight - 600;
  if (nearBottom) {
    appendBatch();
    initObserver();
  }
};

const renderGrid = () => {
  if (!grid) return;
  grid.innerHTML = "";
  const list = getSortedMarkets();
  list.forEach((market) => {
    const card = document.createElement("div");
    card.className = "market-card";
    card.innerHTML = `
      <div>
        <p class="market-tag">${market.category}</p>
        <h3>${market.question}</h3>
        <p class="market-sub">${market.closes}</p>
        <p class="market-odds">Yes ${market.oddsYes}c · No ${market.oddsNo}c</p>
      </div>
      <div class="market-actions">
        <button class="bet-btn">Trade Yes</button>
        <button class="bet-btn">Trade No</button>
      </div>
    `;
    card.addEventListener("click", () => {
      if (grid) grid.style.display = "none";
      if (feed) feed.style.display = "grid";
    });
    grid.appendChild(card);
  });
};

if (scrollToggle) {
  scrollToggle.addEventListener("click", () => {
    currentView = "scroll";
    scrollToggle.classList.add("is-active");
    overviewToggle?.classList.remove("is-active");
    if (feed) feed.style.display = "grid";
    if (grid) grid.style.display = "none";
  });
}

if (overviewToggle) {
  overviewToggle.addEventListener("click", () => {
    currentView = "overview";
    overviewToggle.classList.add("is-active");
    scrollToggle?.classList.remove("is-active");
    if (feed) feed.style.display = "none";
    if (grid) grid.style.display = "grid";
    renderGrid();
  });
}

if (closeTradeModal) {
  closeTradeModal.addEventListener("click", closeTrade);
}

if (tradeModal) {
  tradeModal.addEventListener("click", (event) => {
    if (event.target === tradeModal) closeTrade();
  });
}

if (confirmTrade) {
  confirmTrade.addEventListener("click", () => {
    if (!pendingTrade) return;
    const amount = Number(tradeAmount?.value || 0);
    if (!amount || amount <= 0) return;
    saveTrade(pendingTrade.market, pendingTrade.choice, amount);
    closeTrade();
  });
}

renderTabs();
appendBatch();
initObserver();
if (feed) {
  feed.addEventListener("scroll", onScroll);
}
