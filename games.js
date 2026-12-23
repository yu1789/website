// トップページの「やっているゲーム」。保存先とパスワードは Flight Log と共通
(() => {
  const API = "flight-log/games";
  const PW_KEY = "flightlog.password"; // Flight Log で保存したパスワードをそのまま使う
  const FIELDS = ["name", "platform", "comment", "url"];
  const $ = (id) => document.getElementById(id);
  const list = $("games");
  const empty = $("games-empty");
  const settings = $("games-settings");
  const tools = $("games-tools");
  const pwDialog = $("password-dialog");
  const pwForm = $("password-form");
  const dialog = $("game-dialog");
  const form = $("game-form");
  let games = [];
  let editing = false;
  let currentId = null;
  let password = localStorage.getItem(PW_KEY) || sessionStorage.getItem(PW_KEY) || "";

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };

  function card(g) {
    const box = el(editing ? "button" : g.url ? "a" : "div", "game");
    if (editing) {
      box.type = "button";
      box.addEventListener("click", () => openForm(g));
    } else if (g.url) {
      box.href = g.url;
    }
    box.append(el("span", "game-name", g.name));
    if (g.platform) box.append(el("span", "game-platform", g.platform));
    if (g.comment) box.append(el("span", "game-comment", g.comment));
    const li = el("li");
    li.append(box);
    return li;
  }

  function render() {
    list.replaceChildren(...games.map(card));
    empty.textContent = editing ? "「ゲームを追加」から登録できます" : "まだ登録がありません";
    empty.hidden = games.length > 0;
    settings.hidden = editing;
    tools.hidden = !editing;
  }

  function forgetPassword() {
    password = "";
    localStorage.removeItem(PW_KEY);
    sessionStorage.removeItem(PW_KEY);
  }

  // パスワードを聞く。キャンセルなら false
  function askPassword(message) {
    pwForm.reset();
    $("password-error").textContent = message || "";
    pwDialog.returnValue = "";
    pwDialog.showModal();
    pwForm.password.focus();
    return new Promise((resolve) => {
      pwDialog.addEventListener(
        "close",
        () => {
          if (pwDialog.returnValue !== "ok") return resolve(false);
          password = pwForm.password.value;
          (pwForm.remember.checked ? localStorage : sessionStorage).setItem(PW_KEY, password);
          resolve(true);
        },
        { once: true }
      );
    });
  }

  // パスワード付きで呼ぶ。間違っていれば聞き直し、キャンセルなら null を返す
  async function call(method, path, body) {
    let message = "";
    for (;;) {
      if (!password && !(await askPassword(message))) return null;
      // HTTP ヘッダーに入れられない文字は、送る前に間違いとして扱う
      if (/^[\x20-\x7e]+$/.test(password)) {
        const headers = { "X-Register-Password": password };
        if (body) headers["Content-Type"] = "application/json";
        const res = await fetch(path, { method, headers, body: body && JSON.stringify(body) });
        if (res.status !== 401) {
          const data = await res.json().catch(() => null);
          if (!res.ok) throw new Error((data && data.detail) || `エラー (${res.status})`);
          return { data };
        }
      }
      forgetPassword();
      message = "パスワードが違います";
    }
  }

  function openForm(g) {
    form.reset();
    currentId = g ? g.id : null;
    for (const k of FIELDS) form.elements[k].value = (g && g[k]) || "";
    $("game-title").textContent = g ? "ゲームを編集" : "ゲームを追加";
    $("game-delete").hidden = !g;
    $("game-error").textContent = "";
    dialog.showModal();
    form.elements.name.focus();
  }

  // 保存・削除の共通処理。二重送信を防ぎ、失敗したら入力を残したまま理由を出す
  async function submit(work) {
    const buttons = form.querySelectorAll("button");
    buttons.forEach((b) => (b.disabled = true));
    $("game-error").textContent = "";
    try {
      if (await work()) {
        dialog.close();
        render();
      }
    } catch (e) {
      console.error(e);
      $("game-error").textContent = e instanceof TypeError ? "通信できませんでした" : e.message;
    } finally {
      buttons.forEach((b) => (b.disabled = false));
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = currentId;
    const body = Object.fromEntries(FIELDS.map((k) => [k, form.elements[k].value.trim()]));
    submit(async () => {
      const res = await call(id ? "PUT" : "POST", id ? `${API}/${id}` : API, body);
      if (!res) return false;
      games = id ? games.map((g) => (g.id === id ? res.data : g)) : [...games, res.data];
      return true;
    });
  });

  $("game-delete").addEventListener("click", () => {
    const id = currentId;
    const g = games.find((x) => x.id === id);
    if (!g || !confirm(`「${g.name}」を削除しますか？`)) return;
    submit(async () => {
      if (!(await call("DELETE", `${API}/${id}`))) return false;
      games = games.filter((x) => x.id !== id);
      return true;
    });
  });

  pwForm.addEventListener("submit", (e) => {
    e.preventDefault();
    pwDialog.close("ok");
  });
  for (const d of [pwDialog, dialog]) {
    d.querySelector("[data-close]").addEventListener("click", () => d.close());
  }

  settings.addEventListener("click", async () => {
    settings.disabled = true;
    try {
      const res = await call("GET", API);
      if (res) {
        games = res.data;
        editing = true;
        render();
      }
    } catch (e) {
      console.error(e);
      empty.textContent = "編集を始められませんでした。時間をおいてお試しください";
      empty.hidden = false;
    } finally {
      settings.disabled = false;
    }
  });
  $("games-add").addEventListener("click", () => openForm(null));
  $("games-done").addEventListener("click", () => {
    editing = false;
    render();
  });

  (async () => {
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (editing) return; // 読み込み中に編集を始めたときは、そちらの一覧を使う
      games = data;
      render();
    } catch (e) {
      console.error(e);
      empty.textContent = "読み込めませんでした";
      empty.hidden = false;
    }
  })();
})();
