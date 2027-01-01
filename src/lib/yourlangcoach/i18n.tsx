import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { tppEn, tppHe, tppRu } from "@/lib/yourlangcoach/tppTranslations";
import { homeEn, homeHe, homeRu } from "@/lib/yourlangcoach/homeTranslations";

export type YlcLang = "en" | "he" | "ru";

export const YLC_LANGS: { code: YlcLang; label: string; flag: string; dir: "ltr" | "rtl" }[] = [
  { code: "en", label: "English", flag: "🇬🇧", dir: "ltr" },
  { code: "he", label: "עברית", flag: "🇮🇱", dir: "rtl" },
  { code: "ru", label: "Русский", flag: "🇷🇺", dir: "ltr" },
];

const STORAGE_KEY = "ylc-lang";

const en = {
  nav: {
    howItWorks: "How it works",
    features: "Features",
    pricing: "Pricing",
    download: "Download",
    android: "Android",
    ios: "iOS",
    themeDark: "Switch to dark theme",
    themeLight: "Switch to light theme",
    articles: "Articles",
  },
  hero: {
    titleA: "Yuston — ",
    titleB: "learn a language in a way that actually fits you",
    subtitle:
      "A language-learning app created by a language coach to help you build vocabulary, practice naturally, and become a stronger independent learner.",
    supporting:
      "Use AI-guided practice, spaced repetition, your own personal dictionary, and a flexible workbook to learn in a way that suits you best.",
    downloadAndroid: "Download for Android",
    downloadIphone: "Download for iPhone",
    shortLine: "Practice with guidance. Review with structure. Build your own system for learning.",
  },
  flex: {
    eyebrow: "Built for flexible self-learning",
    title: "Learn your way, not one rigid way",
    intro: "Yuston gives you tools to learn in the style that works for you:",
    bullets: [
      "practice with Yuston, your AI language coach",
      "save your own words and phrases",
      "review with spaced repetition",
      "upload materials into your workbook",
      "build better habits for independent learning",
    ],
  },
  how: {
    eyebrow: "How it works",
    title: "A simple system for steady progress",
    steps: [
      { title: "Practice with Yuston", description: "Get guided language practice, grammar help, and coaching that adapts to your level." },
      { title: "Build your personal dictionary", description: "Save words and phrases you actually want to remember, not random textbook lists." },
      { title: "Review with spaced repetition", description: "Strengthen memory over time with structured review, so words stay with you longer." },
      { title: "Use your workbook", description: "Keep your own learning materials in one place and return to them whenever you need." },
    ],
  },
  features: {
    eyebrow: "What makes Yuston different",
    title: "Designed by a language coach",
    items: [
      { title: "Coaching, not just answers", description: "Yuston helps you notice patterns, practice actively, and improve how you learn." },
      { title: "Flexible learning path", description: "Use the app for vocabulary, grammar, speaking, self-study, or all of them together." },
      { title: "Spaced repetition that reinforces memory", description: "Review timing is designed to help words come back before you forget them." },
      { title: "Your own content matters", description: "Your dictionary and workbook are built around the language you actually want to learn." },
      { title: "For ages 16 and up", description: "Simple, calm, focused experience without social pressure or user-to-user interaction." },
    ],
  },
  pricing: {
    eyebrow: "Pricing",
    title: "Start building your own language",
    subtitle: "Try Premium and get full access to AI practice and the Yuston tools.",
    bestValue: "Best value",
    fairUseBadge: "Subject to fair use",
    fairUseNote: "Voice usage is subject to fair use limits to maintain service quality.",
    getStarted: "Get started",
    cancelAnytime: "Cancel anytime in store",
    autoRenew: "Auto-renews until canceled",
    perMonth: "/ month",
    perYear: "/ year",
    plans: [
      { name: "Yuston Premium", tagline: "Full access to all core learning features. Includes 90 voice minutes per billing cycle." },
      { name: "Yuston Premium — Annual", tagline: "Best value. Works out to about $9 a month." },
      { name: "Yuston Voice", tagline: "Extended Voice for learners who want much more speaking practice. Includes 600 voice minutes per billing cycle." },
    ],
    smallPrint: "Subscriptions renew automatically until canceled. Manage or cancel through the store where you purchased your subscription.",
  },
  fhPromo: {
    badge: "Also from our team",
    title: "Want to see our other app, the family task hub?",
    text: "Meet Family Huddle — shared tasks, goals, and rewards that bring families and friends closer, together.",
    cta: "Check it out",
  },
  footer: {
    needHelp: "Need help? Contact:",
    terms: "Terms of Use",
    privacy: "Privacy Policy",
    refund: "Refund Policy",
    deleteAccount: "Delete Account",
    rights: "All rights reserved.",
  },
  home: homeEn,
  tpp: tppEn,
  invite: {
    eyebrow: "Invited by your teacher",
    codeLabel: "Your teacher code",
    teacherDocTitle: "Your free month of Yuston Premium",
    teacherTitle: "Your first month of Premium is on your teacher",
    teacherText: "Keep learning between lessons — download Yuston and enter your teacher code when you create your account.",
    downloadIphone: "Download for iPhone",
    downloadAndroid: "Download for Android",
    perks: [
      "1 month of Premium free",
      "Spaced repetition for everything you learn in your lessons",
      "A personal Workbook for notes, photos and PDFs",
      "AI practice while Premium is active",
    ],
    studentDocTitle: "Your teacher invited you | Yuston",
    studentTitleNamed: "{NAME} invites you to Yuston — your first 30 days of Premium are free.",
    studentTitle: "Your teacher invites you to Yuston — 30 days of Premium free.",
    studentText: "Download the app and keep practicing between lessons — words, materials and AI practice, all in one place.",
    copyCode: "Copy code",
    copied: "Copied",
    codeHint: "Enter this code when you sign up in the app if it isn't applied automatically.",
    googlePlay: "Get it on Google Play",
    appStore: "Download on the App Store",
  },
  discount: {
    docTitle: "Yuston: 30% off your first 2 months",
    eyebrow: "Your discount code",
    title: "30% off your first 2 months of Premium",
    text: "Download Yuston with the button below. The store shows you the discounted price before you pay.",
    codeLabel: "Your code",
    codeHint: "Already have Yuston? Settings → “Have a promo code?” → enter this code.",
    appStore: "Get the discount in the App Store",
    googlePlay: "Download on Google Play",
    storeNote: "For new subscribers only. On a phone, this link opens the store by itself.",
  },
  join: {
    back: "Back",
    eyebrow: "Teacher Partner Program",
    title: "Become a Teacher Partner",
    intro: "Lifetime Premium for you, one free month of Premium for every student. No payment, no commitment.",
    name: "Name",
    namePlaceholder: "Anna Cohen",
    email: "Email",
    emailPlaceholder: "you@example.com",
    languages: "What language(s) do you teach?",
    languagesPlaceholder: "Hebrew, English",
    format: "Teaching format",
    students: "Number of students",
    optional: "(optional)",
    select: "Select",
    submit: "Become a Teacher Partner",
    submitting: "Creating your link…",
    formats: ["Private", "Language school", "Online", "Other"],
    successTitle: "You're in! 🎉",
    successText: "Your Teacher Partner link is ready.",
    studentsGetA: "Your students get ",
    studentsGetB: "1 month of Premium free",
    youGetA: "You get ",
    youGetB: "Lifetime Premium free",
    linkLabel: "Your personal student link",
    saveTitle: "Save your personal student link",
    saveText: "Keep this link somewhere safe. You’ll use the same link whenever you invite a student.",
    copy: "Copy link",
    copied: "Copied",
    codeNoteA: "Students can also enter your code ",
    codeNoteB: " directly in the app.",
    whatsapp: "Share via WhatsApp",
    openIphone: "Open Yuston (iPhone)",
    openAndroid: "Open Yuston (Android)",
    messageLabel: "Message for your students",
    messageHint: "Copy this ready-made message and send it wherever you normally talk with your students.",
    copyMessage: "Copy message",
    whatsappText: "Here is your free month of Yuston Premium:",
    alreadyRegistered: "You're already a Teacher Partner — here is your link again.",
    inboxTitle: "You're already a Teacher Partner",
    inboxBody: "This page doesn't show the codes of a partner who is already registered. We've emailed your student link and your personal Premium code to {EMAIL}.",
    inboxHint: "The email usually arrives within a minute and can take up to an hour. Check your spam folder too. If you sent this form several times in a row, look for the email we sent earlier: we send at most three a day.",
    inboxBack: "Use another email",
    inboxMailSubject: "I can't find my Teacher Partner email",
    inboxMailIntro: "Hi! I'm already registered in the Teacher Partner Program, but I can't find the email with my link and codes. Please send them again. My details:",
    closedTitle: "New Teacher Partners join by invitation",
    closedBody: "Signup on this page is closed for now. If you'd like to join, write to us and tell us a little about your teaching.",
    closedMailSubject: "I'd like to join the Teacher Partner Program",
    closedMailIntro: "Hi! I'd like to join the Teacher Partner Program. My details:",
    premiumCodeTitle: "Your personal Premium code",
    premiumCodeBody: "This code gives YOU lifetime Premium access in the Yuston app. Enter it in the app under Settings -> Teacher code. It works only once — it is personal, do NOT share or publish it.",
    premiumCodeWarning: "Share only your referral link/code with students.",
    copyCode: "Copy code",
    copySuccess: "Link copied",
    copyCodeSuccess: "Code copied",
    copyError: "Couldn't copy automatically — please copy the link manually.",
    signupError: "We couldn't complete your signup.",
    networkErrorTitle: "We can't reach the server",
    networkErrorBody: "The server can't be reached from your network right now. Please try another network (for example mobile data) or a VPN, or write to us and we'll register you by hand.",
    writeToUs: "Write to us",
    noMailApp: "No mail app? Write to:",
    slowConnection: "The connection is slow, trying again…",
    mailSubject: "Teacher Partner Program signup",
    mailIntro: "Hi! I couldn't complete the Teacher Partner Program signup form on the website. Please register me by hand. My details:",
    mailName: "Name",
    mailEmail: "Email",
    mailLanguages: "Languages I teach",
    mailFormat: "Teaching format",
    mailStudents: "Number of students",
  },
};

