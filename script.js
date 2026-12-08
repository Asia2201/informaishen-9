// Стан додатку
const state = {
    studentName: '',
    studentClass: '',
    evaluated: false,
    rawScore: 0,
    schoolGrade: 0,
    reportText: ''
};

// Перемикання аркушів (вкладок)
function switchTab(tabId) {
    document.querySelectorAll('.sheet').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

    const targetSheet = document.getElementById(tabId);
    const targetBtn = document.getElementById('nav-' + tabId);
    if (targetSheet) targetSheet.classList.add('active');
    if (targetBtn) targetBtn.classList.add('active');

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.getAttribute('data-tab');
        switchTab(tabId);
    });
});

// ==================== АРКУШ 1: Реєстрація учениці ====================
const studentForm = document.getElementById('student-form');
const nameInput = document.getElementById('student-name');
const classSelect = document.getElementById('student-class');
const formError = document.getElementById('form-error');

// Відновлення даних з localStorage, якщо сторінку оновили
window.addEventListener('DOMContentLoaded', () => {
    const savedName = localStorage.getItem('oop9_name');
    const savedClass = localStorage.getItem('oop9_class');
    if (savedName) {
        nameInput.value = savedName;
        state.studentName = savedName;
    }
    if (savedClass) {
        classSelect.value = savedClass;
        state.studentClass = savedClass;
    }
    updateReportHeader();
    initSimulators();
});

studentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameVal = nameInput.value.trim();
    const classVal = classSelect.value;

    if (!nameVal || !classVal) {
        formError.classList.remove('hidden');
        return;
    }

    formError.classList.add('hidden');
    state.studentName = nameVal;
    state.studentClass = classVal;

    localStorage.setItem('oop9_name', nameVal);
    localStorage.setItem('oop9_class', classVal);

    updateReportHeader();
    switchTab('sheet2');
});

function updateReportHeader() {
    document.getElementById('rep-name').textContent = state.studentName || 'Не вказано';
    document.getElementById('rep-class').textContent = state.studentClass || 'Не вказано';
    const now = new Date();
    document.getElementById('rep-date').textContent = now.toLocaleDateString('uk-UA');
}

