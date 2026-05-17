function getApiBase() {
  if (
    window.location.protocol === "file:" ||
    (window.location.port && window.location.port !== "3001")
  ) {
    return "http://localhost:3001";
  }
  return "";
}

function setSession(token, user) {
  localStorage.setItem("alumniToken", token);
  localStorage.setItem("alumniUser", JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem("alumniToken");
  localStorage.removeItem("alumniUser");
}

function getSessionUser() {
  try {
    return JSON.parse(localStorage.getItem("alumniUser") || "null");
  } catch {
    return null;
  }
}

function getToken() {
  return localStorage.getItem("alumniToken");
}

async function authFetch(url, options = {}) {
  const token = getToken();
  const headers = { ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, { ...options, headers });

  if (response.status === 401) {
    clearSession();
    if (!window.location.pathname.includes("login.html")) {
      window.location.href = "login.html";
    }
  }

  return response;
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = "login.html";
    return false;
  }
  return true;
}

function redirectIfAuthed() {
  if (getToken()) {
    window.location.href = "index.html";
    return true;
  }
  return false;
}

function updateHeaderUser() {
  const user = getSessionUser();
  if (!user) return;

  const nameEl = document.querySelector(".user-name");
  const avatarEl = document.querySelector(".user-avatar");
  const welcomeEl = document.getElementById("dashboardWelcome");
  if (nameEl) nameEl.textContent = user.name || "User";
  if (welcomeEl) {
    welcomeEl.textContent = `Welcome back, ${user.name || "User"}! Manage your alumni network below.`;
  }
  if (avatarEl) {
    const name = encodeURIComponent((user.name || "U").replace(/\s+/g, "+"));
    avatarEl.src = `https://ui-avatars.com/api/?name=${name}&background=2563eb&color=fff&size=80&bold=true`;
    avatarEl.alt = `${user.name || "User"} profile picture`;
  }
}
