// i18n.js — переводы интерфейса (ru / en / kz) — GameArena
window.I18N = {
  ru: {
    brand: "GameArena",
    nav: { home: "Главная", features: "Разделы", community: "Сообщество", play: "Игровая зона", admin: "Админ-панель", login: "Войти", register: "Регистрация", logout: "Выйти", profile: "Профиль" },
    hero: {
      title: "Игровой портал для настоящих геймеров",
      subtitle: "Новости, турниры, кланы и сообщество — всё в одном месте. Тёмная тема, 3 языка, защита аккаунтов.",
      cta1: "Играть", cta2: "Узнать больше",
      badge: "v1.0 — игровой релиз"
    },
    features: {
      title: "Разделы портала",
      t1: "Турниры", d1: "Участвуйте в соревнованиях и поднимайтесь в рейтинге.",
      t2: "Новости игр", d2: "Свежие релизы, патчи и обзоры.",
      t3: "Кланы и команды", d3: "Создавайте кланы, приглашайте друзей.",
      t4: "Стримы", d4: "Смотрите и ведите прямые трансляции.",
      t5: "Достижения", d5: "Зарабатывайте бейджи и трофеи.",
      t6: "Сообщество", d6: "Форум, чаты и обсуждения."
    },
    community: { title: "Сообщество", desc: "Зарегистрируйтесь, чтобы стать частью GameArena.", users: "Игроков", admins: "Модераторов" },
    sections: {
      tournamentsTitle: "Турниры", tournamentsSub: "Участвуйте в соревнованиях и поднимайтесь в рейтинге.",
      tournamentsListTitle: "Турниры", teamsTitle: "Команды и статистика",
      teamName: "Команда", teamRegion: "Регион", teamWins: "Победы", teamLosses: "Поражения", teamRating: "Рейтинг",
      newsTitle: "Новости игр", newsSub: "Свежие релизы, патчи и обзоры.",
      clansTitle: "Кланы и команды", clansSub: "Создавайте кланы, приглашайте друзей.",
      createClan: "Создать клан",
      streamsTitle: "Стримы", streamsSub: "Смотрите и ведите прямые трансляции.",
      achievementsTitle: "Достижения", achievementsSub: "Зарабатывайте бейджи и трофеи."
    },
    play: { title: "Игровая зона", desc: "Доступно только авторизованным игрокам.", needLogin: "Войдите или зарегистрируйтесь, чтобы играть.", welcome: "Добро пожаловать, {name}!", scoreLabel: "Ваш счёт", click: "Клик!", reset: "Сбросить", hint: "Кликайте по кнопке, чтобы набирать очки. Рекорд сохраняется.", resetDone: "Счёт сброшен" },
    auth: {
      loginTitle: "Вход", registerTitle: "Регистрация",
      username: "Никнейм", email: "Email", password: "Пароль",
      loginBtn: "Войти", registerBtn: "Зарегистрироваться",
      switchToRegister: "Нет аккаунта? Зарегистрируйтесь",
      switchToLogin: "Уже есть аккаунт? Войдите",
      creatorHint: "Создатель портала: логин creator / пароль Creator#2026",
      errors: {
        required: "Заполните все поля",
        invalidEmail: "Некорректный email",
        weakPassword: "Пароль должен быть не короче 8 символов и содержать букву и цифру",
        userExists: "Пользователь уже существует",
        badCreds: "Неверный логин или пароль",
        locked: "Слишком много попыток. Подождите 30 секунд.",
        notAdmin: "Нет прав модератора"
      },
      success: { registered: "Регистрация успешна", loggedIn: "Вы вошли" }
    },
    admin: {
      title: "Панель модератора", onlyAdmins: "Доступ только для модераторов.",
      usersTitle: "Игроки", role: "Роль", makeAdmin: "Сделать модератором", revokeAdmin: "Снять права", deleteUser: "Удалить",
      stats: "Статистика", totalUsers: "Всего игроков", totalAdmins: "Модераторов", creator: "Создатель",
      contentTitle: "Управление контентом", addPost: "Добавить новость", postPlaceholder: "Текст новости...", deletePost: "Удалить",
      logsTitle: "Журнал безопасности", clearLogs: "Очистить"
    },
    footer: "© 2026 GameArena. Все права защищены.",
    toast: { themeChanged: "Тема изменена", langChanged: "Язык изменён", adminGranted: "Права модератора выданы", adminRevoked: "Права сняты", userDeleted: "Игрок удалён", postAdded: "Новость добавлена", postDeleted: "Новость удалена", loggedOut: "Вы вышли" }
  },
  en: {
    brand: "GameArena",
    nav: { home: "Home", features: "Sections", community: "Community", play: "Play zone", admin: "Mod Panel", login: "Sign in", register: "Sign up", logout: "Sign out", profile: "Profile" },
    hero: {
      title: "Gaming portal for real gamers",
      subtitle: "News, tournaments, clans and community — all in one place. Dark theme, 3 languages, account protection.",
      cta1: "Play", cta2: "Learn more",
      badge: "v1.0 — gaming release"
    },
    features: {
      title: "Portal sections",
      t1: "Tournaments", d1: "Compete in events and climb the leaderboard.",
      t2: "Game news", d2: "Latest releases, patches and reviews.",
      t3: "Clans & teams", d3: "Create clans and invite friends.",
      t4: "Streams", d4: "Watch and host live streams.",
      t5: "Achievements", d5: "Earn badges and trophies.",
      t6: "Community", d6: "Forum, chats and discussions."
    },
    community: { title: "Community", desc: "Register to become part of GameArena.", users: "Players", admins: "Moderators" },
    sections: {
      tournamentsTitle: "Tournaments", tournamentsSub: "Compete in events and climb the leaderboard.",
      tournamentsListTitle: "Tournaments", teamsTitle: "Teams & statistics",
      teamName: "Team", teamRegion: "Region", teamWins: "Wins", teamLosses: "Losses", teamRating: "Rating",
      newsTitle: "Game news", newsSub: "Latest releases, patches and reviews.",
      clansTitle: "Clans & teams", clansSub: "Create clans and invite friends.",
      createClan: "Create clan",
      streamsTitle: "Streams", streamsSub: "Watch and host live streams.",
      achievementsTitle: "Achievements", achievementsSub: "Earn badges and trophies."
    },
    play: { title: "Play zone", desc: "Available only to authorized players.", needLogin: "Sign in or sign up to play.", welcome: "Welcome, {name}!", scoreLabel: "Your score", click: "Click!", reset: "Reset", hint: "Click the button to score points. Record is saved.", resetDone: "Score reset" },
    auth: {
      loginTitle: "Sign in", registerTitle: "Sign up",
      username: "Nickname", email: "Email", password: "Password",
      loginBtn: "Sign in", registerBtn: "Sign up",
      switchToRegister: "No account? Sign up",
      switchToLogin: "Already have an account? Sign in",
      creatorHint: "Portal creator: login creator / password Creator#2026",
      errors: {
        required: "Fill in all fields",
        invalidEmail: "Invalid email",
        weakPassword: "Password must be at least 8 chars and contain a letter and a digit",
        userExists: "User already exists",
        badCreds: "Invalid login or password",
        locked: "Too many attempts. Wait 30 seconds.",
        notAdmin: "No moderator rights"
      },
      success: { registered: "Registration successful", loggedIn: "You are signed in" }
    },
    admin: {
      title: "Moderator Panel", onlyAdmins: "Access for moderators only.",
      usersTitle: "Players", role: "Role", makeAdmin: "Make moderator", revokeAdmin: "Revoke rights", deleteUser: "Delete",
      stats: "Statistics", totalUsers: "Total players", totalAdmins: "Moderators", creator: "Creator",
      contentTitle: "Content management", addPost: "Add news", postPlaceholder: "News text...", deletePost: "Delete",
      logsTitle: "Security log", clearLogs: "Clear"
    },
    footer: "© 2026 GameArena. All rights reserved.",
    toast: { themeChanged: "Theme changed", langChanged: "Language changed", adminGranted: "Moderator rights granted", adminRevoked: "Rights revoked", userDeleted: "Player deleted", postAdded: "News added", postDeleted: "News deleted", loggedOut: "You signed out" }
  },
  kz: {
    brand: "GameArena",
    nav: { home: "Басты бет", features: "Бөлімдер", community: "Қауымдастық", play: "Ойын аймағы", admin: "Модератор панелі", login: "Кіру", register: "Тіркелу", logout: "Шығу", profile: "Профиль" },
    hero: {
      title: "Нағыз геймерлерге арналған ойын порталы",
      subtitle: "Жаңалықтар, турнирлер, кландар және қауымдастық — бәрі бір жерде. Қараңғы тақырып, 3 тіл, аккаунт қорғанысы.",
      cta1: "Ойнау", cta2: "Көбірек білу",
      badge: "v1.0 — ойын шығарылымы"
    },
    features: {
      title: "Портал бөлімдері",
      t1: "Турнирлер", d1: "Жарыстарға қатысып, рейтингте көтеріліңіз.",
      t2: "Ойын жаңалықтары", d2: "Соңғы шығарылымдар, патчтар мен шолулар.",
      t3: "Кландар мен командалар", d3: "Клан құрып, достарыңызды шақырыңыз.",
      t4: "Стримдер", d4: "Тікелей эфирлерді көріңіз және жүргізіңіз.",
      t5: "Жетістіктер", d5: "Бейджтер мен трофейлер жинаңыз.",
      t6: "Қауымдастық", d6: "Форум, чаттар және талқылаулар."
    },
    community: { title: "Қауымдастық", desc: "GameArena бөлігі болу үшін тіркеліңіз.", users: "Ойыншылар", admins: "Модераторлар" },
    sections: {
      tournamentsTitle: "Турнирлер", tournamentsSub: "Жарыстарға қатысып, рейтингте көтеріліңіз.",
      tournamentsListTitle: "Турнирлер", teamsTitle: "Командалар мен статистика",
      teamName: "Команда", teamRegion: "Аймақ", teamWins: "Жеңістер", teamLosses: "Жеңілістер", teamRating: "Рейтинг",
      newsTitle: "Ойын жаңалықтары", newsSub: "Соңғы шығарылымдар, патчтар мен шолулар.",
      clansTitle: "Кландар мен командалар", clansSub: "Клан құрып, достарыңызды шақырыңыз.",
      createClan: "Клан құру",
      streamsTitle: "Стримдер", streamsSub: "Тікелей эфирлерді көріңіз және жүргізіңіз.",
      achievementsTitle: "Жетістіктер", achievementsSub: "Бейджтер мен трофейлер жинаңыз."
    },
    play: { title: "Ойын аймағы", desc: "Тек авторизацияланған ойыншыларға қолжетімді.", needLogin: "Ойнау үшін кіріңіз немесе тіркеліңіз.", welcome: "Қош келдіңіз, {name}!", scoreLabel: "Сіздің ұпайыңыз", click: "Басу!", reset: "Тазалау", hint: "Ұпай жинау үшін батырманы басыңыз. Рекорд сақталады.", resetDone: "Ұпай тазаланды" },
    auth: {
      loginTitle: "Кіру", registerTitle: "Тіркелу",
      username: "Никнейм", email: "Email", password: "Құпиясөз",
      loginBtn: "Кіру", registerBtn: "Тіркелу",
      switchToRegister: "Аккаунт жоқ па? Тіркеліңіз",
      switchToLogin: "Аккаунт бар ма? Кіріңіз",
      creatorHint: "Портал құрастырушысы: логин creator / құпиясөз Creator#2026",
      errors: {
        required: "Барлық өрістерді толтырыңыз",
        invalidEmail: "Дұрыс емес email",
        weakPassword: "Құпиясөз кемінде 8 таңба және әріп пен сан болуы керек",
        userExists: "Пайдаланушы бұрыннан бар",
        badCreds: "Логин немесе құпиясөз қате",
        locked: "Тым көп әрекет. 30 секунд күтіңіз.",
        notAdmin: "Модератор құқығы жоқ"
      },
      success: { registered: "Тіркелу сәтті", loggedIn: "Сіз кірдіңіз" }
    },
    admin: {
      title: "Модератор панелі", onlyAdmins: "Тек модераторларға арналған.",
      usersTitle: "Ойыншылар", role: "Рөл", makeAdmin: "Модератор ету", revokeAdmin: "Құқықты алу", deleteUser: "Жою",
      stats: "Статистика", totalUsers: "Барлық ойыншылар", totalAdmins: "Модераторлар", creator: "Құрастырушы",
      contentTitle: "Мазмұнды басқару", addPost: "Жаңалық қосу", postPlaceholder: "Жаңалық мәтіні...", deletePost: "Жою",
      logsTitle: "Қауіпсіздік журналы", clearLogs: "Тазалау"
    },
    footer: "© 2026 GameArena. Барлық құқықтар қорғалған.",
    toast: { themeChanged: "Тақырып өзгертілді", langChanged: "Тіл өзгертілді", adminGranted: "Модератор құқығы берілді", adminRevoked: "Құқық алынды", userDeleted: "Ойыншы жойылды", postAdded: "Жаңалық қосылды", postDeleted: "Жаңалық жойылды", loggedOut: "Сіз шықтыңыз" }
  }
};
window.t = (key) => {
  const lang = localStorage.getItem("lang") || "ru";
  const dict = window.I18N[lang] || window.I18N.ru;
  return key.split(".").reduce((o, k) => (o && o[k] != null ? o[k] : key), dict);
};
window.getLang = () => localStorage.getItem("lang") || "ru";
window.setLang = (l) => { localStorage.setItem("lang", l); };