export type YlcDict = typeof en;

const he: YlcDict = {
  nav: { howItWorks: "איך זה עובד", features: "יכולות", pricing: "מחירים", download: "הורדה", android: "אנדרואיד", ios: "iOS", themeDark: "מעבר למצב כהה", themeLight: "מעבר למצב בהיר", articles: "מאמרים" },
  hero: {
    titleA: "Yuston — ",
    titleB: "ללמוד שפה בדרך שמתאימה בדיוק לך",
    subtitle: "אפליקציה ללימוד שפות שנוצרה על ידי מאמנת שפה, כדי לעזור לך להרחיב אוצר מילים, לתרגל באופן טבעי ולהפוך ללומד עצמאי וחזק יותר.",
    supporting: "תרגול בליווי AI, חזרות מרווחות, מילון אישי וחוברת עבודה גמישה — ללמוד בדרך שהכי מתאימה לך.",
    downloadAndroid: "הורדה לאנדרואיד",
    downloadIphone: "הורדה לאייפון",
    shortLine: "לתרגל בליווי. לחזור בשיטתיות. לבנות שיטת לימוד משלך.",
  },
  flex: {
    eyebrow: "בנוי ללמידה עצמית גמישה",
    title: "ללמוד בדרך שלך, לא בדרך אחת נוקשה",
    intro: "Yuston נותן לך כלים ללמוד בסגנון שמתאים לך:",
    bullets: [
      "לתרגל עם יוסטון, מאמן השפה שלך מבוסס AI",
      "לשמור מילים וביטויים משלך",
      "לחזור בעזרת חזרות מרווחות",
      "להעלות חומרים לחוברת העבודה",
      "לפתח הרגלים טובים ללמידה עצמאית",
    ],
  },
  how: {
    eyebrow: "איך זה עובד",
    title: "שיטה פשוטה להתקדמות יציבה",
    steps: [
      { title: "לתרגל עם יוסטון", description: "תרגול מודרך, עזרה בדקדוק וליווי שמתאים את עצמו לרמה שלך." },
      { title: "לבנות מילון אישי", description: "לשמור מילים וביטויים שבאמת חשוב לך לזכור, לא רשימות אקראיות מספר לימוד." },
      { title: "לחזור עם חזרות מרווחות", description: "לחזק את הזיכרון לאורך זמן בעזרת חזרה מובנית, כך שהמילים נשארות איתך." },
      { title: "להשתמש בחוברת העבודה", description: "לשמור את כל חומרי הלימוד במקום אחד ולחזור אליהם מתי שצריך." },
    ],
  },
  features: {
    eyebrow: "מה מייחד את Yuston",
    title: "פותח על ידי מאמנת שפה",
    items: [
      { title: "ליווי, לא רק תשובות", description: "יוסטון עוזר לך לזהות דפוסים, לתרגל באופן פעיל ולשפר את דרך הלמידה שלך." },
      { title: "מסלול למידה גמיש", description: "אוצר מילים, דקדוק, דיבור, לימוד עצמי — או הכול יחד." },
      { title: "חזרות מרווחות שמחזקות זיכרון", description: "תזמון החזרות נועד להחזיר מילים לפני שהן נשכחות." },
      { title: "התוכן שלך חשוב", description: "המילון וחוברת העבודה נבנים סביב השפה שאתה באמת רוצה ללמוד." },
      { title: "מגיל 16 ומעלה", description: "חוויה פשוטה, רגועה וממוקדת, ללא לחץ חברתי וללא אינטראקציה בין משתמשים." },
    ],
  },
  pricing: {
    eyebrow: "מחירים",
    title: "להתחיל לדבר בביטחון",
    subtitle: "נסו את Premium וקבלו גישה מלאה לתרגול עם AI ולכל הכלים של Yuston.",
    bestValue: "הכי משתלם",
    fairUseBadge: "בכפוף לשימוש הוגן",
    fairUseNote: "דקות השיחה כפופות למגבלות שימוש הוגן, כדי לשמור על איכות השירות.",
    getStarted: "להתחיל",
    cancelAnytime: "אפשר לבטל בכל עת דרך App Store או Google Play",
    autoRenew: "מתחדש אוטומטית עד לביטול",
    perMonth: "/ לחודש",
    perYear: "/ לשנה",
    plans: [
      { name: "Yuston Premium", tagline: "גישה לכל כלי הלמידה, כולל 90 דקות תרגול בשיחה בכל תקופת מנוי." },
      { name: "Yuston Premium — שנתי", tagline: "הכי משתלם. יוצא בערך $9 לחודש." },
      { name: "Yuston Voice", tagline: "למי שרוצים לדבר יותר: 600 דקות תרגול בשיחה בכל תקופת מנוי." },
    ],
    smallPrint: "המנויים מתחדשים אוטומטית עד לביטול. אפשר לנהל או לבטל את המנוי דרך החנות שבה הוא נרכש.",
  },
  fhPromo: {
    badge: "עוד אפליקציה שלנו",
    title: "משימות הבית, ביחד, עם Family Huddle",
    text: "הכירו את Family Huddle: משימות, יעדים ופרסים משותפים שמקרבים משפחה וחברים.",
    cta: "להכיר את האפליקציה",
  },
  footer: {
    needHelp: "צריכים עזרה? כתבו לנו:",
    terms: "תנאי שימוש",
    privacy: "מדיניות פרטיות",
    refund: "מדיניות החזרים",
    deleteAccount: "מחיקת חשבון",
    rights: "כל הזכויות שמורות.",
  },
  home: homeHe,
  tpp: tppHe,
  invite: {
    eyebrow: "הזמנה מהמורה",
    codeLabel: "קוד המורה",
    teacherDocTitle: "חודש Yuston Premium במתנה",
    teacherTitle: "החודש הראשון של Premium במתנה מהמורה",
    teacherText: "ממשיכים ללמוד גם בין השיעורים: מורידים את Yuston ומזינים את קוד המורה כשפותחים חשבון.",
    downloadIphone: "הורדה לאייפון",
    downloadAndroid: "הורדה לאנדרואיד",
    perks: [
      "חודש Premium בחינם",
      "חזרות מרווחות על כל מה שלומדים בשיעורים",
      "חוברת אישית לסיכומים, תמונות וקובצי PDF",
      "תרגול עם ה־AI כל עוד Premium פעיל",
    ],
    studentDocTitle: "הזמנה מהמורה | Yuston",
    studentTitleNamed: "הזמנה ל־Yuston מ־{NAME}: 30 הימים הראשונים של Premium בחינם.",
    studentTitle: "הזמנה ל־Yuston מהמורה: 30 ימי Premium בחינם.",
    studentText: "מורידים את האפליקציה וממשיכים לתרגל בין השיעורים: מילים, חומרים ותרגול עם ה־AI, הכול במקום אחד.",
    copyCode: "העתקת הקוד",
    copied: "הועתק",
    codeHint: "אם הקוד לא נקלט אוטומטית, מזינים אותו בהרשמה באפליקציה.",
    googlePlay: "להורדה ב־Google Play",
    appStore: "להורדה ב־App Store",
  },
  discount: {
    docTitle: "Yuston: ‏30% הנחה לחודשיים הראשונים",
    eyebrow: "קוד ההטבה שלך",
    title: "‏30% הנחה לחודשיים הראשונים של Premium",
    text: "מורידים את Yuston בכפתור למטה. החנות מציגה את המחיר המוזל לפני התשלום.",
    codeLabel: "הקוד שלך",
    codeHint: "Yuston כבר מותקנת? הגדרות ← „יש קוד הטבה?” ← מקלידים את הקוד.",
    appStore: "להנחה ב-App Store",
    googlePlay: "להורדה ב-Google Play",
    storeNote: "למנויים חדשים בלבד. בטלפון הקישור פותח את החנות לבד.",
  },
  join: {
    back: "חזרה",
    eyebrow: "תוכנית שותפות למורים",
    title: "להצטרף כמורה שותף",
    intro: "Premium לכל החיים עבורך, וחודש Premium חינם לכל תלמיד. בלי תשלום, בלי התחייבות.",
    name: "שם",
    namePlaceholder: "אנה כהן",
    email: "אימייל",
    emailPlaceholder: "you@example.com",
    languages: "אילו שפות את/ה מלמד/ת?",
    languagesPlaceholder: "עברית, אנגלית",
    format: "פורמט ההוראה",
    students: "מספר תלמידים",
    optional: "(לא חובה)",
    select: "בחירה",
    submit: "להצטרף כמורה שותף",
    submitting: "יוצרים את הקישור שלך…",
    formats: ["פרטי", "בית ספר לשפות", "אונליין", "אחר"],
    successTitle: "נרשמת! 🎉",
    successText: "הקישור שלך כמורה שותף מוכן.",
    studentsGetA: "התלמידים שלך מקבלים ",
    studentsGetB: "חודש Premium בחינם",
    youGetA: "את/ה מקבל/ת ",
    youGetB: "Premium לכל החיים בחינם",
    linkLabel: "הקישור האישי שלך לתלמידים",
    saveTitle: "כדאי לשמור את הקישור האישי שלך לתלמידים",
    saveText: "שמרו את הקישור במקום בטוח. זה אותו קישור שבו תשתמשו בכל פעם שתזמינו תלמיד או תלמידה.",
    copy: "העתקת קישור",
    copied: "הועתק",
    codeNoteA: "התלמידים יכולים גם להזין את הקוד שלך ",
    codeNoteB: " ישירות באפליקציה.",
    whatsapp: "שיתוף בוואטסאפ",
    openIphone: "פתיחת Yuston (אייפון)",
    openAndroid: "פתיחת Yuston (אנדרואיד)",
    messageLabel: "הודעה לתלמידים שלך",
    messageHint: "העתיקו את ההודעה המוכנה ושלחו אותה בדרך שבה אתם רגילים לתקשר עם התלמידים שלכם.",
    copyMessage: "העתקת ההודעה",
    whatsappText: "הנה חודש Premium חינם ב‑Yuston:",
    alreadyRegistered: "את/ה כבר מורה שותף — הנה הקישור שלך שוב.",
    inboxTitle: "את/ה כבר מורה שותף",
    inboxBody: "בעמוד הזה לא מוצגים קודים של שותף שכבר רשום. שלחנו את הקישור לתלמידים ואת קוד ה‑Premium האישי שלך למייל {EMAIL}.",
    inboxHint: "בדרך כלל המייל מגיע תוך דקה, ולפעמים תוך שעה. כדאי לבדוק גם בתיקיית הספאם. אם שלחתם את הטופס כמה פעמים ברצף, חפשו את המייל שנשלח קודם: אנחנו שולחים עד שלושה מיילים ביממה.",
    inboxBack: "להזין כתובת אחרת",
    inboxMailSubject: "לא מוצא/ת את המייל של תוכנית השותפות למורים",
    inboxMailIntro: "שלום! אני כבר רשום/ה בתוכנית השותפות למורים, אבל לא מוצא/ת את המייל עם הקישור והקודים. אשמח שתשלחו אותם שוב. הפרטים שלי:",
    closedTitle: "מורים שותפים חדשים מצטרפים בהזמנה",
    closedBody: "ההרשמה בעמוד הזה סגורה כרגע. אם תרצו להצטרף, כתבו לנו וספרו לנו קצת על ההוראה שלכם.",
    closedMailSubject: "אשמח להצטרף לתוכנית השותפות למורים",
    closedMailIntro: "שלום! אשמח להצטרף לתוכנית השותפות למורים. הפרטים שלי:",
    premiumCodeTitle: "הקוד האישי שלך ל‑Premium",
    premiumCodeBody: "קוד זה נותן לך גישת Premium לכל החיים ב‑Yuston. הזינו אותו באפליקציה בהגדרות -> קוד מורה. הקוד תקף פעם אחת בלבד — הוא אישי, אין לשתף או לפרסם אותו.",
    premiumCodeWarning: "שתפו רק את קישור ההפניה/קוד ההפניה עם התלמידים.",
    copyCode: "העתקת קוד",
    copySuccess: "הקישור הועתק",
    copyCodeSuccess: "הקוד הועתק",
    copyError: "לא הצלחנו להעתיק אוטומטית — אפשר להעתיק ידנית.",
    signupError: "לא הצלחנו להשלים את ההרשמה.",
    networkErrorTitle: "אי אפשר להתחבר לשרת",
    networkErrorBody: "כרגע אי אפשר להגיע לשרת מהרשת שלך. נסו רשת אחרת (למשל נתונים סלולריים) או VPN, או כתבו לנו ונרשום אתכם ידנית.",
    writeToUs: "כתבו לנו",
    noMailApp: "אין אפליקציית מייל? כתבו אל:",
    slowConnection: "החיבור איטי, מנסים שוב…",
    mailSubject: "הרשמה לתוכנית שותפות למורים",
    mailIntro: "שלום! לא הצלחתי להשלים את טופס ההרשמה לתוכנית שותפות למורים באתר. אשמח שתרשמו אותי ידנית. הפרטים שלי:",
    mailName: "שם",
    mailEmail: "אימייל",
    mailLanguages: "שפות שאני מלמד/ת",
    mailFormat: "פורמט הוראה",
    mailStudents: "מספר תלמידים",
  },
};