// ==================== АРКУШ 2: 4 СИМУЛЯТОРИ ====================
function initSimulators() {
    // --- Симулятор 1: Доступ до властивостей ---
    const sim1Data = [
        { name: '"Сік"', price: '40' },
        { name: '"Хліб"', price: '25' },
        { name: '"Сир"', price: '90' }
    ];
    let sim1Idx = 0;
    let sim1Prop = 'name';

    function renderSim1() {
        document.querySelectorAll('#sim1-cards .obj-chip').forEach((chip, i) => {
            chip.classList.toggle('active', i === sim1Idx);
        });
        const val = sim1Data[sim1Idx][sim1Prop];
        document.getElementById('sim1-output').innerHTML =
            `Вираз: <code>products[${sim1Idx}].${sim1Prop}</code> → Результат: <strong>${val}</strong>`;
    }

    document.querySelectorAll('#sim1-cards .obj-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            sim1Idx = parseInt(chip.getAttribute('data-idx'), 10);
            renderSim1();
        });
    });

    document.querySelectorAll('.sim1-prop').forEach(btn => {
        btn.addEventListener('click', () => {
            sim1Prop = btn.getAttribute('data-prop');
            renderSim1();
        });
    });

    // --- Симулятор 2: Кроковий перебір циклу for ---
    const sim2Pets = [
        { name: 'Кіт', weight: '3 кг' },
        { name: 'Пес', weight: '12 кг' },
        { name: "Хом'як", weight: '0.1 кг' }
    ];
    let sim2Step = -1;

    function renderSim2() {
        sim2Pets.forEach((_, idx) => {
            const el = document.getElementById('s2-item-' + idx);
            el.classList.toggle('current', idx === sim2Step);
        });
        const out = document.getElementById('sim2-output');
        if (sim2Step === -1) {
            out.innerHTML = 'Натисни кнопку нижче, щоб запустити цикл.';
        } else {
            const p = sim2Pets[sim2Step];
            out.innerHTML = `Крок ${sim2Step + 1} із 3: <code>item</code> = <strong>${p.name}</strong> (вага: ${p.weight})`;
        }
    }

    document.getElementById('sim2-step-btn').addEventListener('click', () => {
        sim2Step = (sim2Step + 1) % sim2Pets.length;
        renderSim2();
    });

    document.getElementById('sim2-reset-btn').addEventListener('click', () => {
        sim2Step = -1;
        renderSim2();
    });

    // --- Симулятор 3: Фільтр оцінок ---
    const sim3Students = [
        { name: 'Оля', grade: 11 },
        { name: 'Максим', grade: 6 },
        { name: 'Дарина', grade: 10 },
        { name: 'Іван', grade: 8 }
    ];

    function renderSim3(cond) {
        const listEl = document.getElementById('sim3-list');
        const codeEl = document.getElementById('sim3-code');
        listEl.innerHTML = '';

        sim3Students.forEach(st => {
            let match = true;
            if (cond === 'high') match = st.grade >= 10;
            if (cond === 'pass') match = st.grade >= 7;

            const pill = document.createElement('div');
            pill.className = 'student-pill ' + (match ? 'matched' : 'dimmed');
            pill.innerHTML = `<span>${st.name}</span><strong>${st.grade} б.</strong>`;
            listEl.appendChild(pill);
        });

        if (cond === 'all') codeEl.innerHTML = 'Умова: без фільтра (показані всі 4 об'єкти)';
        if (cond === 'high') codeEl.innerHTML = 'Умова: <code>if st.grade &gt;= 10:</code> → знайдено 2 об'єкти';
        if (cond === 'pass') codeEl.innerHTML = 'Умова: <code>if st.grade &gt;= 7:</code> → знайдено 3 об'єкти';
    }

    document.querySelectorAll('.sim3-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.sim3-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderSim3(btn.getAttribute('data-cond'));
        });
    });
    renderSim3('all');

    // --- Симулятор 4: Підрахунок суми ---
    let cartItems = [];
    function renderSim4() {
        const total = cartItems.reduce((acc, item) => acc + item.price, 0);
        const names = cartItems.length ? cartItems.map(i => i.name).join(', ') : 'порожньо';
        document.getElementById('sim4-output').innerHTML =
            `У колекції <code>cart</code>: <strong>${cartItems.length}</strong> об'єктів (${names}).<br>` +
            `Сума <code>total</code>: <strong>${total} грн</strong>.`;
    }

    document.querySelectorAll('.sim4-add').forEach(btn => {
        btn.addEventListener('click', () => {
            const name = btn.getAttribute('data-name');
            const price = parseInt(btn.getAttribute('data-price'), 10);
            cartItems.push({ name, price });
            renderSim4();
        });
    });

    document.getElementById('sim4-clear').addEventListener('click', () => {
        cartItems = [];
        renderSim4();
    });
}

// ==================== АРКУШ 3 -> 4: Перевірка та оцінювання ====================
document.getElementById('finish-btn').addEventListener('click', () => {
    // Якщо ПІБ не введено на 1 аркуші, візьмемо значення з поля або підкажемо
    if (!state.studentName && nameInput.value.trim()) {
        state.studentName = nameInput.value.trim();
    }
    if (!state.studentClass && classSelect.value) {
        state.studentClass = classSelect.value;
    }

    if (!state.studentName || !state.studentClass) {
        alert('Спочатку заповни ПІБ та клас на Аркуші 1!');
        switchTab('sheet1');
        return;
    }

    evaluateWork();
    switchTab('sheet4');
});

function getRadioVal(name) {
    const checked = document.querySelector(`input[name="${name}"]:checked`);
    return checked ? checked.value : '';
}

