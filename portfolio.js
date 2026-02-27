const tradeRows = document.getElementById("tradeRows");
const emptyTrades = document.getElementById("emptyTrades");
const portfolioBalance = document.getElementById("portfolioBalance");
const portfolioPnL = document.getElementById("portfolioPnL");
const walletLog = document.getElementById("walletLog");
const profileName = document.getElementById("profileName");
const pnlChart = document.getElementById("pnlChart");

const baseBalance = 10000;
const balance = Number(localStorage.getItem("piBalance") || baseBalance);
const user = localStorage.getItem("piUser") || "Trader";

if (portfolioBalance) {
  portfolioBalance.textContent = `$${balance.toLocaleString()}`;
}

if (portfolioPnL) {
  const pnl = balance - baseBalance;
  const sign = pnl >= 0 ? "+" : "-";
  portfolioPnL.textContent = `${sign}$${Math.abs(pnl).toLocaleString()}`;
}

if (profileName) {
  profileName.textContent = user;
}

const trades = JSON.parse(localStorage.getItem("piTrades") || "[]");

if (trades.length === 0 && emptyTrades) {
  emptyTrades.style.display = "block";
}

trades.forEach((trade) => {
  const row = document.createElement("tr");
  row.innerHTML = `
    <td>${trade.day || "Week"}</td>
    <td>${trade.title}</td>
    <td>${trade.choice}</td>
    <td>$${Number(trade.amount).toLocaleString()}</td>
    <td>$${Number(trade.potential).toLocaleString()}</td>
  `;
  tradeRows.appendChild(row);
});

const log = JSON.parse(localStorage.getItem("piWalletLog") || "[]");
if (walletLog) {
  walletLog.innerHTML = "";
  log.slice(0, 8).forEach((entry) => {
    const item = document.createElement("div");
    const amount = Number(entry.amount || 0);
    const sign = amount >= 0 ? "+" : "-";
    item.className = "wallet-entry";
    item.innerHTML = `
      <span>${entry.type}</span>
      <strong>${sign}$${Math.abs(amount).toLocaleString()}</strong>
    `;
    walletLog.appendChild(item);
  });
}

const drawPnL = () => {
  if (!pnlChart) return;
  const ctx = pnlChart.getContext("2d");
  const width = pnlChart.width;
  const height = pnlChart.height;
  ctx.clearRect(0, 0, width, height);
  const points = trades.map((trade) => {
    const hash = trade.id.split("").reduce((sum, c) => sum + c.charCodeAt(0), 0);
    const sign = hash % 2 === 0 ? 1 : -1;
    return sign * (trade.amount * 0.2);
  });
  const series = points.reduce((acc, value) => {
    const last = acc.length ? acc[acc.length - 1] : 0;
    acc.push(last + value);
    return acc;
  }, []);
  const max = Math.max(50, ...series.map((v) => Math.abs(v)));
  ctx.strokeStyle = "#4aa9ff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  series.forEach((v, i) => {
    const x = (i / Math.max(1, series.length - 1)) * (width - 40) + 20;
    const y = height / 2 - (v / max) * (height / 2 - 20);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.beginPath();
  ctx.moveTo(20, height / 2);
  ctx.lineTo(width - 20, height / 2);
  ctx.stroke();
};

drawPnL();