const ru: YlcDict = {
  nav: { howItWorks: "Как это работает", features: "Возможности", pricing: "Цены", download: "Скачать", android: "Android", ios: "iOS", themeDark: "Тёмная тема", themeLight: "Светлая тема", articles: "Статьи" },
  hero: {
    titleA: "Yuston — ",
    titleB: "изучайте язык так, как удобно именно вам",
    subtitle: "Приложение для изучения языков, созданное языковым коучем: расширяйте словарный запас, практикуйтесь естественно и становитесь увереннее в самостоятельном обучении.",
    supporting: "Практика с ИИ, интервальные повторения, личный словарь и гибкая рабочая тетрадь — учитесь так, как подходит именно вам.",
    downloadAndroid: "Скачать для Android",
    downloadIphone: "Скачать для iPhone",
    shortLine: "Практика с поддержкой. Повторение по системе. Собственный подход к обучению.",
  },
  flex: {
    eyebrow: "Создано для гибкого самообучения",
    title: "Учитесь по-своему, а не по жёсткой схеме",
    intro: "Yuston даёт инструменты для обучения в удобном вам стиле:",
    bullets: [
      "практикуйтесь с Юстоном, вашим ИИ-коучем по языку",
      "сохраняйте свои слова и фразы",
      "повторяйте с интервальными повторениями",
      "загружайте материалы в рабочую тетрадь",
      "формируйте полезные привычки самостоятельного обучения",
    ],
  },
  how: {
    eyebrow: "Как это работает",
    title: "Простая система стабильного прогресса",
    steps: [
      { title: "Практика с Юстоном", description: "Управляемая практика языка, помощь с грамматикой и коучинг под ваш уровень." },
      { title: "Личный словарь", description: "Сохраняйте слова и фразы, которые действительно хотите запомнить, а не случайные списки из учебника." },
      { title: "Интервальные повторения", description: "Повторение по структуре укрепляет память, и слова остаются с вами дольше." },
      { title: "Рабочая тетрадь", description: "Держите свои учебные материалы в одном месте и возвращайтесь к ним, когда нужно." },
    ],
  },
  features: {
    eyebrow: "Чем отличается Yuston",
    title: "Создано языковым коучем",
    items: [
      { title: "Коучинг, а не только ответы", description: "Юстон помогает замечать закономерности, активно практиковаться и улучшать сам процесс обучения." },
      { title: "Гибкий путь обучения", description: "Лексика, грамматика, речь, самостоятельные занятия — или всё сразу." },
      { title: "Интервальные повторения для памяти", description: "Время повторений подобрано так, чтобы слова возвращались до того, как забудутся." },
      { title: "Ваш собственный контент важен", description: "Словарь и рабочая тетрадь строятся вокруг языка, который вы действительно учите." },
      { title: "От 16 лет", description: "Простой, спокойный и сфокусированный опыт без социального давления и общения между пользователями." },
    ],
  },
  pricing: {
    eyebrow: "Цены",
    title: "Начните говорить увереннее",
    subtitle: "Попробуйте Premium: практика с ИИ и все инструменты Yuston.",
    bestValue: "Выгоднее всего",
    fairUseBadge: "Действуют правила использования",
    fairUseNote: "Для разговорной практики действуют ограничения по правилам добросовестного использования — это помогает сохранять качество сервиса.",
    getStarted: "Начать",
    cancelAnytime: "Можно отменить в любой момент через App Store или Google Play",
    autoRenew: "Продлевается автоматически до отмены",
    perMonth: "/ месяц",
    perYear: "/ год",
    plans: [
      { name: "Yuston Premium", tagline: "Все основные возможности для изучения языка и 90 минут разговорной практики за каждый период подписки." },
      { name: "Yuston Premium — годовой", tagline: "Выгоднее ежемесячной оплаты: выходит около $9 в месяц." },
      { name: "Yuston Voice", tagline: "Для тех, кто хочет больше говорить: 600 минут разговорной практики за каждый период подписки." },
    ],
    smallPrint: "Подписки продлеваются автоматически до отмены. Управлять подпиской или отменить её можно в магазине, где вы её оформили.",
  },
  fhPromo: {
    badge: "Ещё одно наше приложение",
    title: "Семейные дела — вместе с Family Huddle",
    text: "Family Huddle — общие задачи, цели и награды, которые сближают семьи и друзей.",
    cta: "Посмотреть",
  },
  footer: {
    needHelp: "Нужна помощь? Напишите:",
    terms: "Условия использования",
    privacy: "Политика конфиденциальности",
    refund: "Политика возврата",
    deleteAccount: "Удалить аккаунт",
    rights: "Все права защищены.",
  },
  home: homeRu,
  tpp: tppRu,
  invite: {
    eyebrow: "Приглашение от преподавателя",
    codeLabel: "Код вашего преподавателя",
    teacherDocTitle: "Бесплатный месяц Yuston Premium",
    teacherTitle: "Первый месяц Premium — подарок от вашего преподавателя",
    teacherText: "Продолжайте учиться между уроками: скачайте Yuston и введите код преподавателя, когда будете создавать аккаунт.",
    downloadIphone: "Скачать для iPhone",
    downloadAndroid: "Скачать для Android",
    perks: [
      "1 месяц Premium бесплатно",
      "Интервальное повторение всего, что вы проходите на уроках",
      "Личный Workbook для заметок, фото и PDF",
      "Практика с ИИ, пока действует Premium",
    ],
    studentDocTitle: "Приглашение от преподавателя | Yuston",
    studentTitleNamed: "{NAME} приглашает вас в Yuston: первые 30 дней Premium бесплатно.",
    studentTitle: "Преподаватель приглашает вас в Yuston: 30 дней Premium бесплатно.",
    studentText: "Скачайте приложение и занимайтесь между уроками: слова, материалы и практика с ИИ — всё в одном месте.",
    copyCode: "Скопировать код",
    copied: "Скопировано",
    codeHint: "Если код не подставился сам, введите его при регистрации в приложении.",
    googlePlay: "Скачать в Google Play",
    appStore: "Скачать в App Store",
  },
  discount: {
    docTitle: "Yuston: −30% на первые 2 месяца",
    eyebrow: "Ваш промокод",
    title: "−30% на первые 2 месяца Premium",
    text: "Скачайте Yuston по кнопке ниже. Стор покажет цену со скидкой до оплаты.",
    codeLabel: "Ваш код",
    codeHint: "Yuston уже установлен? Настройки → «Есть промокод?» → введите этот код.",
    appStore: "Скидка в App Store",
    googlePlay: "Скачать в Google Play",
    storeNote: "Только для новых подписчиков. На телефоне эта ссылка сама откроет стор.",
  },
  join: {
    back: "Назад",
    eyebrow: "Программа для преподавателей",
    title: "Стать партнёром-преподавателем",
    intro: "Premium навсегда для вас и бесплатный месяц Premium каждому ученику. Без оплаты и без обязательств.",
    name: "Имя",
    namePlaceholder: "Анна Коэн",
    email: "Эл. почта",
    emailPlaceholder: "you@example.com",
    languages: "Какие языки вы преподаёте?",
    languagesPlaceholder: "Иврит, английский",
    format: "Формат преподавания",
    students: "Количество учеников",
    optional: "(необязательно)",
    select: "Выбрать",
    submit: "Стать партнёром-преподавателем",
    submitting: "Создаём вашу ссылку…",
    formats: ["Частно", "Языковая школа", "Онлайн", "Другое"],
    successTitle: "Готово! 🎉",
    successText: "Ваша партнёрская ссылка готова.",
    studentsGetA: "Ваши ученики получают ",
    studentsGetB: "1 месяц Premium бесплатно",
    youGetA: "Вы получаете ",
    youGetB: "Premium навсегда бесплатно",
    linkLabel: "Ваша личная ссылка для учеников",
    saveTitle: "Сохраните вашу личную ссылку для учеников",
    saveText: "Храните эту ссылку в надёжном месте. Используйте её каждый раз, когда приглашаете ученика.",
    copy: "Копировать ссылку",
    copied: "Скопировано",
    codeNoteA: "Ученики также могут ввести ваш код ",
    codeNoteB: " прямо в приложении.",
    whatsapp: "Поделиться в WhatsApp",
    openIphone: "Открыть Yuston (iPhone)",
    openAndroid: "Открыть Yuston (Android)",
    messageLabel: "Сообщение для ваших учеников",
    messageHint: "Скопируйте готовое сообщение и отправьте его там, где вы обычно общаетесь с учениками.",
    copyMessage: "Копировать сообщение",
    whatsappText: "Вот ваш бесплатный месяц Yuston Premium:",
    alreadyRegistered: "Вы уже партнёр-преподаватель — вот ваша ссылка снова.",
    inboxTitle: "Вы уже партнёр-преподаватель",
    inboxBody: "На этой странице мы не показываем коды уже зарегистрированного партнёра. Ссылку для учеников и ваш личный код Premium мы отправили на {EMAIL}.",
    inboxHint: "Обычно письмо приходит за минуту, иногда в течение часа. Проверьте и папку «Спам». Если вы отправили форму несколько раз подряд, ищите письмо, которое пришло раньше: мы отправляем не больше трёх писем в сутки.",
    inboxBack: "Указать другой адрес",
    inboxMailSubject: "Не могу найти письмо программы для преподавателей",
    inboxMailIntro: "Здравствуйте! Я уже зарегистрирован(а) в программе для преподавателей, но не могу найти письмо со ссылкой и кодами. Пришлите их, пожалуйста, ещё раз. Мои данные:",
    closedTitle: "Новые партнёры-преподаватели присоединяются по приглашению",
    closedBody: "Регистрация на этой странице пока закрыта. Если вы хотите участвовать, напишите нам и расскажите немного о своих занятиях.",
    closedMailSubject: "Хочу участвовать в программе для преподавателей",
    closedMailIntro: "Здравствуйте! Я хотел(а) бы участвовать в программе для преподавателей. Мои данные:",
    premiumCodeTitle: "Ваш персональный код Premium",
    premiumCodeBody: "Этот код даёт ВАМ пожизненный доступ к Premium в приложении Yuston. Введите его в приложении в разделе Настройки -> Код преподавателя. Код действует только один раз — он персональный, НЕ передавайте и не публикуйте его.",
    premiumCodeWarning: "Делитесь с учениками только своей реферальной ссылкой/кодом.",
    copyCode: "Копировать код",
    copySuccess: "Ссылка скопирована",
    copyCodeSuccess: "Код скопирован",
    copyError: "Не удалось скопировать автоматически — скопируйте ссылку вручную.",
    signupError: "Не удалось завершить регистрацию.",
    networkErrorTitle: "Не удаётся связаться с сервером",
    networkErrorBody: "Из вашей сети сейчас не получается подключиться к серверу. Попробуйте другую сеть (например, мобильный интернет) или VPN, либо напишите нам — мы зарегистрируем вас вручную.",
    writeToUs: "Написать нам",
    noMailApp: "Нет почтового приложения? Напишите на:",
    slowConnection: "Соединение медленное, пробуем ещё раз…",
    mailSubject: "Регистрация в программе партнёров-преподавателей",
    mailIntro: "Здравствуйте! Форма на сайте не сработала. Зарегистрируйте меня вручную, пожалуйста. Мои данные:",
    mailName: "Имя",
    mailEmail: "Эл. почта",
    mailLanguages: "Какие языки я преподаю",
    mailFormat: "Формат преподавания",
    mailStudents: "Количество учеников",
  },
};

