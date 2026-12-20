<!DOCTYPE html>
<html lang="fi" data-theme="system">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>jokuAI</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg-1: #0a0c14; --bg-2: #10131f; --accent: #8b7bff; --accent-2: #4fd8c4; --accent-3: #ff8fb1;
      --surface: rgba(17, 20, 32, 0.82); --surface-strong: rgba(20, 24, 38, 0.96); --sidebar: rgba(13, 16, 26, 0.92);
      --border: rgba(255,255,255,0.12); --text: #f4f7ff; --muted: #a3acc8; --ai-bubble: rgba(255,255,255,0.045);
      --user-bubble: linear-gradient(135deg, var(--accent), #5b8df0);
      --font-d: "Bricolage Grotesque", "DM Sans", system-ui, sans-serif;
      --shadow: 0 28px 80px rgba(0, 0, 0, 0.6);
      --app-font-size: 16px;
    }
    [data-theme="light"] {
      --bg-1: #f4f2ee; --bg-2: #e9e7f3; --accent: #6a58e6; --accent-2: #14a594; --accent-3: #e0577f;
      --surface: rgba(255,255,255,0.85); --surface-strong: #fff; --sidebar: rgba(247,245,251,0.96);
      --border: rgba(30,28,60,0.16); --text: #0f172a; --muted: #4d5478; --ai-bubble: rgba(40,36,90,0.045);
      --user-bubble: linear-gradient(135deg, var(--accent), #4b7be0);
      --shadow: 0 24px 60px rgba(24, 39, 92, 0.16);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: "DM Sans", ui-sans-serif, system-ui, sans-serif; font-size: var(--app-font-size); color: var(--text);
      min-height: 100dvh; display: grid; place-items: center; padding: 16px; overflow-x: hidden; overflow-y: auto;
      background:
        radial-gradient(ellipse at 10% 0%, rgba(139,123,255,0.16), transparent 45%),
        radial-gradient(ellipse at 100% 100%, rgba(79,216,196,0.10), transparent 45%),
        linear-gradient(160deg, var(--bg-1), var(--bg-2));
    }
    .app {
      position: relative; width: min(1240px, 100%); height: min(92dvh, 920px); min-height: 0;
      display: grid; grid-template-columns: 276px 1fr;
      background: var(--surface); backdrop-filter: blur(20px);
      border: 1px solid var(--border); border-radius: 24px; box-shadow: var(--shadow); overflow: hidden;
    }
    .app.locked { display: none; }
    aside { background: var(--sidebar); border-right: 1px solid var(--border); display: grid; grid-template-rows: auto minmax(0, 1fr) auto; min-height: 0; padding: 18px 14px; gap: 14px; }
    .new-chat-btn { width: 100%; padding: 13px 14px; border: none; border-radius: 12px; color: #fff; font-weight: 700; font-size: 0.95rem; background: var(--accent); cursor: pointer; }
    .threads { min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 6px; }
    .thread-item { display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 10px 12px; border-radius: 10px; cursor: pointer; }
    .thread-item.active { background: rgba(139,123,255,0.14); box-shadow: inset 3px 0 0 var(--accent); }
    .thread-title { flex: 1; background: none; border: none; color: var(--text); text-align: left; font: inherit; font-size: 0.92rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
    .del-thread-btn { background: none; border: none; color: var(--muted); cursor: pointer; padding: 2px 6px; border-radius: 6px; font-size: 0.85rem; }
    .del-thread-btn:hover { color: #ff8b8b; background: rgba(239,68,68,0.12); }
    .side-foot { display: flex; justify-content: space-between; align-items: center; padding-top: 12px; border-top: 1px solid var(--border); font-size: 0.82rem; color: var(--muted); }
    .workspace { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; min-width: 0; min-height: 0; }
    header { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 14px 20px; border-bottom: 1px solid var(--border); flex-wrap: wrap; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .logo { width: 42px; height: 42px; border-radius: 12px; background: linear-gradient(135deg, var(--accent), var(--accent-2)); display: grid; place-items: center; font-family: var(--font-d); font-weight: 800; color: #fff; }
    .title-wrap h1, .auth-head h2, .modal h3 { font-family: var(--font-d); font-weight: 800; }
    .subtitle { font-size: 0.82rem; color: var(--muted); display: flex; align-items: center; gap: 6px; }
    .pulse-dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; }
    .controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    select, .ghost-btn { border: 1px solid var(--border); background: var(--ai-bubble); color: var(--text); border-radius: 10px; padding: 8px 12px; cursor: pointer; font: inherit; font-size: 0.86rem; }
    .ghost-btn:hover { border-color: var(--accent); }
    .mobile-only-btn { display: none; }
    .user-chip { font-size: 0.82rem; padding: 6px 10px; border-radius: 999px; background: var(--ai-bubble); }
    main { min-height: 0; overflow-y: auto; padding: 28px clamp(16px, 5vw, 56px); display: flex; flex-direction: column; gap: 18px; }
    .msg { max-width: min(84%, 780px); padding: 14px 18px; border-radius: 18px; line-height: 1.65; overflow-wrap: anywhere; }
    .msg.user { align-self: flex-end; background: var(--user-bubble); color: #fff; }
    .msg.assistant { align-self: flex-start; border-left: 2px solid var(--accent); padding-left: 18px; }
    .msg.error { align-self: center; background: rgba(239,68,68,0.14); border: 1px solid rgba(239,68,68,0.45); color: #ff9c9c; }
    .meta { font-size: 0.8rem; color: var(--muted); margin-bottom: 6px; font-weight: 700; }
    .body-text { white-space: pre-wrap; }
    footer { padding: 8px clamp(14px, 4vw, 48px) 20px; }
    .composer { display: grid; grid-template-columns: 1fr auto; gap: 10px; align-items: end; background: var(--surface-strong); border: 1px solid var(--border); border-radius: 22px; padding: 8px; }
    textarea { width: 100%; min-height: 52px; max-height: 170px; resize: none; border: none; background: transparent; color: var(--text); font: inherit; padding: 14px 8px; outline: none; }
    .send-btn { height: 52px; padding: 0 26px; border: none; border-radius: 14px; background: var(--accent); color: #fff; font-weight: 700; cursor: pointer; }
    .send-btn:disabled { opacity: 0.55; cursor: not-allowed; }

    .auth-backdrop { position: fixed; inset: 0; z-index: 100; display: none; place-items: center; padding: 16px; background: linear-gradient(160deg, var(--bg-1), var(--bg-2)); overflow-y: auto; }
    .auth-backdrop.open { display: grid; }
    .auth-card { width: min(460px, 100%); background: var(--surface-strong); border: 1px solid var(--border); border-radius: 26px; padding: 30px; display: grid; gap: 16px; box-shadow: var(--shadow); }
    .auth-tabs { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; background: var(--ai-bubble); border-radius: 12px; padding: 4px; }
    .auth-tab { border: none; background: none; color: var(--muted); border-radius: 9px; padding: 9px 6px; font-weight: 700; font-size: 0.9rem; cursor: pointer; }
    .auth-tab.active { background: var(--accent); color: #fff; }
    .auth-form { display: none; gap: 12px; }
    .auth-form.active { display: grid; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    label { display: grid; gap: 6px; font-size: 0.88rem; font-weight: 600; }
    input[type="email"], input[type="password"], input[type="text"], input[type="number"], .auth-form select, .modal select, .modal textarea {
      width: 100%; border-radius: 11px; border: 1px solid var(--border); background: var(--ai-bubble); color: var(--text); padding: 11px 13px; font: inherit;
    }
    input[type="color"] { width: 100%; height: 42px; border-radius: 11px; border: 1px solid var(--border); background: var(--ai-bubble); padding: 4px; cursor: pointer; }

    .pw-wrap { position: relative; display: flex; align-items: center; }
    .pw-wrap input { padding-right: 46px; }
    .pw-toggle {
      position: absolute; right: 6px; width: 34px; height: 34px; display: grid; place-items: center;
      border: none; border-radius: 9px; background: transparent; color: var(--muted); cursor: pointer;
    }
    .pw-toggle:hover { color: var(--text); background: rgba(255,255,255,0.08); }
    .pw-toggle svg { width: 20px; height: 20px; display: block; }

    .auth-msg { min-height: 1.2em; font-size: 0.88rem; font-weight: 600; }
    .auth-msg.err { color: #ff8b8b; }
    .auth-msg.ok { color: #4ade80; }
    .auth-msg.warn { color: #fbbf24; }
    .auth-link { background: none; border: none; color: var(--accent-2); cursor: pointer; font-size: 0.88rem; text-align: left; padding: 0; }

    .modal-backdrop { position: fixed; inset: 0; background: rgba(4,7,18,0.65); backdrop-filter: blur(8px); display: none; place-items: center; z-index: 60; padding: 16px; }
    .modal-backdrop.open { display: grid; }
    .modal { width: min(600px, 100%); max-height: 88dvh; overflow-y: auto; background: var(--surface-strong); border: 1px solid var(--border); border-radius: 20px; padding: 26px; display: grid; gap: 16px; box-shadow: var(--shadow); }
    .box-section { display: grid; gap: 10px; padding: 14px; border: 1px solid var(--border); border-radius: 14px; background: var(--ai-bubble); }
    .box-title { font-size: 0.94rem; font-weight: 700; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }

    @media (max-width: 860px) {
      .app { grid-template-columns: 1fr; height: 94dvh; }
      aside {
        display: none; position: fixed; inset: 12px; z-index: 50; border-radius: 20px;
        border: 1px solid var(--border); box-shadow: var(--shadow);
      }
      aside.open { display: grid; }
      .mobile-only-btn { display: inline-flex; }
      .user-chip { display: none; }
      .form-row { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <div class="auth-backdrop open" id="authBackdrop">
    <div class="auth-card">
      <div class="brand">
        <div class="logo">j</div>
        <div class="title-wrap auth-head">
          <h2>jokuAI</h2>
          <p class="subtitle" id="authSubtitle">Kirjaudu sisään jatkaaksesi keskusteluja.</p>
        </div>
      </div>

      <div class="auth-tabs">
        <button class="auth-tab active" data-tab="login" type="button" id="tabLogin">Kirjaudu</button>
        <button class="auth-tab" data-tab="signup" type="button" id="tabSignup">Luo tili</button>
      </div>

      <form class="auth-form active" id="loginForm">
        <label>
          <span id="lblLoginEmail">Sähköposti</span>
          <input type="email" id="loginEmail" required autocomplete="email" placeholder="nimi@esimerkki.fi" />
        </label>
        <label>
          <span id="lblLoginPw">Salasana</span>
          <span class="pw-wrap">
            <input type="password" id="loginPassword" required autocomplete="current-password" placeholder="••••••••" />
            <button class="pw-toggle" type="button" data-target="loginPassword" aria-label="Näytä salasana"></button>
          </span>
        </label>
        <button class="send-btn" type="submit" id="btnLoginSubmit">Kirjaudu sisään</button>
        <button class="auth-link" type="button" id="resetPassBtn">Unohditko salasanan? (jokuAI-palautus)</button>
      </form>

      <form class="auth-form" id="signupForm">
        <label>
          <span id="lblSignupEmail">Sähköposti</span>
          <input type="email" id="signupEmail" required autocomplete="email" placeholder="nimi@esimerkki.fi" />
        </label>
        <div class="form-row">
          <label>
            <span id="lblSignupAge">Ikä (väh. 10 v)</span>
            <input type="number" id="signupAge" required min="1" max="120" placeholder="18" />
          </label>
          <label>
            <span id="lblSignupCountry">Asuinmaa</span>
            <select id="signupCountry" required>
              <option value="Suomi">Suomi</option>
              <option value="Ruotsi">Ruotsi</option>
              <option value="Norja">Norja</option>
              <option value="Viro">Viro</option>
              <option value="Saksa">Saksa</option>
              <option value="Muu">Muu</option>
            </select>
          </label>
        </div>
        <label>
          <span id="lblSignupGender">Sukupuoli</span>
          <select id="signupGender" required>
            <option value="mies">Mies</option>
            <option value="nainen">Nainen</option>
            <option value="oma">Oma</option>
            <option value="en_halua_kertoa">En halua kertoa</option>
          </select>
        </label>
        <label>
          <span id="lblSignupPw">Salasana (väh. 6 merkkiä)</span>
          <span class="pw-wrap">
            <input type="password" id="signupPassword" required minlength="6" autocomplete="new-password" placeholder="••••••••" />
            <button class="pw-toggle" type="button" data-target="signupPassword" aria-label="Näytä salasana"></button>
          </span>
        </label>
        <label>
          <span id="lblSignupPwConfirm">Vahvista salasana</span>
          <span class="pw-wrap">
            <input type="password" id="signupPasswordConfirm" required minlength="6" autocomplete="new-password" placeholder="••••••••" />
            <button class="pw-toggle" type="button" data-target="signupPasswordConfirm" aria-label="Näytä salasana"></button>
          </span>
        </label>
        <button class="send-btn" type="submit" id="btnSignupSubmit">Luo tili</button>
      </form>

      <div class="auth-msg" id="authMsg"></div>
    </div>
  </div>

  <div class="app locked" id="appRoot">
    <aside id="sidebar">
      <button class="new-chat-btn" id="newChatBtn" type="button">+ Uusi keskustelu</button>
      <div class="threads" id="threads"></div>
      <div class="side-foot">
        <span id="threadCount">0 keskustelua</span>
        <button class="ghost-btn mobile-only-btn" id="closeSidebarBtn" type="button">Piilota</button>
      </div>
    </aside>

    <div class="workspace">
      <header>
        <div class="brand">
          <button class="ghost-btn mobile-only-btn" id="openSidebarBtn" type="button">Keskustelut</button>
          <div class="logo">j</div>
          <div class="title-wrap">
            <h1>jokuAI</h1>
            <div class="subtitle"><span class="pulse-dot"></span><span id="status">Valmis</span></div>
          </div>
        </div>
        <div class="controls">
          <span class="user-chip" id="userChip"></span>
          <select id="langSelect" aria-label="Language">
            <option value="fi">FI (Suomi)</option>
            <option value="sv">SV (Svenska)</option>
            <option value="en">EN (English)</option>
            <option value="de">DE (Deutsch)</option>
            <option value="et">ET (Eesti)</option>
          </select>
          <select id="themeSelect" aria-label="Theme">
            <option value="system">Auto</option>
            <option value="dark">Tumma</option>
            <option value="light">Vaalea</option>
          </select>
          <button class="ghost-btn" id="resetEmailTopBtn" type="button">Resetoi sähköposti</button>
          <button class="ghost-btn" id="settingsBtn" type="button">Asetukset</button>
          <button class="ghost-btn" id="logoutBtn" type="button">Kirjaudu ulos</button>
        </div>
      </header>

      <main id="chat"></main>

      <footer>
        <form class="composer" id="form">
          <textarea id="prompt" placeholder="Kirjoita viesti..."></textarea>
          <button class="send-btn" id="sendBtn" type="submit">Lähetä</button>
        </form>
      </footer>
    </div>
  </div>

  <div class="modal-backdrop" id="settingsModal">
    <div class="modal">
      <h3 id="modalTitle">jokuAI-asetukset</h3>

      <div class="box-section" id="customSection">
        <div class="box-title" id="customBoxTitle">Kustomointi & ulkoasu</div>
        <div class="form-row">
          <label>
            <span id="lblAccent">Korostusväri</span>
            <input type="color" id="accentColorInput" value="#8b7bff" />
          </label>
          <label>
            <span id="lblFontSize">Fonttikoko (px)</span>
            <input type="number" id="fontSizeInput" min="13" max="22" step="1" value="16" />
          </label>
        </div>
        <label>
          <span id="lblTemp">Luovuus / Temperature (0.0 – 2.0)</span>
          <input type="number" id="tempInput" min="0" max="2" step="0.1" value="0.8" />
        </label>
        <label>
          <span id="lblSysPrompt">Tekoälyn ohje (System Prompt)</span>
          <textarea id="sysPromptInput" rows="3" style="border:1px solid var(--border);background:var(--surface-strong);padding:10px;border-radius:11px;"></textarea>
        </label>
        <button class="send-btn" style="height:44px;" type="button" id="saveCustomBtn">Tallenna kustomointi</button>
      </div>

      <form class="box-section" id="changeEmailForm">
        <div class="box-title" id="emailBoxTitle">Resetoi sähköposti (lähetetään vahvistussähköposti)</div>
        <label>
          <span id="lblNewEmail">Uusi sähköpostiosoite</span>
          <input type="email" id="newEmailInput" required autocomplete="email" placeholder="uusi@esimerkki.fi" />
        </label>
        <label>
          <span id="lblEmailCurrPw">Nykyinen salasana (tarvitaan vahvistukseen)</span>
          <span class="pw-wrap">
            <input type="password" id="emailCurrentPassword" autocomplete="current-password" placeholder="••••••••" />
            <button class="pw-toggle" type="button" data-target="emailCurrentPassword" aria-label="Näytä salasana"></button>
          </span>
        </label>
        <button class="send-btn" style="height:44px;" type="submit" id="btnSendEmailLink">Lähetä resetointisähköposti</button>
        <div class="auth-msg" id="emailMsg"></div>
      </form>

      <form class="box-section" id="changePwForm">
        <div class="box-title" id="pwBoxTitle">Vaihda salasana (jokuAI)</div>
        <label>
          <span id="lblCurrPw">Nykyinen salasana (tarvitaan vahvistukseen)</span>
          <span class="pw-wrap">
            <input type="password" id="currentPassword" autocomplete="current-password" placeholder="••••••••" />
            <button class="pw-toggle" type="button" data-target="currentPassword" aria-label="Näytä salasana"></button>
          </span>
        </label>
        <label>
          <span id="lblNewPw">Uusi salasana (väh. 6 merkkiä)</span>
          <span class="pw-wrap">
            <input type="password" id="newPassword" required minlength="6" autocomplete="new-password" placeholder="••••••••" />
            <button class="pw-toggle" type="button" data-target="newPassword" aria-label="Näytä salasana"></button>
          </span>
        </label>
        <label>
          <span id="lblNewPwConfirm">Vahvista uusi salasana</span>
          <span class="pw-wrap">
            <input type="password" id="newPasswordConfirm" required minlength="6" autocomplete="new-password" placeholder="••••••••" />
            <button class="pw-toggle" type="button" data-target="newPasswordConfirm" aria-label="Näytä salasana"></button>
          </span>
        </label>
        <button class="send-btn" style="height:44px;" type="submit" id="btnUpdatePw">Päivitä salasana</button>
        <div class="auth-msg" id="pwMsg"></div>
      </form>

      <div class="modal-actions">
        <button class="ghost-btn" id="closeModalBtn" type="button">Sulje</button>
      </div>
    </div>
  </div>

  <script>
    const STORAGE_KEY = "jokuAI_threads_v1";
    const PREFS_KEY = "jokuAI_prefs_v1";
    const DEFAULT_SYS = "Nimesi on jokuAI. Vastaat selkeästi ja ystävällisesti.";

    const EYE_OPEN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;
    const EYE_OFF_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>`;

    const i18n = {
      fi: { ready: "Valmis", thinking: "jokuAI kirjoittaa...", placeholder: "Kirjoita viesti...", send: "Lähetä", newChat: "+ Uusi keskustelu", resetEmail: "Resetoi sähköposti", settings: "Asetukset", logout: "Kirjaudu ulos", close: "Sulje", welcome: "Hei! Olen jokuAI. Miten voin auttaa?", count: (n) => `${n} keskustelua` },
      sv: { ready: "Redo", thinking: "jokuAI skriver...", placeholder: "Skriv ett meddelande...", send: "Skicka", newChat: "+ Ny chatt", resetEmail: "Återställ e-post", settings: "Inställningar", logout: "Logga ut", close: "Stäng", welcome: "Hej! Jag är jokuAI. Hur kan jag hjälpa dig?", count: (n) => `${n} chattar` },
      en: { ready: "Ready", thinking: "jokuAI is typing...", placeholder: "Type a message...", send: "Send", newChat: "+ New chat", resetEmail: "Reset email", settings: "Settings", logout: "Log out", close: "Close", welcome: "Hey! I'm jokuAI. How can I help you?", count: (n) => `${n} chats` },
      de: { ready: "Bereit", thinking: "jokuAI schreibt...", placeholder: "Nachricht schreiben...", send: "Senden", newChat: "+ Neuer Chat", resetEmail: "E-Mail zurücksetzen", settings: "Einstellungen", logout: "Abmelden", close: "Schließen", welcome: "Hallo! Ich bin jokuAI. Wie kann ich dir helfen?", count: (n) => `${n} Chats` },
      et: { ready: "Valmis", thinking: "jokuAI kirjutab...", placeholder: "Kirjuta sõnum...", send: "Saada", newChat: "+ Uus vestlus", resetEmail: "Lähtesta e-post", settings: "Seaded", logout: "Logi välja", close: "Sulge", welcome: "Tere! Olen jokuAI. Kuidas saan aidata?", count: (n) => `${n} vestlust` }
    };

    const chatEl = document.getElementById("chat");
    const threadsEl = document.getElementById("threads");
    const sidebarEl = document.getElementById("sidebar");
    const formEl = document.getElementById("form");
    const promptEl = document.getElementById("prompt");
    const sendBtn = document.getElementById("sendBtn");
    const statusEl = document.getElementById("status");
    const themeSelect = document.getElementById("themeSelect");
    const langSelect = document.getElementById("langSelect");
    const settingsModal = document.getElementById("settingsModal");

    let state = null;
    let storageKey = null;
    let prefs = loadPrefs();
    let lastError = "";

    function formatError(err) {
      if (!err) return "Tuntematon virhe";
      if (typeof err === "string") return err;
      if (typeof err.message === "string" && err.message) return err.message;
      if (typeof err.error === "string" && err.error) return err.error;
      if (err.error && typeof err.error.message === "string") return err.error.message;
      try {
        return JSON.stringify(err);
      } catch {
        return "Tuntematon virhe";
      }
    }

    function loadPrefs() {
      try {
        const p = JSON.parse(localStorage.getItem(PREFS_KEY) || "null");
        if (p) return {
          lang: p.lang || "fi",
          theme: p.theme || "system",
          accent: p.accent || "#8b7bff",
          fontSize: p.fontSize || 16,
          temp: p.temp ?? 0.8,
          sysPrompt: p.sysPrompt || DEFAULT_SYS
        };
      } catch {}
      return { lang: "fi", theme: "system", accent: "#8b7bff", fontSize: 16, temp: 0.8, sysPrompt: DEFAULT_SYS };
    }
    function savePrefs() { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); }
    function applyPrefs() {
      document.documentElement.style.setProperty("--accent", prefs.accent);
      document.documentElement.style.setProperty("--app-font-size", prefs.fontSize + "px");
      langSelect.value = prefs.lang;
      themeSelect.value = prefs.theme;
      document.documentElement.lang = prefs.lang;
      const t = i18n[prefs.lang] || i18n.fi;
      statusEl.textContent = t.ready;
      promptEl.placeholder = t.placeholder;
      sendBtn.textContent = t.send;
      document.getElementById("newChatBtn").textContent = t.newChat;
      document.getElementById("resetEmailTopBtn").textContent = t.resetEmail;
      document.getElementById("settingsBtn").textContent = t.settings;
      document.getElementById("logoutBtn").textContent = t.logout;
      document.getElementById("closeModalBtn").textContent = t.close;
    }

    document.querySelectorAll(".pw-toggle").forEach((btn) => {
      btn.innerHTML = EYE_OPEN_SVG;
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.target);
        if (!input) return;
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.innerHTML = show ? EYE_OFF_SVG : EYE_OPEN_SVG;
        btn.setAttribute("aria-label", show ? "Piilota salasana" : "Näytä salasana");
      });
    });

    function createThread(title = "Uusi keskustelu") { return { id: "t_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6), title, messages: [] }; }
    function loadState() {
      try {
        const parsed = JSON.parse(localStorage.getItem(storageKey) || "null");
        if (parsed?.threads?.length) return parsed;
      } catch {}
      const first = createThread();
      return { activeId: first.id, threads: [first] };
    }
    function saveState() { if (storageKey && state) localStorage.setItem(storageKey, JSON.stringify(state)); }
    function getActiveThread() { return state.threads.find((t) => t.id === state.activeId) || state.threads[0]; }
    function applyTheme(mode) {
      const resolved = mode === "system"
        ? (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
        : mode;
      document.documentElement.setAttribute("data-theme", resolved);
    }

    function renderAll() {
      if (!state) return;
      const t = i18n[prefs.lang] || i18n.fi;
      const th = getActiveThread();
      threadsEl.innerHTML = "";
      document.getElementById("threadCount").textContent = t.count(state.threads.length);

      for (const item of state.threads) {
        const div = document.createElement("div");
        div.className = "thread-item" + (item.id === th.id ? " active" : "");

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "thread-title";
        btn.textContent = item.title;
        btn.onclick = () => {
          state.activeId = item.id;
          lastError = "";
          saveState();
          renderAll();
          sidebarEl.classList.remove("open");
        };

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "del-thread-btn";
        delBtn.textContent = "×";
        delBtn.title = "Poista keskustelu";
        delBtn.onclick = (e) => {
          e.stopPropagation();
          state.threads = state.threads.filter((x) => x.id !== item.id);
          if (!state.threads.length) {
            const fresh = createThread();
            state.threads.push(fresh);
          }
          if (!state.threads.some((x) => x.id === state.activeId)) {
            state.activeId = state.threads[0].id;
          }
          lastError = "";
          saveState();
          renderAll();
        };

        div.appendChild(btn);
        div.appendChild(delBtn);
        threadsEl.appendChild(div);
      }

      chatEl.innerHTML = "";
      if (!th.messages.length) {
        const wDiv = document.createElement("div");
        wDiv.className = "msg assistant";
        wDiv.innerHTML = `<div class="meta">jokuAI</div><div class="body-text"></div>`;
        wDiv.querySelector(".body-text").textContent = t.welcome;
        chatEl.appendChild(wDiv);
      } else {
        for (const m of th.messages) {
          const div = document.createElement("div");
          div.className = `msg ${m.role === "user" ? "user" : "assistant"}`;
          div.innerHTML = `<div class="meta">${m.role === "user" ? "Sinä" : "jokuAI"}</div><div class="body-text"></div>`;
          div.querySelector(".body-text").textContent = m.text;
          chatEl.appendChild(div);
        }
      }

      if (lastError) {
        const errDiv = document.createElement("div");
        errDiv.className = "msg error";
        errDiv.textContent = lastError;
        chatEl.appendChild(errDiv);
      }

      chatEl.scrollTop = chatEl.scrollHeight;
    }

    async function askAI(messages) {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: prefs.sysPrompt || DEFAULT_SYS,
          temperature: parseFloat(prefs.temp) || 0.8,
          messages
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(formatError(data?.error) || `HTTP ${res.status}`);
      }
      return data?.reply || "(Tyhjä vastaus)";
    }

    async function submitPrompt() {
      const text = promptEl.value.trim();
      if (!text || !state || sendBtn.disabled) return;
      const t = i18n[prefs.lang] || i18n.fi;
      const th = getActiveThread();
      if (!th.messages.length) th.title = text.slice(0, 32);
      th.messages.push({ role: "user", text });
      lastError = "";
      promptEl.value = "";
      sendBtn.disabled = true;
      statusEl.textContent = t.thinking;
      renderAll();
      try {
        const reply = await askAI(th.messages);
        th.messages.push({ role: "model", text: reply });
        saveState();
      } catch (err) {
        lastError = formatError(err);
      } finally {
        statusEl.textContent = t.ready;
        sendBtn.disabled = false;
        renderAll();
      }
    }

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      submitPrompt();
    });

    promptEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        submitPrompt();
      }
    });

    function openSettings(scrollToId = null) {
      document.getElementById("pwMsg").textContent = "";
      document.getElementById("emailMsg").textContent = "";
      document.getElementById("accentColorInput").value = prefs.accent;
      document.getElementById("fontSizeInput").value = prefs.fontSize;
      document.getElementById("tempInput").value = prefs.temp;
      document.getElementById("sysPromptInput").value = prefs.sysPrompt;
      settingsModal.classList.add("open");
      if (scrollToId) {
        setTimeout(() => document.getElementById(scrollToId)?.scrollIntoView({ behavior: "smooth" }), 50);
      }
    }

    document.getElementById("openSidebarBtn").addEventListener("click", () => sidebarEl.classList.add("open"));
    document.getElementById("closeSidebarBtn").addEventListener("click", () => sidebarEl.classList.remove("open"));
    document.getElementById("newChatBtn").addEventListener("click", () => {
      const th = createThread();
      state.threads.unshift(th);
      state.activeId = th.id;
      lastError = "";
      saveState();
      renderAll();
      sidebarEl.classList.remove("open");
    });
    document.getElementById("settingsBtn").addEventListener("click", () => openSettings());
    document.getElementById("resetEmailTopBtn").addEventListener("click", () => openSettings("changeEmailForm"));
    document.getElementById("closeModalBtn").addEventListener("click", () => settingsModal.classList.remove("open"));
    settingsModal.addEventListener("click", (e) => {
      if (e.target === settingsModal) settingsModal.classList.remove("open");
    });

    document.getElementById("saveCustomBtn").addEventListener("click", () => {
      prefs.accent = document.getElementById("accentColorInput").value;
      prefs.fontSize = Math.min(22, Math.max(13, parseInt(document.getElementById("fontSizeInput").value, 10) || 16));
      prefs.temp = Math.min(2, Math.max(0, parseFloat(document.getElementById("tempInput").value) || 0.8));
      prefs.sysPrompt = document.getElementById("sysPromptInput").value.trim() || DEFAULT_SYS;
      savePrefs();
      applyPrefs();
      settingsModal.classList.remove("open");
    });

    langSelect.addEventListener("change", () => {
      prefs.lang = langSelect.value;
      savePrefs();
      applyPrefs();
      renderAll();
      if (window.firebaseAuth) window.firebaseAuth.languageCode = prefs.lang;
    });

    themeSelect.addEventListener("change", () => {
      prefs.theme = themeSelect.value;
      savePrefs();
      applyTheme(prefs.theme);
    });

    window.startAppForUser = (uid, label) => {
      storageKey = STORAGE_KEY + ":" + uid;
      state = loadState();
      lastError = "";
      document.getElementById("userChip").textContent = label || uid;
      document.getElementById("authBackdrop").classList.remove("open");
      document.getElementById("appRoot").classList.remove("locked");
      renderAll();
    };
    window.lockApp = () => {
      state = null; storageKey = null; lastError = "";
      sidebarEl.classList.remove("open");
      document.getElementById("appRoot").classList.add("locked");
      document.getElementById("authBackdrop").classList.add("open");
    };

    applyTheme(prefs.theme);
    applyPrefs();
  </script>

  <script type="module">
    import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
    import {
      getAuth, onAuthStateChanged, signInWithEmailAndPassword,
      createUserWithEmailAndPassword, sendPasswordResetEmail, signOut,
      updatePassword, verifyBeforeUpdateEmail, EmailAuthProvider, reauthenticateWithCredential
    } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
    import { getFirestore, doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

    const firebaseConfig = {
      apiKey: "AIzaSyDqWwxKNhMGdoJXOraAV426GqBp6iKQpsE",
      authDomain: "jokuai-9eba9.firebaseapp.com",
      projectId: "jokuai-9eba9",
      storageBucket: "jokuai-9eba9.firebasestorage.app",
      messagingSenderId: "1075106951678",
      appId: "1:1075106951678:web:9327845eb71dae917750af",
      measurementId: "G-FGZGSFHXNL"
    };

    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    auth.languageCode = document.getElementById("langSelect").value || "fi";
    window.firebaseAuth = auth;
    const db = getFirestore(app);

    const authMsg = document.getElementById("authMsg");
    const pwMsg = document.getElementById("pwMsg");
    const emailMsg = document.getElementById("emailMsg");
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");
    const changePwForm = document.getElementById("changePwForm");
    const changeEmailForm = document.getElementById("changeEmailForm");

    const setMsg = (el, text, cls = "") => { el.textContent = text; el.className = "auth-msg" + (cls ? " " + cls : ""); };

    document.querySelectorAll(".auth-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.tab;
        document.querySelectorAll(".auth-tab").forEach((t) => t.classList.toggle("active", t === tab));
        loginForm.classList.toggle("active", target === "login");
        signupForm.classList.toggle("active", target === "signup");
        setMsg(authMsg, "");
      });
    });

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setMsg(authMsg, "Kirjaudutaan sisään...");
      try {
        await signInWithEmailAndPassword(auth, loginEmail.value.trim(), loginPassword.value);
        setMsg(authMsg, "");
      } catch (err) {
        setMsg(authMsg, "Kirjautuminen epäonnistui: " + (err?.code || err?.message || "Tuntematon virhe"), "err");
      }
    });

    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const age = parseInt(signupAge.value, 10);
      if (!Number.isFinite(age) || age < 10) {
        return setMsg(authMsg, "Ikärajana on vähintään 10 vuotta.", "err");
      }
      if (signupPassword.value !== signupPasswordConfirm.value) {
        return setMsg(authMsg, "Salasanat eivät täsmää.", "err");
      }
      const gender = signupGender.value;
      const country = signupCountry.value;

      setMsg(authMsg, "Luodaan tiliä...");
      try {
        const cred = await createUserWithEmailAndPassword(auth, signupEmail.value.trim(), signupPassword.value);
        await setDoc(doc(db, "users", cred.user.uid), {
          email: cred.user.email,
          age,
          gender,
          country,
          createdAt: serverTimestamp()
        });
        setMsg(authMsg, "Tili luotu!", "ok");
      } catch (err) {
        setMsg(authMsg, "Rekisteröinti epäonnistui: " + (err?.code || err?.message || "Tuntematon virhe"), "err");
      }
    });

    document.getElementById("resetPassBtn").addEventListener("click", async () => {
      const email = loginEmail.value.trim();
      if (!email) return setMsg(authMsg, "Kirjoita ensin sähköpostiosoite.", "warn");
      try {
        await sendPasswordResetEmail(auth, email);
        setMsg(authMsg, "jokuAI-palautuslinkki lähetetty sähköpostiin. Tarkista myös roskaposti.", "ok");
      } catch (err) {
        setMsg(authMsg, err?.code || err?.message || "Tuntematon virhe", "err");
      }
    });

    changeEmailForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const user = auth.currentUser;
      if (!user) return;
      const nextEmail = newEmailInput.value.trim();
      const currPw = emailCurrentPassword.value;
      if (!nextEmail) return;
      setMsg(emailMsg, "Lähetetään resetointisähköpostia...");
      try {
        if (currPw && user.email) {
          const cred = EmailAuthProvider.credential(user.email, currPw);
          await reauthenticateWithCredential(user, cred);
        }
        await verifyBeforeUpdateEmail(user, nextEmail);
        changeEmailForm.reset();
        setMsg(emailMsg, "Resetointisähköposti lähetetty osoitteeseen " + nextEmail + ". Vahvista vaihto sähköpostin linkistä.", "ok");
      } catch (err) {
        setMsg(emailMsg, err?.code === "auth/requires-recent-login"
          ? "Syötä nykyinen salasanasi vahvistusta varten."
          : (err?.code || err?.message || "Tuntematon virhe"), "err");
      }
    });

    changePwForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const user = auth.currentUser;
      if (!user) return;
      const curr = currentPassword.value;
      const next = newPassword.value;
      const confirm = newPasswordConfirm.value;
      if (next !== confirm) return setMsg(pwMsg, "Uudet salasanat eivät täsmää.", "err");
      setMsg(pwMsg, "Päivitetään salasanaa...");
      try {
        if (curr && user.email) {
          const cred = EmailAuthProvider.credential(user.email, curr);
          await reauthenticateWithCredential(user, cred);
        }
        await updatePassword(user, next);
        changePwForm.reset();
        setMsg(pwMsg, "Salasana vaihdettu onnistuneesti (jokuAI).", "ok");
      } catch (err) {
        setMsg(pwMsg, err?.code === "auth/requires-recent-login"
          ? "Syötä nykyinen salasanasi vahvistusta varten."
          : (err?.code || err?.message || "Tuntematon virhe"), "err");
      }
    });

    document.getElementById("logoutBtn").addEventListener("click", () => signOut(auth));
    onAuthStateChanged(auth, (user) => (user ? window.startAppForUser(user.uid, user.email) : window.lockApp()));
  </script>
</body>
</html>
