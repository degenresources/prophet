const searchInput = document.getElementById("messageSearch");
const searchBtn = document.getElementById("searchBtn");
const threadList = document.getElementById("threadList");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const paywallBanner = document.getElementById("paywallBanner");
const messageLock = document.getElementById("messageLock");

let hasPaid = false;

const filterThreads = () => {
  if (!threadList || !searchInput) return;
  const query = searchInput.value.trim().toLowerCase();
  const threads = Array.from(threadList.querySelectorAll(".thread"));
  threads.forEach((thread) => {
    const user = thread.dataset.user || "";
    thread.style.display = user.includes(query) ? "block" : "none";
  });
};

const sendMessage = () => {
  if (!hasPaid) return;
  const raw = messageInput?.value?.trim();
  if (!raw) return;
  const match = raw.match(/^@?(\w+)\s+(.*)$/);
  if (!match) {
    messageInput.value = "";
    messageInput.placeholder = "Use: @username message";
    return;
  }
  const [, user, body] = match;
  const bubble = document.createElement("div");
  bubble.className = "bubble right";
  bubble.textContent = `@${user}: ${body}`;
  const view = document.getElementById("threadView");
  view?.insertBefore(bubble, view.querySelector(".composer"));
  messageInput.value = "";
};

const updateLockState = () => {
  if (hasPaid) {
    paywallBanner?.classList.add("hidden");
    if (messageLock) messageLock.textContent = "Unlocked";
  } else {
    paywallBanner?.classList.remove("hidden");
    if (messageLock) messageLock.textContent = "Locked";
  }
};

searchInput?.addEventListener("input", filterThreads);
searchBtn?.addEventListener("click", filterThreads);
sendBtn?.addEventListener("click", sendMessage);
messageInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendMessage();
});

updateLockState();