const DICTS: Record<YlcLang, YlcDict> = { en, he, ru };

/** A language's dictionary, for code outside the provider. */
export const ylcDict = (lang: YlcLang) => DICTS[lang];

type Ctx = { lang: YlcLang; setLang: (lang: YlcLang) => void; t: YlcDict; dir: "ltr" | "rtl" };

const YlcLangContext = createContext<Ctx>({ lang: "en", setLang: () => {}, t: en, dir: "ltr" });

export const useYlcLang = () => useContext(YlcLangContext);

const asYlcLang = (value: string | null | undefined): YlcLang | null =>
  value === "en" || value === "he" || value === "ru" ? value : null;

/** ?lang=ru|he|en from the address (ad and shared links); null when absent or unknown. */
const urlLang = () => asYlcLang(new URLSearchParams(window.location.search).get("lang"));

const storedLang = () => {
  try {
    return asYlcLang(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null; // storage blocked, e.g. in an in-app browser
  }
};

/** The browser's language when it is Russian or Hebrew, else English ("iw" is the old code for Hebrew). */
export const browserYlcLang = (): YlcLang => {
  const primary = (typeof navigator === "undefined" ? "" : navigator.language ?? "").toLowerCase().split("-")[0];
  if (primary === "ru") return "ru";
  return primary === "he" || primary === "iw" ? "he" : "en";
};

// Language order: pathLang (a language address such as /yourlangcoach/ru), then ?lang= in the address,
// then the visitor's stored choice, then defaultLang. onPick lets a language address follow the switcher.
export const YlcLangProvider = ({
  children,
  defaultLang = "en",
  pathLang,
  onPick,
}: {
  children: ReactNode;
  defaultLang?: YlcLang;
  pathLang?: YlcLang;
  onPick?: (lang: YlcLang) => void;
}) => {
  const [chosen, setLangState] = useState<YlcLang>(() => {
    if (pathLang) return pathLang;
    if (typeof window === "undefined") return defaultLang;
    return urlLang() ?? storedLang() ?? defaultLang;
  });
  const lang = pathLang ?? chosen;

  const setLang = useCallback((next: YlcLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    // The visitor's own pick replaces the link's language, so a reload keeps it
    if (urlLang()) {
      const url = new URL(window.location.href);
      url.searchParams.delete("lang");
      window.history.replaceState(window.history.state, "", url);
    }
    onPick?.(next);
  }, [onPick]);

  const dir = lang === "he" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t: DICTS[lang], dir } as Ctx), [lang, setLang, dir]);

  return <YlcLangContext.Provider value={value}>{children}</YlcLangContext.Provider>;
};
