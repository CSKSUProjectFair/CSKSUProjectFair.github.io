/* =========================================
   Nav: smooth scroll for in-page links
   (the editions dropdown toggle handles its own click)
   ========================================= */
document.querySelectorAll('nav ul a').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        if (this.id === 'editionsDropdownToggle') return; // dropdown handles its own click
        const href = this.getAttribute('href');
        if (href && href.startsWith('#')) {
            e.preventDefault();
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        }
    });
});

/* =========================================
   Editions dropdown
   ========================================= */
const editionsDropdownToggle = document.getElementById('editionsDropdownToggle');
const editionsDropdownMenu = document.getElementById('editionsDropdownMenu');

if (editionsDropdownToggle && editionsDropdownMenu) {
    editionsDropdownToggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        editionsDropdownMenu.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
        if (!editionsDropdownMenu.contains(e.target)) {
            editionsDropdownMenu.classList.remove('show');
        }
    });
}

/* =========================================
   Footer year
   ========================================= */
const yearEl = document.getElementById('year');
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}

/* =========================================
   Theme (light / dark)
   ========================================= */
const themeToggle = document.getElementById('theme-toggle');
const htmlElement = document.documentElement;

/* Header logo: swap between the light-theme and dark-theme versions.
   Each logo <img> carries data-logo-light / data-logo-dark. If the dark file is
   missing, it falls back to the light logo instead of showing a broken image. */
function updateLogos() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    document.querySelectorAll('img[data-logo-light][data-logo-dark]').forEach(img => {
        const light = img.getAttribute('data-logo-light');
        const dark = img.getAttribute('data-logo-dark');
        img.onerror = () => { if (img.getAttribute('src') !== light) img.setAttribute('src', light); };
        const want = isDark ? dark : light;
        if (img.getAttribute('src') !== want) img.setAttribute('src', want);
    });
}

const currentTheme = localStorage.getItem('theme');
if (currentTheme === 'dark') {
    htmlElement.setAttribute('data-theme', 'dark');
    if (themeToggle) themeToggle.textContent = '☀️';
}

updateLogos();

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        if (htmlElement.getAttribute('data-theme') === 'dark') {
            htmlElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            themeToggle.textContent = '🌙';
        } else {
            htmlElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            themeToggle.textContent = '☀️';
        }
        updateLogos();
    });
}

/* =========================================
   Language (Arabic / English)
   ========================================= */
const langToggle = document.getElementById('lang-toggle');
let currentLang = localStorage.getItem('lang') || 'ar';

const setLanguage = (lang) => {
    if (lang === 'en') {
        htmlElement.setAttribute('dir', 'ltr');
        htmlElement.setAttribute('lang', 'en');
        if (langToggle) langToggle.textContent = 'AR';
        htmlElement.style.fontFamily = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    } else {
        htmlElement.setAttribute('dir', 'rtl');
        htmlElement.setAttribute('lang', 'ar');
        if (langToggle) langToggle.textContent = 'EN';
        htmlElement.style.fontFamily = "'Tajawal', sans-serif";
    }

    document.querySelectorAll('[data-en][data-ar]').forEach(el => {
        el.innerHTML = el.getAttribute(`data-${lang}`);
    });
};

setLanguage(currentLang);

if (langToggle) {
    langToggle.addEventListener('click', () => {
        currentLang = currentLang === 'ar' ? 'en' : 'ar';
        localStorage.setItem('lang', currentLang);
        setLanguage(currentLang);
    });
}

/* =========================================
   Countdown Timer Logic for 3rd Edition
   ========================================= */
// 10:00 Riyadh time (UTC+3) -> the same moment for every visitor, wherever they are
const launchDate = new Date('2026-12-03T10:00:00+03:00').getTime();
window.CSF_LAUNCH_DATE = launchDate; // shared with intro.js

function updateCountdown() {
    const now = Date.now();
    const distance = launchDate - now;

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    if (distance < 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        secondsEl.textContent = '00';
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    const sTxt = String(seconds).padStart(2, '0');
    if (secondsEl.textContent !== sTxt) {
        secondsEl.textContent = sTxt;
        secondsEl.classList.remove('flip'); void secondsEl.offsetWidth; secondsEl.classList.add('flip'); // arcade flicker
    }
}

updateCountdown();
setInterval(updateCountdown, 1000);

/* =========================================
   Registration countdown (independent of the launch date)
   Deadline: Dec 1, 2026 at 9:00 PM Riyadh time (UTC+3)
   ========================================= */
const REG_DEADLINE = new Date('2026-12-01T21:00:00+03:00').getTime();

function updateRegistration() {
    const btn = document.getElementById('register-btn');
    const timerEl = document.getElementById('reg-timer');
    if (!btn || !timerEl) return true; // not on this page, nothing to do

    const remaining = REG_DEADLINE - Date.now();

    if (remaining <= 0) {
        btn.classList.add('is-closed');
        btn.removeAttribute('href');
        btn.removeAttribute('target');
        btn.setAttribute('aria-disabled', 'true');
        timerEl.hidden = true;

        const label = btn.querySelector('.reg-label');
        if (label) {
            // update the data attributes too, so the language toggle keeps the closed text
            label.setAttribute('data-ar', '🔒 انتهى وقت التسجيل');
            label.setAttribute('data-en', '🔒 Registration closed');
            label.textContent = currentLang === 'en' ? '🔒 Registration closed' : '🔒 انتهى وقت التسجيل';
        }
        return true; // finished, stop the interval
    }

    const pad = n => String(n).padStart(2, '0');
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = pad(v); };
    set('reg-days',    Math.floor(remaining / 86400000));
    set('reg-hours',   Math.floor((remaining % 86400000) / 3600000));
    set('reg-minutes', Math.floor((remaining % 3600000) / 60000));
    set('reg-seconds', Math.floor((remaining % 60000) / 1000));
    return false;
}