function evaluateWork() {
    let totalPoints = 0;
    const details = [];

    // 1. 6 тестів по 1 балу
    const singleTests = [
        { id: 'q1', label: 'Тест 1 (Поняття колекції)', correct: 'b' },
        { id: 'q2', label: 'Тест 2 (Звернення до поля)', correct: 'a' },
        { id: 'q3', label: 'Тест 3 (Цикл перебору)', correct: 'b' },
        { id: 'q4', label: 'Тест 4 (Початковий індекс)', correct: 'b' },
        { id: 'q5', label: 'Тест 5 (Призначення if)', correct: 'a' },
        { id: 'q6', label: 'Тест 6 (Початкова сума)', correct: 'b' }
    ];

    singleTests.forEach(t => {
        const ans = getRadioVal(t.id);
        const ok = ans === t.correct;
        if (ok) totalPoints += 1;
        details.push({ label: t.label, earned: ok ? 1 : 0, max: 1 });
    });

    // 2. Тест 7 на співвідношення (1 бал, якщо всі 3 правильно)
    const q7ok = (
        document.getElementById('q7-1').value === 'count' &&
        document.getElementById('q7-2').value === 'first' &&
        document.getElementById('q7-3').value === 'loop'
    );
    if (q7ok) totalPoints += 1;
    details.push({ label: 'Тест 7 (Співвідношення: код і дія)', earned: q7ok ? 1 : 0, max: 1 });

    // 3. Тест 8 на співвідношення (1 бал, якщо всі 3 правильно)
    const q8ok = (
        document.getElementById('q8-1').value === 'filter' &&
        document.getElementById('q8-2').value === 'sum' &&
        document.getElementById('q8-3').value === 'show'
    );
    if (q8ok) totalPoints += 1;
    details.push({ label: 'Тест 8 (Співвідношення: задача і рядок)', earned: q8ok ? 1 : 0, max: 1 });

    // 4. Тест 9 відкрита відповідь (число 2)
    const q9raw = document.getElementById('q9-input').value.trim();
    const q9ok = (q9raw === '2');
    if (q9ok) totalPoints += 1;
    details.push({ label: 'Тест 9 (Відкрита відповідь: фільтр швидкості)', earned: q9ok ? 1 : 0, max: 1 });

    // 5. Тест 10 відкрита відповідь (age)
    const q10raw = document.getElementById('q10-input').value.trim().toLowerCase().replace('.', '');
    const q10ok = (q10raw === 'age');
    if (q10ok) totalPoints += 1;
    details.push({ label: 'Тест 10 (Відкрита відповідь: властивість age)', earned: q10ok ? 1 : 0, max: 1 });

    // 6. Практичне завдання 1 (3 бали: по 1 за кожен крок)
    let p1pts = 0;
    if (document.getElementById('p1-1').value === 'for') p1pts += 1;
    if (document.getElementById('p1-2').value === 'cond') p1pts += 1;
    if (document.getElementById('p1-3').value === 'print') p1pts += 1;
    totalPoints += p1pts;
    details.push({ label: 'Практика 1 («Мій плейлист»)', earned: p1pts, max: 3 });

    // 7. Практичне завдання 2 (3 бали: по 1 за кожен крок)
    let p2pts = 0;
    if (document.getElementById('p2-1').value === 'init') p2pts += 1;
    if (document.getElementById('p2-2').value === 'loop') p2pts += 1;
    if (document.getElementById('p2-3').value === 'add') p2pts += 1;
    totalPoints += p2pts;
    details.push({ label: 'Практика 2 («Вартість покупок»)', earned: p2pts, max: 3 });

    // 8. Практичне завдання 3 (4 бали: по 1 за кожне підпитання)
    let p3pts = 0;
    if (document.getElementById('p3-1').value === '4') p3pts += 1;
    if (document.getElementById('p3-2').value === 'Сніжок') p3pts += 1;
    if (document.getElementById('p3-3').value === '2') p3pts += 1;
    if (document.getElementById('p3-4').value === '12') p3pts += 1;
    totalPoints += p3pts;
    details.push({ label: 'Практика 3 («Тварини у притулку»)', earned: p3pts, max: 4 });

    // Переведення 20 балів у 10 шкільних (ділення на 2)
    const schoolGrade = Number((totalPoints / 2).toFixed(1)).toString().replace('.0', '');

    state.evaluated = true;
    state.rawScore = totalPoints;
    state.schoolGrade = schoolGrade;

    // Оновлення інтерфейсу
    document.getElementById('live-score-pill').textContent = `Бали: ${totalPoints} / 20`;
    updateReportHeader();
    document.getElementById('rep-raw-score').textContent = `${totalPoints} / 20`;
    document.getElementById('rep-school-grade').textContent = `${schoolGrade} / 10`;

    const banner = document.getElementById('rep-feedback-banner');
    if (totalPoints >= 17) {
        banner.textContent = 'Чудовий результат! Ти відмінно розібралася з колекціями об'єктів!';
    } else if (totalPoints >= 12) {
        banner.textContent = 'Добра робота! Основні дії з колекціями засвоєно успішно.';
    } else if (totalPoints >= 6) {
        banner.textContent = 'Непоганий старт! Можеш переглянути симулятори на Аркуші 2 і спробувати покращити результат.';
    } else {
        banner.textContent = 'Варто ще раз переглянути приклади на Аркуші 2 («Теорія») і повторити спробу.';
    }

    const listEl = document.getElementById('rep-details-list');
    listEl.innerHTML = '';
    details.forEach(item => {
        const row = document.createElement('div');
        let statusClass = 'fail';
        if (item.earned === item.max) statusClass = 'ok';
        else if (item.earned > 0) statusClass = 'partial';

        row.className = `detail-item ${statusClass}`;
        row.innerHTML = `<span>${item.label}</span><strong>${item.earned} / ${item.max} б.</strong>`;
        listEl.appendChild(row);
    });

    // Формування тексту звіту для копіювання / завантаження
    const dateStr = new Date().toLocaleDateString('uk-UA');
    let reportLines = [
        'ЗВІТ ПРО ВИКОНАННЯ НАВЧАЛЬНОЇ РОБОТИ',
        'Предмет: Інформатика (ООП, 9 клас)',
        'Тема: Опрацювання елементів колекції',
        `Учениця: ${state.studentName}`,
        `Клас: ${state.studentClass}`,
        `Дата: ${dateStr}`,
        '----------------------------------------',
        `Набрано балів: ${totalPoints} з 20`,
        `Оцінка (за 10-бальною шкалою): ${schoolGrade} з 10`,
        '----------------------------------------',
        'Деталізація:'
    ];
    details.forEach(d => {
        reportLines.push(`- ${d.label}: ${d.earned}/${d.max} б.`);
    });
    state.reportText = reportLines.join('
');
}

// Копіювання звіту у буфер обміну
document.getElementById('copy-report-btn').addEventListener('click', async () => {
    if (!state.evaluated) {
        alert('Спочатку заверши роботу на Аркуші 3!');
        return;
    }
    try {
        await navigator.clipboard.writeText(state.reportText);
        const statusEl = document.getElementById('copy-status');
        statusEl.classList.remove('hidden');
        setTimeout(() => statusEl.classList.add('hidden'), 4000);
    } catch (err) {
        alert('Не вдалося скопіювати автоматично. Скористайся кнопкою завантаження файлу нижче.');
    }
});

// Завантаження звіту у вигляді .txt файлу
document.getElementById('download-report-btn').addEventListener('click', () => {
    if (!state.evaluated) {
        alert('Спочатку заверши роботу на Аркуші 3!');
        return;
    }
    const blob = new Blob([state.reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = state.studentName.replace(/\s+/g, '_') || 'uchenytsya';
    a.href = url;
    a.download = `Zvit_OOP_9klas_${safeName}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});
