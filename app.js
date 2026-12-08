// app.js
(function(){
  "use strict";

  // ---------- Security helpers ----------
  function escapeHtml(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function sanitize(s){ return escapeHtml(String(s).trim()); }
  function validEmail(e){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
  function validPassword(p){ return p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p); }
  function validUsername(u){ return /^[a-zA-Z0-9_]{3,20}$/.test(u); }

  async function sha256(text){
    // Web Crypto доступен только в secure context (https/localhost).
    // При открытии через file:// на некоторых устройствах crypto.subtle недоступен — используем fallback.
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = new TextEncoder().encode(text);
        const hash = await crypto.subtle.digest("SHA-256", buf);
        return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,"0")).join("");
      }
    } catch(e) { /* fall through */ }
    // Fallback-хэш (работает везде, включая file://)
    let h = 5381;
    for (let i = 0; i < text.length; i++) {
      h = ((h << 5) + h) + text.charCodeAt(i);
      h = h >>> 0;
    }
    return "fb_" + h.toString(16);
  }

  // ---------- Storage / "DB" ----------
  const DB = {
    get users(){ try { return JSON.parse(localStorage.getItem("novasite_users") || "[]"); } catch(e){ return []; } },
    set users(v){ try { localStorage.setItem("novasite_users", JSON.stringify(v)); } catch(e){} },
    get posts(){ try { return JSON.parse(localStorage.getItem("novasite_posts") || "[]"); } catch(e){ return []; } },
    set posts(v){ try { localStorage.setItem("novasite_posts", JSON.stringify(v)); } catch(e){} },
    get logs(){ try { return JSON.parse(localStorage.getItem("novasite_logs") || "[]"); } catch(e){ return []; } },
    set logs(v){ try { localStorage.setItem("novasite_logs", JSON.stringify(v)); } catch(e){} },
    get session(){ try { return JSON.parse(sessionStorage.getItem("novasite_session") || "null"); } catch(e){ return null; } },
    set session(v){ try { if(v) sessionStorage.setItem("novasite_session", JSON.stringify(v)); else sessionStorage.removeItem("novasite_session"); } catch(e){} }
  };

  // Creator account seed
  async function seedCreator(){
    const users = DB.users;
    if(!users.find(u=>u.username==="creator")){
      const hash = await sha256("Creator#2026:creator");
      users.unshift({ id: "creator", username: "creator", email: "creator@novasite.local", passwordHash: hash, role: "creator", createdAt: Date.now() });
      DB.users = users;
      log("Creator account seeded");
    }
  }
  function seedPosts(){
    if(DB.posts.length) return;
    const news = [
      { game:"cs2", title:"NaVi выиграла PGL Major Copenhagen", text:"NaVi выиграла PGL Major Copenhagen со счётом 2:1 против FaZe Clan в гранд-финале. Решающая карта прошла на Mirage, где s1mple сделал 32 фрага и был признан MVP турнира. Призовой фонд составил $1,250,000, из которых NaVi получила $500,000. Капитан команды отметил, что подготовка длилась три месяца и команда полностью перестроила тактику на T-стороне. В полуфинале NaVi обыграла G2 со счётом 2:0, продемонстрировав отличную координацию. Фанаты в Копенгагене устроили овацию после финального раунда. Этот титул стал вторым Major для организации за последние три года. Аналитики отмечают рост уровня игры s1mple после смены роли. Следующий турнир для NaVi — IEM Katowice, где команда поборется за $1,000,000." },
      { game:"cs2", title:"FaZe подписала нового снайпера", text:"FaZe Clan объявила о подписании нового снайпера из академии NAVI Junior ahead of IEM Katowice. Игрок заменит ветерана, который уходит в инактив. По словам тренера, новичок уже тренируется с основным составом и адаптируется к системе. Ожидается, что дебют состоится именно на IEM Katowice, где FaZe поборется за $1,000,000. Контракт подписан на два года с опцией продления. Организация инвестирует в аналитический отдел для поддержки игрока. Фанаты тепло встретили новость в соцсетях. Капитан команды выразил уверенность в новичке. Следующие тренировки пройдут в закрытом режиме." },
      { game:"cs2", title:"BLAST Premier Fall: расписание", text:"BLAST Premier Fall стартует 20 декабря — NaVi, FaZe, G2 и Vitality поборются за $425,000. Турнир пройдёт в Копенгагене, формат — double elimination. Организаторы обещают зрителям улучшенную трансляцию с новыми камерами и аналитикой в реальном времени. Фаворитами букмекеров считаются NaVi и Vitality. В групповой стадии команды сыграют по круговой системе. Плей-офф начнётся 23 декабря. Билеты на финал распроданы за 12 часов. Организаторы анонсировали шоу-матч со стримерами. Трансляция будет доступна на нескольких языках." },
      { game:"cs2", title:"G2 обновила состав", text:"G2 Esports обновила состав: новый IGL и снайпер пришли из европейской сцены. Команда нацелена на топ-3 мирового рейтинга HLTV. По слухам, зарплата нового капитана стала одной из самых высоких в организации. Тренер подчеркнул, что фокус смещается на агрессивную игру на CT-стороне. Организация также усилила аналитический отдел. Новый состав дебютирует на BLAST Premier Fall. Фанаты с нетерпением ждут выступлений. Капитан заявил, что цель — победа на Major." },
      { game:"cs2", title:"ZywOo продлил контракт", text:"Vitality продлила контракт с ZywOo на три года. Французский снайпер остаётся ключевой фигурой команды и получит роль второго капитана. Организация инвестирует в аналитический отдел, чтобы поддержать игрока статистикой. Фанаты тепло встретили новость в соцсетях. ZywOo выразил благодарность организации и болельщикам. Контракт включает бонусы за победы на Major. Команда также продлила контракты с другими игроками. Следующая цель — IEM Katowice." },
      { game:"dota2", title:"Team Spirit в финале TI", text:"Team Spirit прошла в гранд-финал The International, обыграв Gaimin Gladiators 2:0. В первой карте Spirit доминировала на линиях, во второй — выиграла решающую драку у Рошана. Yatoro сделал rampage на Faceless Void. Призовой фонд турнира превысил $2,500,000, и Spirit уже гарантировала себе не менее $500,000. Капитан команды отметил отличную подготовку. Фанаты в Сиэтле устроили овацию. Следующий матч — против Liquid. Аналитики называют Spirit фаворитом. Команда тренировалась по 12 часов в день." },
      { game:"dota2", title:"DreamLeague S22 анонс", text:"DreamLeague S22 соберёт Spirit, Liquid, Gaimin и Tundra в борьбе за $1M. Формат — round-robin с плей-офф. Организаторы анонсировали новые правила драфта, ограничивающие время на пик. Это может изменить мету и дать шанс командам с быстрым мышлением. Турнир пройдёт онлайн с финалом в студии. Билеты на финал распроданы. Организаторы обещают улучшенную трансляцию. Команды уже начали подготовку. Ожидается рекордная аудитория." },
      { game:"dota2", title:"Liquid подписала мидера", text:"Liquid подписала нового мидера — бывший игрок Tundra. Ожидается усиление линии и более стабильная игра в мид-гейме. Капитан Liquid заявил, что команда наконец нашла баланс между агрессией и защитой. Дебют нового игрока ожидается на ESL One Berlin. Контракт подписан на год с опцией продления. Организация также усилила аналитический отдел. Фанаты тепло встретили новость. Тренер подчеркнул, что новый игрок принесёт свежие идеи. Следующий турнир — ESL One Berlin." },
      { game:"dota2", title:"Gaimin — 4 победы подряд", text:"Gaimin Gladiators выиграли 4 турнира подряд и возглавили рейтинг EPT. Команда показывает лучшую статистику по экономике и контролю карты. Аналитики называют их главными фаворитами The International. Капитан подчеркнул, что секрет успеха — дисциплина и отсутствие эго. Организация продлила контракты с игроками. Команда тренируется по индивидуальной программе. Следующая цель — The International. Фанаты поддерживают команду по всему миру." },
      { game:"dota2", title:"ESL One Berlin: подробности", text:"ESL One Berlin пройдёт 10 мая с призовым фондом $500,000. Участвуют 12 команд из Европы, СНГ и Китая. Организаторы обещают живую аудиторию и шоу-матчи со стримерами. Билеты распроданы за 48 часов. Турнир пройдёт в Mercedes-Benz Arena. Формат — double elimination. Организаторы анонсировали улучшенную трансляцию. Команды уже начали подготовку. Ожидается рекордная аудитория." },
      { game:"valorant", title:"Sentinels — чемпионы Madrid", text:"Sentinels стали чемпионами VCT Masters Madrid, победив Paper Rex в пятой карте. Финал длился более четырёх часов, а решающий раунд завершился клатчем 1v3 от TenZ. Призовой фонд $500,000, Sentinels получили $250,000. Фанаты заполнили арену и устроили овацию. TenZ был признан MVP турнира. Команда показала отличную координацию. Следующая цель — Champions Seoul. Организация продлила контракты с игроками." },
      { game:"valorant", title:"Champions Seoul: квалификация", text:"Valorant Champions Seoul пройдёт в августе: Sentinels, Fnatic, Gen.G и DRX уже квалифицировались. Турнир соберёт 16 команд со всего мира. Организаторы анонсировали новый агент, который дебютирует на чемпионате. Ожидается рекордная аудитория. Призовой фонд составит $1,000,000. Формат — групповая стадия и плей-офф. Билеты поступят в продажу в июне. Организаторы обещают улучшенную трансляцию. Команды начали подготовку." },
      { game:"valorant", title:"Fnatic вернулась в топ-3", text:"Fnatic вернулась в топ-3 после победы над Gen.G 2:1 в VCT EMEA. Команда показала отличную координацию на Haven и Ascent. Капитан отметил, что работа над ментальной устойчивостью дала результат. Следующая цель — VCT Masters. Организация усилила аналитический отдел. Игроки тренируются по новой программе. Фанаты тепло поддержали команду. Ожидается, что Fnatic поборется за титул на Champions." },
      { game:"valorant", title:"Paper Rex: новый дуэлянт", text:"Paper Rex представила нового дуэлянта — игрок из APAC с рейтингом Radiant. Организация сделала ставку на агрессивный стиль. По словам тренера, новичок уже сыгрался с командой и готов к дебюту. Фанаты ждут его выступления на Champions Seoul. Контракт подписан на два года. Организация инвестирует в развитие игрока. Тренер подчеркнул, что новичок принесёт свежие идеи. Следующий турнир — VCT Masters." },
      { game:"valorant", title:"Изменения баланса", text:"Riot Games анонсировала изменения баланса перед Champions: нерф Jett и усиление контроллеров. Мета может сильно измениться. Профессиональные игроки уже тестируют новые составы на тренировках. Ожидается больше тактических раундов. Разработчики также добавили нового агента. Изменения вступят в силу через две недели. Команды адаптируют стратегии. Аналитики предсказывают сдвиг в сторону медленной игры. Фанаты обсуждают изменения в соцсетях." },
      { game:"pubg", title:"Gen.G доминировала на PGC", text:"Gen.G доминировала на PGC Grand Finals, набрав 18 киллов в финальном матче. Команда выиграла три матча подряд и обеспечила себе первое место. Призовой фонд $2,000,000, Gen.G получила $600,000. Капитан заявил, что подготовка к турниру длилась полгода. Команда тренировалась по индивидуальной программе. Фанаты в Сеуле устроили овацию. Следующая цель — PGS Series 3. Организация продлила контракты." },
      { game:"pubg", title:"PGS Series 3: подробности", text:"PGS Series 3 стартует 18 декабря: Gen.G, FaZe, NaVi и TSM в борьбе за $500k. Турнир пройдёт в Бангкоке, формат — 16 команд, 6 матчей. Организаторы обещают новые карты и режимы. Билеты на финал распроданы. Организаторы анонсировали улучшенную трансляцию. Команды начали подготовку. Ожидается рекордная аудитория. Формат включает новые правила начисления очков." },
      { game:"pubg", title:"FaZe обновила ростер", text:"FaZe Clan обновила ростер PUBG-состава перед PGC. Два новых игрока пришли из европейской сцены. Тренер отметил, что команда сделала ставку на агрессивный стиль и быстрые ротации. Дебют ожидается на PGS Series 3. Контракты подписаны на год. Организация инвестирует в развитие состава. Фанаты тепло встретили новость. Тренер подчеркнул, что новые игроки принесут свежие идеи." },
      { game:"pubg", title:"NaVi выиграли квалификацию", text:"NaVi PUBG-состав выиграл региональный квалификационный турнир и получил слот на PGC. Команда показала стабильную игру на всех картах. Аналитики отмечают улучшение коммуникации после смены капитана. Организация продлила контракты с игроками. Команда тренируется по новой программе. Фанаты поддерживают состав. Следующая цель — PGC Grand Finals." },
      { game:"lol", title:"T1 — чемпионы Worlds", text:"T1 защитила титул чемпиона Worlds, одолев BLG 3:2 в драматичном финале. Faker сделал легендарный плей на Azir в пятой карте. Призовой фонд $2,225,000, T1 получила $445,000. Это четвёртый титул T1 под руководством Faker. Команда показала отличную координацию. Фанаты в Сеуле устроили овацию. Faker был признан MVP турнира. Следующая цель — MSI." },
      { game:"lol", title:"MSI 2026: фавориты", text:"MSI 2026: T1 и Gen.G возглавляют список фаворитов по версии аналитиков. Турнир пройдёт в Лондоне с 10 по 25 мая. Призовой фонд $500,000. Организаторы анонсировали новый формат с групповой стадией и плей-офф. Билеты поступят в продажу в марте. Ожидается рекордная аудитория. Команды начали подготовку. Формат включает новые правила драфта." },
      { game:"lol", title:"BLG подписала топ-лейнера", text:"BLG подписала нового топ-лейнера из LPL. Команда нацелена на Worlds 2026. Игрок известен агрессивным стилем и высоким KDA. Тренер отметил, что новый игрок усилит топ-линию и даст больше вариантов драфта. Контракт подписан на два года. Организация инвестирует в развитие игрока. Фанаты тепло встретили новость. Следующий турнир — LPL Spring." },
      { game:"lol", title:"G2 выиграла LEC Spring", text:"G2 Esports выиграла LEC Spring и квалифицировалась на MSI. Команда показала доминирующую игру в плей-офф. Капитан заявил, что цель — топ-4 на международной арене. Фанаты тепло поддержали команду. Организация продлила контракты с игроками. Тренер подчеркнул, что команда готова к международной арене. Следующая цель — MSI." },
      { game:"lol", title:"Gen.G обновила состав", text:"Gen.G обновила состав перед MSI: новый лесник из LCK. Организация сделала ставку на агрессивный стиль. По словам тренера, команда готова побороться за титул. Дебют нового игрока ожидается на MSI. Контракт подписан на год с опцией продления. Организация инвестирует в аналитический отдел. Фанаты тепло встретили новость. Следующая цель — MSI." },
      { game:"general", title:"Новый рейтинг игроков", text:"GameArena запускает новый рейтинг игроков — следите за таблицей лидеров. Рейтинг учитывает результаты турниров, статистику и активность. Топ-100 игроков получат эксклюзивные бейджи. Регистрируйтесь и участвуйте в соревнованиях! Система обновляется ежедневно. Игроки могут отслеживать свой прогресс в личном кабинете. Организация планирует добавить сезонные награды. Фанаты уже начали соревноваться за первые места." },
      { game:"general", title:"Система кланов", text:"Анонсирована система кланов: создавайте команды, приглашайте друзей и соревнуйтесь в клановых рейтингах. Лидеры кланов получат специальные награды. Подробности в разделе «Кланы». Кланы смогут участвовать в отдельных турнирах. Организация планирует добавить клановые достижения. Фанаты уже начали формировать команды. Рейтинг кланов обновляется еженедельно." }
    ];
    DB.posts = news.map((n,i)=>({ id: "seed_"+i, text: n.text, game: n.game, author: "GameArena", createdAt: Date.now() - i*3600000 }));
    log("Seed news added");
  }

  function log(msg){
    const logs = DB.logs;
    logs.unshift({ t: Date.now(), msg: sanitize(msg) });
    if(logs.length > 200) logs.length = 200;
    DB.logs = logs;
  }

  // ---------- Rate limiting login ----------
  const loginAttempts = { count: 0, lockedUntil: 0 };
  function checkLock(){
    if(Date.now() < loginAttempts.lockedUntil) return false;
    if(Date.now() >= loginAttempts.lockedUntil && loginAttempts.lockedUntil>0){ loginAttempts.count=0; loginAttempts.lockedUntil=0; }
    return true;
  }

  // ---------- State ----------
  let currentUser = null;

  // ---------- Theme ----------
  function applyTheme(){
    const t = localStorage.getItem("theme") || "light";
    document.documentElement.setAttribute("data-theme", t);
    const btn = document.getElementById("themeToggle");
    if(btn) btn.textContent = t === "dark" ? "☀️" : "🌙";
  }
  function toggleTheme(){
    const t = localStorage.getItem("theme") || "light";
    const next = t === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    applyTheme();
    toast(window.t("toast.themeChanged"), "info");
  }

  // ---------- Language ----------
  function applyLang(){
    const lang = window.getLang();
    document.documentElement.lang = lang;
    // update all data-i18n
    document.querySelectorAll("[data-i18n]").forEach(el=>{
      const key = el.getAttribute("data-i18n");
      const val = window.t(key);
      if(el.hasAttribute("data-i18n-attr")){ el.setAttribute(el.getAttribute("data-i18n-attr"), val); }
      else { el.textContent = val; }
    });
    // placeholders
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{
      el.placeholder = window.t(el.getAttribute("data-i18n-placeholder"));
    });
    const sel = document.getElementById("langSelect");
    if(sel) sel.value = lang;
  }
  function changeLang(l){
    window.setLang(l);
    applyLang();
    toast(window.t("toast.langChanged"), "info");
    renderAll();
  }

  // ---------- Toast ----------
  function toast(msg, type="info"){
    const c = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast " + type;
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(()=>{ el.style.opacity="0"; el.style.transform="translateX(100%)"; setTimeout(()=>el.remove(),300); }, 3000);
  }

  // ---------- Auth ----------
  async function register(username, email, password){
    username = sanitize(username); email = sanitize(email);
    if(!username || !email || !password) throw new Error("required");
    if(!validUsername(username)) throw new Error("required");
    if(!validEmail(email)) throw new Error("invalidEmail");
    if(!validPassword(password)) throw new Error("weakPassword");
    const users = DB.users;
    if(users.find(u=>u.username.toLowerCase()===username.toLowerCase() || u.email.toLowerCase()===email.toLowerCase())) throw new Error("userExists");
    const hash = await sha256(password + ":" + username.toLowerCase());
    users.push({ id: "u_"+Date.now()+"_"+Math.random().toString(36).slice(2,8), username, email, passwordHash: hash, role: "user", createdAt: Date.now() });
    DB.users = users;
    log("New user registered: " + username);
    return true;
  }
  async function login(username, password){
    if(!checkLock()) throw new Error("locked");
    username = sanitize(username);
    const users = DB.users;
    const u = users.find(x=>x.username.toLowerCase()===username.toLowerCase());
    if(!u){ loginAttempts.count++; if(loginAttempts.count>=5){ loginAttempts.lockedUntil = Date.now()+30000; } throw new Error("badCreds"); }
    const hash = await sha256(password + ":" + u.username.toLowerCase());
    if(hash !== u.passwordHash){ loginAttempts.count++; if(loginAttempts.count>=5){ loginAttempts.lockedUntil = Date.now()+30000; log("Brute-force suspected for "+u.username); } throw new Error("badCreds"); }
    loginAttempts.count = 0;
    currentUser = { id: u.id, username: u.username, role: u.role };
    DB.session = currentUser;
    log("Login: " + u.username + " (" + u.role + ")");
    return u;
  }
  function logout(){
    if(currentUser) log("Logout: " + currentUser.username);
    currentUser = null;
    DB.session = null;
    toast(window.t("toast.loggedOut"), "info");
    renderAll();
  }
  function restoreSession(){
    const s = DB.session;
    if(s){
      const u = DB.users.find(x=>x.id===s.id);
      if(u){ currentUser = { id: u.id, username: u.username, role: u.role }; }
      else { DB.session = null; }
    }
  }
  function isAdmin(){ return currentUser && (currentUser.role==="admin" || currentUser.role==="creator"); }
  function isCreator(){ return currentUser && currentUser.role==="creator"; }

  // ---------- Admin actions ----------
  function makeAdmin(userId){
    if(!isAdmin()) { toast(window.t("auth.errors.notAdmin"), "error"); return; }
    const users = DB.users;
    const u = users.find(x=>x.id===userId);
    if(!u || u.role==="creator") return;
    u.role = "admin";
    DB.users = users;
    if(currentUser && currentUser.id===u.id) currentUser.role = "admin";
    log("Admin granted to " + u.username + " by " + (currentUser?currentUser.username:"?"));
    toast(window.t("toast.adminGranted"), "success");
    renderAll();
  }
  function revokeAdmin(userId){
    if(!isCreator()) { toast(window.t("auth.errors.notAdmin"), "error"); return; } // only creator can revoke
    const users = DB.users;
    const u = users.find(x=>x.id===userId);
    if(!u || u.role!=="admin") return;
    u.role = "user";
    DB.users = users;
    log("Admin revoked from " + u.username + " by " + (currentUser?currentUser.username:"?"));
    toast(window.t("toast.adminRevoked"), "success");
    renderAll();
  }
  function deleteUser(userId){
    if(!isAdmin()) return;
    const users = DB.users;
    const u = users.find(x=>x.id===userId);
    if(!u || u.role==="creator") return;
    // only creator can delete admins
    if(u.role==="admin" && !isCreator()) { toast(window.t("auth.errors.notAdmin"), "error"); return; }
    DB.users = users.filter(x=>x.id!==userId);
    log("User deleted: " + u.username + " by " + (currentUser?currentUser.username:"?"));
    toast(window.t("toast.userDeleted"), "success");
    renderAll();
  }

  // ---------- Posts (content) ----------
  function addPost(text, game){
    if(!isAdmin()) return;
    text = sanitize(text);
    if(!text) return;
    const posts = DB.posts;
    posts.unshift({ id: "p_"+Date.now(), title: text.slice(0,60), text, game: game || selectedNewsGame === "all" ? "general" : selectedNewsGame, author: currentUser.username, createdAt: Date.now() });
    DB.posts = posts;
    log("Post added by " + currentUser.username);
    toast(window.t("toast.postAdded"), "success");
    renderNews();
    renderPosts();
  }
  function deletePost(id){
    if(!isAdmin()) return;
    DB.posts = DB.posts.filter(p=>p.id!==id);
    log("Post deleted by " + (currentUser?currentUser.username:"?"));
    toast(window.t("toast.postDeleted"), "success");
    renderPosts();
  }

  // ---------- Rendering ----------
  function renderNav(){
    const nav = document.getElementById("mainNav");
    const mobile = document.getElementById("mobileMenu");
    const authArea = document.getElementById("authArea");
    // build nav links
    const links = [
      {k:"nav.home", onclick:"showSection('home')"},
      {k:"nav.features", onclick:"showSection('features')"},
    ];
    if(currentUser) links.push({k:"nav.play", onclick:"showSection('play')"});
    if(isAdmin()) links.push({k:"nav.admin", onclick:"showSection('admin')"});
    const html = links.map(l=>`<a href="javascript:void(0)" onclick="${l.onclick}" data-i18n="${l.k}">${window.t(l.k)}</a>`).join("");
    nav.innerHTML = html;
    mobile.innerHTML = html;
    // auth area
    if(currentUser){
      authArea.innerHTML = `
        <span style="font-size:13px;color:var(--muted);margin-right:6px;">${escapeHtml(currentUser.username)} ${currentUser.role!=="user"?"<span class='badge-role "+currentUser.role+"'>"+currentUser.role+"</span>":""}</span>
        <button class="btn small secondary" id="logoutBtn" data-i18n="nav.logout">${window.t("nav.logout")}</button>`;
      document.getElementById("logoutBtn").onclick = logout;
    } else {
      authArea.innerHTML = `
        <button class="btn small secondary" id="loginBtn" data-i18n="nav.login">${window.t("nav.login")}</button>
        <button class="btn small" id="registerBtn" data-i18n="nav.register">${window.t("nav.register")}</button>`;
      document.getElementById("loginBtn").onclick = ()=>openAuth("login");
      document.getElementById("registerBtn").onclick = ()=>openAuth("register");
    }
  }

  function renderStats(){
    const users = DB.users;
    const admins = users.filter(u=>u.role==="admin"||u.role==="creator").length;
    const cu = document.getElementById("communityUsers");
    const ca = document.getElementById("communityAdmins");
    if(cu) cu.textContent = users.length;
    if(ca) ca.textContent = admins;
  }

  function renderAdmin(){
    const panel = document.getElementById("adminPanel");
    if(!isAdmin()){ panel.innerHTML = `<div class="card"><p data-i18n="admin.onlyAdmins">${window.t("admin.onlyAdmins")}</p></div>`; return; }
    const users = DB.users;
    const rows = users.map(u=>`
      <tr>
        <td>${escapeHtml(u.username)}</td>
        <td>${escapeHtml(u.email)}</td>
        <td><span class="badge-role ${u.role}">${u.role}</span></td>
        <td>
          ${u.role==="user" ? `<button class="btn small" onclick="window.Nova.makeAdmin('${u.id}')">${window.t("admin.makeAdmin")}</button>` : ""}
          ${u.role==="admin" && isCreator() ? `<button class="btn small secondary" onclick="window.Nova.revokeAdmin('${u.id}')">${window.t("admin.revokeAdmin")}</button>` : ""}
          ${u.role!=="creator" && (isCreator() || (isAdmin() && u.role==="user")) ? `<button class="btn small danger" onclick="window.Nova.deleteUser('${u.id}')">${window.t("admin.deleteUser")}</button>` : ""}
        </td>
      </tr>`).join("");
    const logs = DB.logs.map(l=>`<div class="log-line">[${new Date(l.t).toLocaleString()}] ${l.msg}</div>`).join("");
    panel.innerHTML = `
      <div class="card">
        <h2 data-i18n="admin.title">${window.t("admin.title")}</h2>
        <div class="stats" style="justify-content:flex-start;margin:12px 0 20px;">
          <div class="stat"><div class="num">${users.length}</div><div class="lbl" data-i18n="admin.totalUsers">${window.t("admin.totalUsers")}</div></div>
          <div class="stat"><div class="num">${users.filter(u=>u.role==="admin"||u.role==="creator").length}</div><div class="lbl" data-i18n="admin.totalAdmins">${window.t("admin.totalAdmins")}</div></div>
        </div>
        <h3 data-i18n="admin.usersTitle">${window.t("admin.usersTitle")}</h3>
        <div class="table-wrap"><table><thead><tr>
          <th data-i18n="auth.username">${window.t("auth.username")}</th>
          <th data-i18n="auth.email">${window.t("auth.email")}</th>
          <th data-i18n="admin.role">${window.t("admin.role")}</th>
          <th></th>
        </tr></thead><tbody>${rows}</tbody></table></div>
      </div>
      <div class="card" style="margin-top:20px;">
        <h3 data-i18n="admin.contentTitle">${window.t("admin.contentTitle")}</h3>
        <div style="display:flex;gap:8px;margin-bottom:12px;">
          <input id="postInput" data-i18n-placeholder="admin.postPlaceholder" placeholder="${window.t("admin.postPlaceholder")}" style="flex:1;" />
          <button class="btn" id="addPostBtn" data-i18n="admin.addPost">${window.t("admin.addPost")}</button>
        </div>
        <div class="posts" id="postsList"></div>
      </div>
      <div class="card" style="margin-top:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 data-i18n="admin.logsTitle">${window.t("admin.logsTitle")}</h3>
          <button class="btn small secondary" id="clearLogsBtn" data-i18n="admin.clearLogs">${window.t("admin.clearLogs")}</button>
        </div>
        <div class="logs">${logs || ""}</div>
      </div>`;
    document.getElementById("addPostBtn").onclick = ()=>{ const v = document.getElementById("postInput").value; addPost(v); document.getElementById("postInput").value=""; };
    document.getElementById("clearLogsBtn").onclick = ()=>{ DB.logs=[]; renderAdmin(); };
    renderPosts();
  }

  function renderPosts(){
    const el = document.getElementById("postsList");
    if(!el) return;
    const posts = DB.posts;
    el.innerHTML = posts.map(p=>`
      <div class="post">
        <div class="meta">${escapeHtml(p.author)} · ${new Date(p.createdAt).toLocaleString()}</div>
        <div>${escapeHtml(p.text)}</div>
        ${isAdmin()?`<div class="actions"><button class="btn small danger" onclick="window.Nova.deletePost('${p.id}')">${window.t("admin.deletePost")}</button></div>`:""}
      </div>`).join("") || `<p style="color:var(--muted);">${window.t("community.desc")}</p>`;
  }

  function renderPlayZone(){
    const el = document.getElementById("playZone");
    if(!el) return;
    if(!currentUser){
      el.innerHTML = `<div class="card" style="text-align:center;"><p data-i18n="play.needLogin">${window.t("play.needLogin")}</p><button class="btn ripple" onclick="openAuth('login')" data-i18n="nav.login">${window.t("nav.login")}</button></div>`;
      return;
    }
    const scoreKey = "novasite_score_" + currentUser.id;
    const score = parseInt(localStorage.getItem(scoreKey) || "0", 10);
    el.innerHTML = `
      <div class="card" style="text-align:center;">
        <h3 data-i18n="play.welcome">${window.t("play.welcome").replace("{name}", escapeHtml(currentUser.username))}</h3>
        <p style="color:var(--muted);" data-i18n="play.scoreLabel">${window.t("play.scoreLabel")}: <strong id="scoreVal">${score}</strong></p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:16px;">
          <button class="btn ripple" id="clickBtn" data-i18n="play.click">${window.t("play.click")}</button>
          <button class="btn secondary ripple" id="resetBtn" data-i18n="play.reset">${window.t("play.reset")}</button>
        </div>
        <p style="color:var(--muted);font-size:12px;margin-top:16px;" data-i18n="play.hint">${window.t("play.hint")}</p>
      </div>`;
    const clickBtn = document.getElementById("clickBtn");
    const scoreVal = document.getElementById("scoreVal");
    clickBtn.onclick = ()=>{
      let s = parseInt(localStorage.getItem(scoreKey) || "0", 10) + 1;
      localStorage.setItem(scoreKey, s);
      scoreVal.textContent = s;
      toast("+1", "success");
    };
    document.getElementById("resetBtn").onclick = ()=>{
      localStorage.setItem(scoreKey, "0");
      scoreVal.textContent = "0";
      toast(window.t("play.resetDone"), "info");
    };
  }
  function handlePlay(){
    if(!currentUser){
      openAuth("register");
      return;
    }
    showSection("play");
  }
  // ---------- Sections ----------
  const GAMES = [
    { id: "cs2", name: "Counter-Strike 2" },
    { id: "dota2", name: "Dota 2" },
    { id: "valorant", name: "Valorant" },
    { id: "pubg", name: "PUBG" },
    { id: "lol", name: "League of Legends" }
  ];
  const TOURNAMENTS_BY_GAME = {
    cs2: [
      { id: "cs_major", title: "PGL Major Copenhagen", prize: "$1,250,000", date: "2026-03-17", status: "completed", winner: "NaVi", score: "2:1 vs FaZe", teams: ["NaVi","FaZe","G2","Vitality"] },
      { id: "cs_iem", title: "IEM Katowice", prize: "$1,000,000", date: "2026-12-05", status: "live", teams: ["NaVi","FaZe","G2","MOUZ"] },
      { id: "cs_blast", title: "BLAST Premier Fall", prize: "$425,000", date: "2026-12-20", status: "upcoming", teams: ["NaVi","FaZe","G2","Vitality"] }
    ],
    dota2: [
      { id: "dota_ti", title: "The International", prize: "$2,500,000", date: "2026-08-15", status: "completed", winner: "Team Spirit", score: "3:1 vs Gaimin", teams: ["Team Spirit","Gaimin Gladiators","Liquid","BB"] },
      { id: "dota_esl", title: "ESL One Berlin", prize: "$500,000", date: "2026-12-10", status: "live", teams: ["Spirit","Liquid","Gaimin","Tundra"] },
      { id: "dota_dream", title: "DreamLeague S22", prize: "$1,000,000", date: "2026-12-28", status: "upcoming", teams: ["Spirit","Liquid","Gaimin","Tundra"] }
    ],
    valorant: [
      { id: "val_masters", title: "VCT Masters Madrid", prize: "$500,000", date: "2026-03-14", status: "completed", winner: "Sentinels", score: "3:2 vs Paper Rex", teams: ["Sentinels","Paper Rex","Fnatic","LOUD"] },
      { id: "val_champions", title: "Champions Seoul", prize: "$1,000,000", date: "2026-12-12", status: "upcoming", teams: ["Sentinels","Fnatic","Gen.G","DRX"] }
    ],
    pubg: [
      { id: "pubg_pgc", title: "PGC Grand Finals", prize: "$2,000,000", date: "2026-11-20", status: "completed", winner: "Gen.G", score: "18 kills", teams: ["Gen.G","FaZe","NaVi","TSM"] },
      { id: "pubg_pgs", title: "PGS Series 3", prize: "$500,000", date: "2026-12-18", status: "upcoming", teams: ["Gen.G","FaZe","NaVi","TSM"] }
    ],
    lol: [
      { id: "lol_worlds", title: "Worlds Championship", prize: "$2,225,000", date: "2026-10-05", status: "completed", winner: "T1", score: "3:2 vs BLG", teams: ["T1","Gen.G","BLG","G2"] },
      { id: "lol_msi", title: "Mid-Season Invitational", prize: "$500,000", date: "2026-12-22", status: "upcoming", teams: ["T1","Gen.G","BLG","G2"] }
    ]
  };
  let tournamentFilter = "all"; // all | upcoming | completed
  const TEAMS_BY_GAME = {
    cs2: [
      { name:"NaVi", region:"CIS", wins:42, losses:8, rating:1850 },
      { name:"FaZe", region:"EU", wins:38, losses:12, rating:1780 },
      { name:"G2", region:"EU", wins:35, losses:15, rating:1720 },
      { name:"Vitality", region:"EU", wins:33, losses:14, rating:1700 }
    ],
    dota2: [
      { name:"Team Spirit", region:"CIS", wins:40, losses:6, rating:1900 },
      { name:"Gaimin Gladiators", region:"EU", wins:37, losses:9, rating:1820 },
      { name:"Liquid", region:"EU", wins:34, losses:12, rating:1760 },
      { name:"BB", region:"CN", wins:30, losses:15, rating:1680 }
    ],
    valorant: [
      { name:"Sentinels", region:"NA", wins:36, losses:10, rating:1800 },
      { name:"Paper Rex", region:"APAC", wins:34, losses:12, rating:1750 },
      { name:"Fnatic", region:"EU", wins:32, losses:13, rating:1720 },
      { name:"LOUD", region:"BR", wins:29, losses:16, rating:1650 }
    ],
    pubg: [
      { name:"Gen.G", region:"KR", wins:28, losses:10, rating:1700 },
      { name:"FaZe", region:"EU", wins:25, losses:12, rating:1650 },
      { name:"NaVi", region:"CIS", wins:22, losses:14, rating:1600 }
    ],
    lol: [
      { name:"T1", region:"KR", wins:45, losses:5, rating:1950 },
      { name:"Gen.G", region:"KR", wins:42, losses:8, rating:1880 },
      { name:"BLG", region:"CN", wins:39, losses:11, rating:1820 },
      { name:"G2", region:"EU", wins:36, losses:14, rating:1760 }
    ]
  };
  let selectedGame = "cs2";
  const STREAMS = [
    { id: "s1", title: "Стрим: Dota 2 ranked", host: "ProGamer", viewers: 1240 },
    { id: "s2", title: "Minecraft build", host: "BuilderX", viewers: 560 },
    { id: "s3", title: "Valorant highlights", host: "AceShot", viewers: 890 }
  ];
  function joinedTournaments(){ return JSON.parse(localStorage.getItem("novasite_joined") || "[]"); }
  function saveJoined(list){ localStorage.setItem("novasite_joined", JSON.stringify(list)); }
  function renderGameTabs(){
    const el = document.getElementById("gameTabs"); if(!el) return;
    el.innerHTML = GAMES.map(g=>`
      <button class="btn small ${g.id===selectedGame?"":"secondary"}" onclick="window.Nova.selectGame('${g.id}')">${escapeHtml(g.name)}</button>`).join("");
  }
  function renderTournamentFilters(){
    const el = document.getElementById("tournamentFilters"); if(!el) return;
    const opts = [["all","Все"],["upcoming","Предстоящие"],["live","Идёт сейчас"],["completed","Завершённые"]];
    el.innerHTML = opts.map(([k,l])=>`<button class="btn small ${k===tournamentFilter?"":"secondary"}" onclick="window.Nova.setTournamentFilter('${k}')">${l}</button>`).join("");
  }
  function statusBadge(s){
    if(s==="live") return `<span class="badge-role admin" style="animation:pulse 1.2s infinite;">🔴 LIVE</span>`;
    if(s==="completed") return `<span class="badge-role" style="background:rgba(16,185,129,.2);color:#10b981;">✅ Завершён</span>`;
    return `<span class="badge-role user">⏳ Скоро</span>`;
  }
  function renderTournaments(){
    const el = document.getElementById("tournamentsList"); if(!el) return;
    const list = (TOURNAMENTS_BY_GAME[selectedGame] || []).filter(t=> tournamentFilter==="all" || t.status===tournamentFilter);
    el.innerHTML = list.map(t=>`
      <div class="card" style="position:relative;">
        <div style="position:absolute;top:12px;right:12px;">${statusBadge(t.status)}</div>
        <div class="icon">🏆</div>
        <h3>${escapeHtml(t.title)}</h3>
        <p style="color:var(--muted);font-size:13px;">Приз: ${escapeHtml(t.prize)} · ${escapeHtml(t.date)}</p>
        <p style="color:var(--muted);font-size:12px;margin:6px 0;">Команды: ${t.teams.map(escapeHtml).join(", ")}</p>
        ${t.status==="completed" ? `<p style="color:var(--success);font-size:13px;margin:6px 0;">🏆 Победитель: <strong>${escapeHtml(t.winner)}</strong> · ${escapeHtml(t.score)}</p>` : ""}
        ${t.status==="live" ? `<button class="btn small" onclick="window.Nova.watchTournament('${t.id}')">▶ Смотреть</button>` : ""}
        ${t.status==="upcoming" ? `<button class="btn small secondary" onclick="window.Nova.notifyTournament('${t.id}')">🔔 Уведомить</button>` : ""}
      </div>`).join("") || `<p style="color:var(--muted);">Нет турниров в этой категории.</p>`;
    // teams table
    const tbody = document.getElementById("teamsBody");
    if(tbody){
      const teams = (TEAMS_BY_GAME[selectedGame] || []).slice().sort((a,b)=>b.rating-a.rating);
      tbody.innerHTML = teams.map((t,i)=>`
        <tr>
          <td>${i+1}. ${escapeHtml(t.name)}</td>
          <td>${escapeHtml(t.region)}</td>
          <td>${t.wins}</td>
          <td>${t.losses}</td>
          <td><strong>${t.rating}</strong></td>
        </tr>`).join("");
    }
    renderGameTabs();
    renderTournamentFilters();
  }
  let selectedNewsGame = "all";
  const GAME_NAMES = { all:"Все", cs2:"CS2", dota2:"Dota 2", valorant:"Valorant", pubg:"PUBG", lol:"LoL", general:"Общее" };
  const GAME_COLORS = { cs2:"linear-gradient(135deg,#f97316,#dc2626)", dota2:"linear-gradient(135deg,#ef4444,#7c3aed)", valorant:"linear-gradient(135deg,#ec4899,#8b5cf6)", pubg:"linear-gradient(135deg,#f59e0b,#10b981)", lol:"linear-gradient(135deg,#3b82f6,#06b6d4)", general:"linear-gradient(135deg,#6366f1,#22d3ee)" };
  function gameImage(game){
    // Реальные фото через picsum.photos (стабильные по seed). При отсутствии интернета — SVG-fallback через onerror.
    return "https://picsum.photos/seed/" + encodeURIComponent(game + "game") + "/400/120";
  }
  function gameImageFallback(game){
    const colors = { cs2:["#f97316","#dc2626"], dota2:["#ef4444","#7c3aed"], valorant:["#ec4899","#8b5cf6"], pubg:["#f59e0b","#10b981"], lol:["#3b82f6","#06b6d4"], general:["#6366f1","#22d3ee"] };
    const c = colors[game] || colors.general;
    const icon = GAME_ICONS[game] || "📰";
    const name = (GAME_NAMES[game]||"").toUpperCase();
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='120'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0%' stop-color='${c[0]}'/><stop offset='100%' stop-color='${c[1]}'/></linearGradient></defs><rect width='400' height='120' fill='url(#g)'/><text x='200' y='55' font-size='40' text-anchor='middle' fill='white' opacity='0.9'>${icon}</text><text x='200' y='95' font-size='16' text-anchor='middle' fill='white' opacity='0.8' font-family='sans-serif'>${name}</text></svg>`;
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }
  window.gameImageFallback = gameImageFallback;
  const GAME_ICONS = { cs2:"🔫", dota2:"⚔️", valorant:"🎯", pubg:"🪂", lol:"🏆", general:"📰" };
  const expandedNews = new Set();
  function renderNewsFilters(){
    const el = document.getElementById("newsFilters"); if(!el) return;
    el.innerHTML = Object.keys(GAME_NAMES).map(k=>`<button class="btn small ${k===selectedNewsGame?"":"secondary"}" onclick="window.Nova.selectNewsGame('${k}')">${GAME_NAMES[k]}</button>`).join("");
  }
  function toggleNews(id){
    if(expandedNews.has(id)) expandedNews.delete(id); else expandedNews.add(id);
    renderNews();
  }
  function renderNews(){
    const el = document.getElementById("newsList"); if(!el) return;
    let posts = DB.posts;
    if(selectedNewsGame !== "all") posts = posts.filter(p=> (p.game||"general") === selectedNewsGame);
    el.innerHTML = posts.map(p=>{
      const id = p.id;
      const expanded = expandedNews.has(id);
      const title = p.title || (p.text.slice(0,60) + "...");
      const preview = p.text.slice(0,180) + (p.text.length>180 ? "…" : "");
      const game = p.game || "general";
      return `
      <div class="post" style="overflow:hidden;">
        <div class="meta"><span class="badge-role user" style="margin-right:6px;">${escapeHtml(GAME_NAMES[game])}</span> ${escapeHtml(p.author)} · ${new Date(p.createdAt).toLocaleString()}</div>
        <h3 style="margin:6px 0 10px;font-size:18px;font-weight:800;color:var(--primary);">${escapeHtml(title)}</h3>
        <div style="color:var(--text);font-size:14px;line-height:1.7;">${escapeHtml(expanded ? p.text : preview)}</div>
        ${p.text.length>180 ? `<button class="btn small secondary" style="margin-top:10px;" onclick="window.Nova.toggleNews('${id}')">${expanded ? "Свернуть" : "Читать далее"}</button>` : ""}
      </div>`;
    }).join("") || `<p style="color:var(--muted);">Новостей нет.</p>`;
    const form = document.getElementById("newsAdminForm");
    if(form) form.style.display = isAdmin() ? "block" : "none";
    renderNewsFilters();
  }
  function selectNewsGame(g){ selectedNewsGame = g; renderNews(); }
  function renderClans(){
    const el = document.getElementById("clansList"); if(!el) return;
    const clans = JSON.parse(localStorage.getItem("novasite_clans") || "[]");
    el.innerHTML = clans.map(c=>`
      <div class="card">
        <div class="icon">⚔️</div>
        <h3>${escapeHtml(c.name)}</h3>
        <p style="color:var(--muted);font-size:13px;">Лидер: ${escapeHtml(c.leader)}</p>
        <p style="color:var(--muted);font-size:13px;">Участников: ${c.members}</p>
      </div>`).join("") || `<p style="color:var(--muted);">${window.t("community.desc")}</p>`;
  }
  function renderStreams(){
    const el = document.getElementById("streamsList"); if(!el) return;
    el.innerHTML = STREAMS.map(s=>`
      <div class="card">
        <div class="icon">📡</div>
        <h3>${escapeHtml(s.title)}</h3>
        <p style="color:var(--muted);font-size:13px;">Ведущий: ${escapeHtml(s.host)}</p>
        <p style="color:var(--muted);font-size:13px;">Зрителей: ${s.viewers}</p>
        <button class="btn small secondary" onclick="toast('Подключение к стриму...','info')">Смотреть</button>
      </div>`).join("");
  }
  function renderAchievements(){
    const el = document.getElementById("achievementsList"); if(!el) return;
    const mins = parseInt(localStorage.getItem("novasite_watch_minutes")||"0",10);
    const views = parseInt(localStorage.getItem("novasite_views")||"0",10);
    const notifies = parseInt(localStorage.getItem("novasite_notifies")||"0",10);
    const score = currentUser ? parseInt(localStorage.getItem("novasite_score_"+currentUser.id)||"0",10) : 0;
    const clans = JSON.parse(localStorage.getItem("novasite_clans")||"[]");
    const joined = joinedTournaments();
    const badges = [
      { id: "reg", name: "Новичок", desc: "Зарегистрироваться", check: ()=>!!currentUser },
      { id: "clicker10", name: "Кликер", desc: "Набрать 10 очков в кликере", check: ()=> currentUser && score >= 10 },
      { id: "clicker100", name: "Маньяк кликов", desc: "Набрать 100 очков в кликере", check: ()=> currentUser && score >= 100 },
      { id: "tour", name: "Боец", desc: "Вступить в турнир", check: ()=> joined.length > 0 },
      { id: "tour3", name: "Ветеран турниров", desc: "Подписаться на 3 турнира", check: ()=> notifies >= 3 },
      { id: "viewer", name: "Зритель", desc: "Посмотреть 1 трансляцию", check: ()=> views >= 1 },
      { id: "fan", name: "Фанат", desc: "Посмотреть 5 трансляций", check: ()=> views >= 5 },
      { id: "watch100", name: "100 минут", desc: "Набрать 100 минут просмотра", check: ()=> mins >= 100 },
      { id: "clan", name: "Клановец", desc: "Создать клан", check: ()=> clans.some(c=>c.leader=== (currentUser?currentUser.username:"")) },
      { id: "social", name: "Социальный", desc: "Зарегистрироваться и войти", check: ()=>!!currentUser },
      { id: "night", name: "Ночной геймер", desc: "Зайти после 22:00", check: ()=> new Date().getHours() >= 22 },
      { id: "collector", name: "Коллекционер", desc: "Разблокировать 5 достижений", check: ()=> true },
      { id: "admin", name: "Модератор", desc: "Получить права модератора", check: ()=> currentUser && (currentUser.role==="admin" || currentUser.role==="creator") }
    ];
    const _cb = badges.find(b=>b.id==="collector");
    if(_cb) _cb.check = ()=> badges.filter(b=>b.id!=="collector" && b.check()).length >= 5;
    el.innerHTML = badges.map(b=>`
      <div class="card" style="text-align:center;opacity:${b.check()?"1":".5"};">
        <div class="icon">${b.check()?"🏅":"🔒"}</div>
        <h3>${escapeHtml(b.name)}</h3>
        <p style="color:var(--muted);font-size:13px;">${escapeHtml(b.desc)}</p>
        <span class="badge-role ${b.check()?"admin":"user"}">${b.check()?"Получено":"Заблокировано"}</span>
      </div>`).join("");
  }
  function selectGame(id){ selectedGame = id; renderTournaments(); }
  function setTournamentFilter(f){ tournamentFilter = f; renderTournaments(); }
  function watchTournament(id){
    const mins = parseInt(localStorage.getItem("novasite_watch_minutes")||"0",10) + 10;
    localStorage.setItem("novasite_watch_minutes", mins);
    const views = parseInt(localStorage.getItem("novasite_views")||"0",10) + 1;
    localStorage.setItem("novasite_views", views);
    toast("Подключение к стриму турнира... (+10 мин просмотра)", "info");
    renderAchievements();
  }
  function notifyTournament(id){
    const n = parseInt(localStorage.getItem("novasite_notifies")||"0",10) + 1;
    localStorage.setItem("novasite_notifies", n);
    toast("Вы подписаны на уведомления", "success");
    renderAchievements();
  }
  function joinTournament(id){
    const joined = joinedTournaments();
    if(joined.includes(id)) return;
    joined.push(id);
    saveJoined(joined);
    toast("Вы вступили в турнир!", "success");
    renderTournaments();
    renderAchievements();
  }
  function createClan(){
    if(!currentUser){ openAuth("login"); return; }
    const name = prompt("Название клана:");
    if(!name) return;
    const clans = JSON.parse(localStorage.getItem("novasite_clans") || "[]");
    clans.push({ name: sanitize(name), leader: currentUser.username, members: 1 });
    localStorage.setItem("novasite_clans", JSON.stringify(clans));
    toast("Клан создан!", "success");
    renderClans();
    renderAchievements();
  }

  function showSection(id){
    document.querySelectorAll(".section-block").forEach(s=>s.classList.remove("active"));
    if(id==="home" || id==="features"){
      window.scrollTo({top:0, behavior:"smooth"});
      return;
    }
    const el = document.getElementById(id);
    if(el){ el.classList.add("active"); el.scrollIntoView({behavior:"smooth", block:"start"}); }
    if(id==="tournaments") renderTournaments();
    if(id==="news") renderNews();
    if(id==="clans") renderClans();
    if(id==="streams") renderStreams();
    if(id==="achievements") renderAchievements();
    if(id==="play") renderPlayZone();
    if(id==="community") renderStats();
    if(id==="admin") renderAdmin();
  }
  window.showSection = showSection;
  function renderAll(){
    applyTheme();
    applyLang();
    renderNav();
    renderStats();
    // keep sections hidden by default
  }

  // ---------- Auth modal ----------
  let authMode = "login";
  function openAuth(mode){
    authMode = mode;
    const bd = document.getElementById("authModal");
    bd.classList.add("open");
    updateAuthModal();
  }
  function closeAuth(){ document.getElementById("authModal").classList.remove("open"); }
  function updateAuthModal(){
    const isLogin = authMode === "login";
    document.getElementById("authTitle").textContent = window.t(isLogin?"auth.loginTitle":"auth.registerTitle");
    document.getElementById("authSubmit").textContent = window.t(isLogin?"auth.loginBtn":"auth.registerBtn");
    document.getElementById("authSwitch").textContent = window.t(isLogin?"auth.switchToRegister":"auth.switchToLogin");
    document.getElementById("emailGroup").style.display = isLogin ? "none" : "block";
    document.getElementById("authError").textContent = "";
  }
  async function submitAuth(){
    const username = document.getElementById("authUsername").value;
    const password = document.getElementById("authPassword").value;
    const email = document.getElementById("authEmail").value;
    const err = document.getElementById("authError");
    err.textContent = "";
    try {
      if(authMode==="login"){
        const u = await login(username, password);
        toast(window.t("auth.success.loggedIn"), "success");
        closeAuth();
        renderAll();
      } else {
        await register(username, email, password);
        toast(window.t("auth.success.registered"), "success");
        // auto login
        await login(username, password);
        closeAuth();
        renderAll();
      }
    } catch(e){
      const code = e.message;
      const msg = window.t("auth.errors."+code) || code;
      err.textContent = msg;
    }
  }

  // ---------- Scroll reveal ----------
  function initReveal(){
    const io = new IntersectionObserver(entries=>{
      entries.forEach(en=>{ if(en.isIntersecting) en.target.classList.add("visible"); });
    }, {threshold:.15});
    document.querySelectorAll(".reveal").forEach(el=>io.observe(el));
  }

  // ---------- Init ----------
  async function init(){
    await seedCreator();
    seedPosts();
    restoreSession();
    applyTheme();
    applyLang();
    renderAll();
    initReveal();

    // theme toggle
    document.getElementById("themeToggle").onclick = toggleTheme;
    // lang select
    document.getElementById("langSelect").onchange = (e)=>changeLang(e.target.value);
    // auth modal
    document.getElementById("authSwitch").onclick = ()=>{ authMode = authMode==="login"?"register":"login"; updateAuthModal(); };
    document.getElementById("authSubmit").onclick = submitAuth;
    document.getElementById("authClose").onclick = closeAuth;
    document.getElementById("authModal").addEventListener("click", (e)=>{ if(e.target.id==="authModal") closeAuth(); });

    // mobile menu
    const mb = document.getElementById("mobileMenuBtn");
    if(mb) mb.onclick = ()=> document.getElementById("mobileMenu").classList.toggle("open");
    // sections
    const ccb = document.getElementById("createClanBtn");
    if(ccb) ccb.onclick = createClan;
    const nab = document.getElementById("newsAddBtn");
    if(nab) nab.onclick = ()=>{ const v = document.getElementById("newsInput").value; addPost(v, selectedNewsGame==="all"?"general":selectedNewsGame); document.getElementById("newsInput").value=""; };
    // refresh news list when posts change already via renderAll

    // smooth scroll for hash links
    document.addEventListener("click", (e)=>{
      const a = e.target.closest('a[href^="#"]');
      if(a){ e.preventDefault(); const id = a.getAttribute("href").slice(1); const el = document.getElementById(id); if(el) el.scrollIntoView({behavior:"smooth"}); }
    });
  }

  // Expose for inline handlers
  window.Nova = { makeAdmin, revokeAdmin, deleteUser, deletePost, joinTournament, selectGame, setTournamentFilter, watchTournament, notifyTournament, selectNewsGame, toggleNews };
  window.openAuth = openAuth;
  window.handlePlay = handlePlay;
  window.createClan = createClan;
  window.showSection = showSection;

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