if (!updateRegistration()) {
    const regInterval = setInterval(() => {
        if (updateRegistration()) clearInterval(regInterval);
    }, 1000);
}

/* =========================================
   Add to calendar (.ics download)
   Times are UTC. Riyadh = UTC+3, so 10:00 Riyadh = 07:00Z.
   TODO: set the real end time / location (assumed 10:00 -> 16:00 Riyadh).
   ========================================= */
const CAL = {
    start: '20261203T070000Z',
    end:   '20261203T130000Z',
    file:  'cs-fair-3rd-edition.ics',
    ar: {
        title: 'معرض عالمات الحاسب 🌟 النسخة الثالثة',
        place: 'بهو كلية علوم الحاسب والمعلومات جامعة الملك سعود',
        desc: 'عرض مشاريع طالبات قسم علوم الحاسب ✨👩🏽‍💻'
    },
    en: {
        title: 'Computer Scientists Fair 🌟 3rd Edition',
        place: 'College of Computer and Information Sciences, King Saud University',
        desc: 'Showcasing projects by Computer Science students ✨👩🏽‍💻'
    }
};
const icsText = v => String(v).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const icsFold = line => { // lines over 75 bytes must be folded; 30 chars is safe for Arabic too
    const out = [];
    while (line.length > 30) { out.push(line.slice(0, 30)); line = ' ' + line.slice(30); }
    out.push(line);
    return out.join('\r\n');
};
function addToCalendar() {
    const c = CAL[currentLang] || CAL.ar;
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const lines = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//CS Fair KSU//3rd Edition//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        'UID:csf-3rd-edition-2026@cs-fair-ksu',
        'DTSTAMP:' + stamp,
        'DTSTART:' + CAL.start,
        'DTEND:' + CAL.end,
        'SUMMARY:' + icsText(c.title),
        'DESCRIPTION:' + icsText(c.desc),
        'LOCATION:' + icsText(c.place),
        'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsText(c.title), 'END:VALARM',
        'END:VEVENT', 'END:VCALENDAR'
    ];
    const blob = new Blob([lines.map(icsFold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = CAL.file;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const calBtn = document.getElementById('add-to-cal');
if (calBtn) calBtn.addEventListener('click', addToCalendar);

/* =========================================
   Edition pages: filter projects by course
   Each .project-card has data-course="440"; each chip has data-filter="440"
   (or "all"). Counts on the chips are recalculated from the cards, so adding
   a new project card only needs the right data-course.
   ========================================= */
const courseFilter = document.querySelector('.course-filter');
if (courseFilter) {
    const chips = courseFilter.querySelectorAll('.filter-chip');
    const cards = document.querySelectorAll('#projects .project-card[data-course]');

    chips.forEach(chip => {
        const code = chip.dataset.filter;
        const n = code === 'all' ? cards.length
            : [...cards].filter(c => c.dataset.course === code).length;
        const countEl = chip.querySelector('.chip-count');
        if (countEl) countEl.textContent = n;
        if (n === 0 && code !== 'all') chip.hidden = true;
    });

    const applyFilter = (code) => {
        chips.forEach(chip => {
            const on = chip.dataset.filter === code;
            chip.classList.toggle('is-active', on);
            chip.setAttribute('aria-pressed', on);
        });
        cards.forEach(card => {
            card.classList.toggle('is-hidden', code !== 'all' && card.dataset.course !== code);
        });
    };

    courseFilter.addEventListener('click', (e) => {
        const chip = e.target.closest('.filter-chip');
        if (!chip) return;
        // clicking the active course again goes back to "All"
        const code = chip.classList.contains('is-active') ? 'all' : chip.dataset.filter;
        applyFilter(code);
    });
}

/* courses tile in the header scrolls to the filter, same offset as the nav links */
document.querySelectorAll('a.stat-link[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
        const target = document.getElementById(link.getAttribute('href').slice(1));
        if (!target) return;
        e.preventDefault();
        window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
    });
});
