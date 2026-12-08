(function () {
    const state = {
        studentName: '',
        studentClass: '',
        evaluated: false,
        rawScore: 0,
        schoolGrade: '0',
        reportText: ''
    };

    function safeGetStorage(key) {
        try {
            return window.localStorage ? window.localStorage.getItem(key) : null;
        } catch (e) {
            return null;
        }
    }

    function safeSetStorage(key, value) {
        try {
            if (window.localStorage) {
                window.localStorage.setItem(key, value);
            }
        } catch (e) {
            // Ігноруємо обмеження сховища
        }
    }

    function switchTab(tabId) {
        const sheets = document.querySelectorAll('.sheet');
        const buttons = document.querySelectorAll('.tab-btn');

        sheets.forEach(function (s) {
            s.classList.remove('active');
        });
        buttons.forEach(function (b) {
            b.classList.remove('active');
        });

        const targetSheet = document.getElementById(tabId);
        const targetBtn = document.getElementById('nav-' + tabId);
        if (targetSheet) {
            targetSheet.classList.add('active');
        }
        if (targetBtn) {
            targetBtn.classList.add('active');
        }

        try {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (e) {
            window.scrollTo(0, 0);
        }
    }

    function updateReportHeader() {
        const repName = document.getElementById('rep-name');
        const repClass = document.getElementById('rep-class');
        const repDate = document.getElementById('rep-date');

        if (repName) repName.textContent = state.studentName || 'Не вказано';
        if (repClass) repClass.textContent = state.studentClass || 'Не вказано';
        if (repDate) repDate.textContent = new Date().toLocaleDateString('uk-UA');
    }

    function handleStartClick() {
        const nameInput = document.getElementById('student-name');
        const classSelect = document.getElementById('student-class');
        const formError = document.getElementById('form-error');

        const nameVal = nameInput ? nameInput.value.trim() : '';
        const classVal = classSelect ? classSelect.value.trim() : '';

        if (!nameVal || !classVal) {
            if (formError) {
                formError.textContent = "Будь ласка, впиши своє ім'я та обери клас, щоб розпочати.";
                formError.classList.remove('hidden');
            }
            return;
        }

        if (formError) {
            formError.classList.add('hidden');
        }

        state.studentName = nameVal;
        state.studentClass = classVal;
        safeSetStorage('db9_name', nameVal);
        safeSetStorage('db9_class', classVal);

        updateReportHeader();
        switchTab('sheet2');
    }

    function initSimulators() {
        // Симулятор 1: Записи та поля таблиці БД
        const sim1Data = [
            { id: '1', name: 'Зошит', category: 'Канцтовари', price: '25 грн' },
            { id: '2', name: 'Фарби', category: 'Творчість', price: '80 грн' },
            { id: '3', name: 'Ручка', category: 'Канцтовари', price: '15 грн' }
        ];
        const propLabels = {
            name: 'Назва',
            category: 'Категорія',
            price: 'Ціна'
        };
        let sim1Idx = 0;
        let sim1Prop = 'name';

        function renderSim1() {
            document.querySelectorAll('#sim1-cards .obj-chip').forEach(function (chip, i) {
                chip.classList.toggle('active', i === sim1Idx);
            });
            const out = document.getElementById('sim1-output');
            if (out) {
                const rec = sim1Data[sim1Idx];
                const val = rec[sim1Prop];
                out.innerHTML = 'Запис #' + rec.id + ', поле <strong>' + propLabels[sim1Prop] + '</strong> → <strong>' + val + '</strong>';
            }
        }

        document.querySelectorAll('#sim1-cards .obj-chip').forEach(function (chip) {
            chip.addEventListener('click', function () {
                sim1Idx = parseInt(chip.getAttribute('data-idx'), 10) || 0;
                renderSim1();
            });
        });

        document.querySelectorAll('.sim1-prop').forEach(function (btn) {
            btn.addEventListener('click', function () {
                sim1Prop = btn.getAttribute('data-prop') || 'name';
                renderSim1();
            });
        });

        // Симулятор 2: Перегляд записів таблиці «Книги»
        const sim2Books = [
            { title: '«Основи БД»', pages: '140 стор.' },
            { title: '«Алгоритми»', pages: '220 стор.' },
            { title: '«SQL довідник»', pages: '95 стор.' }
        ];
        let sim2Step = -1;

        function renderSim2() {
            sim2Books.forEach(function (_, idx) {
                const el = document.getElementById('s2-item-' + idx);
                if (el) {
                    el.classList.toggle('current', idx === sim2Step);
                }
            });
            const out = document.getElementById('sim2-output');
            if (!out) return;
            if (sim2Step === -1) {
                out.innerHTML = 'Натисни кнопку нижче, щоб почати перегляд записів.';
            } else {
                const b = sim2Books[sim2Step];
                out.innerHTML = 'Опрацьовано запис ' + (sim2Step + 1) + ' із 3: <strong>' + b.title + '</strong> (' + b.pages + ')';
            }
        }

        const stepBtn = document.getElementById('sim2-step-btn');
        const resetBtn = document.getElementById('sim2-reset-btn');
        if (stepBtn) {
            stepBtn.addEventListener('click', function () {
                sim2Step = (sim2Step + 1) % sim2Books.length;
                renderSim2();
            });
        }
        if (resetBtn) {
            resetBtn.addEventListener('click', function () {
                sim2Step = -1;
                renderSim2();
            });
        }

        // Симулятор 3: Фільтрація записів таблиці «Учні»
        const sim3Records = [
            { name: 'Оля • Робототехніка', score: 11, club: 'robot' },
            { name: 'Максим • Шахи', score: 7, club: 'chess' },
            { name: 'Дарина • Робототехніка', score: 12, club: 'robot' },
            { name: 'Іван • Футбол', score: 8, club: 'football' }
        ];

        function renderSim3(cond) {
            const listEl = document.getElementById('sim3-list');
            const codeEl = document.getElementById('sim3-code');
            if (!listEl || !codeEl) return;

            listEl.innerHTML = '';

            sim3Records.forEach(function (rec) {
                let match = true;
                if (cond === 'high') match = rec.score >= 10;
                if (cond === 'club') match = rec.club === 'robot';

                const pill = document.createElement('div');
                pill.className = 'student-pill ' + (match ? 'matched' : 'dimmed');
                pill.innerHTML = '<span>' + rec.name + '</span><strong>' + rec.score + ' б.</strong>';
                listEl.appendChild(pill);
            });

            if (cond === 'all') codeEl.innerHTML = 'Умова вибірки: усі 4 записи таблиці';
            if (cond === 'high') codeEl.innerHTML = 'Умова вибірки: <code>Бал &gt;= 10</code> → відібрано 2 записи';
            if (cond === 'club') codeEl.innerHTML = 'Умова вибірки: <code>Гурток = "Робототехніка"</code> → відібрано 2 записи';
        }

        document.querySelectorAll('.sim3-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                document.querySelectorAll('.sim3-btn').forEach(function (b) {
                    b.classList.remove('active');
                });
                btn.classList.add('active');
                renderSim3(btn.getAttribute('data-cond') || 'all');
            });
        });
        renderSim3('all');

        // Симулятор 4: Підсумкові обчислення (кількість та сума)
        let orderRecords = [];
        function renderSim4() {
            const out = document.getElementById('sim4-output');
            if (!out) return;
            const total = orderRecords.reduce(function (acc, item) {
                return acc + item.price;
            }, 0);
            const names = orderRecords.length
                ? orderRecords.map(function (i) { return i.name; }).join(', ')
                : 'записів немає';
            out.innerHTML =
                'Кількість записів: <strong>' + orderRecords.length + '</strong> (' + names + ').<br>' +
                'Загальна сума: <strong>' + total + ' грн</strong>.';
        }

        document.querySelectorAll('.sim4-add').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const name = btn.getAttribute('data-name') || 'Запис';
                const price = parseInt(btn.getAttribute('data-price'), 10) || 0;
                orderRecords.push({ name: name, price: price });
                renderSim4();
            });
        });

        const clearBtn = document.getElementById('sim4-clear');
        if (clearBtn) {
            clearBtn.addEventListener('click', function () {
                orderRecords = [];
                renderSim4();
            });
        }
    }

    function getRadioVal(name) {
        const checked = document.querySelector('input[name="' + name + '"]:checked');
        return checked ? checked.value : '';
    }

    function evaluateWork() {
        let totalPoints = 0;
        const details = [];

        const singleTests = [
            { id: 'q1', label: 'Тест 1 (Таблиця як колекція даних)', correct: 'a' },
            { id: 'q2', label: 'Тест 2 (Поняття запису)', correct: 'b' },
            { id: 'q3', label: 'Тест 3 (Поняття поля)', correct: 'a' },
            { id: 'q4', label: 'Тест 4 (Фільтрація за умовою)', correct: 'b' },
            { id: 'q5', label: 'Тест 5 (Кількість записів)', correct: 'a' },
            { id: 'q6', label: 'Тест 6 (Ключове поле)', correct: 'b' }
        ];

        singleTests.forEach(function (t) {
            const ans = getRadioVal(t.id);
            const ok = ans === t.correct;
            if (ok) totalPoints += 1;
            details.push({ label: t.label, earned: ok ? 1 : 0, max: 1 });
        });

        const q7ok = (
            document.getElementById('q7-1').value === 'table' &&
            document.getElementById('q7-2').value === 'record' &&
            document.getElementById('q7-3').value === 'field'
        );
        if (q7ok) totalPoints += 1;
        details.push({ label: 'Тест 7 (Співвідношення: елементи таблиці БД)', earned: q7ok ? 1 : 0, max: 1 });

        const q8ok = (
            document.getElementById('q8-1').value === 'filter' &&
            document.getElementById('q8-2').value === 'sum' &&
            document.getElementById('q8-3').value === 'sort'
        );
        if (q8ok) totalPoints += 1;
        details.push({ label: 'Тест 8 (Співвідношення: операції над даними)', earned: q8ok ? 1 : 0, max: 1 });

        const q9raw = document.getElementById('q9-input').value.trim();
        const q9ok = (q9raw === '2');
        if (q9ok) totalPoints += 1;
        details.push({ label: 'Тест 9 (Відкрита відповідь: фільтрація поїздок)', earned: q9ok ? 1 : 0, max: 1 });

        const q10raw = document.getElementById('q10-input').value.trim().toLowerCase().replace(/[.!?]/g, '');
        const q10ok = (q10raw === 'запис' || q10raw === 'рядок');
        if (q10ok) totalPoints += 1;
        details.push({ label: 'Тест 10 (Відкрита відповідь: рядок таблиці БД)', earned: q10ok ? 1 : 0, max: 1 });

        let p1pts = 0;
        if (document.getElementById('p1-1').value === 'books') p1pts += 1;
        if (document.getElementById('p1-2').value === 'cond') p1pts += 1;
        if (document.getElementById('p1-3').value === 'show') p1pts += 1;
        totalPoints += p1pts;
        details.push({ label: 'Практика 1 («Шкільна бібліотека»)', earned: p1pts, max: 3 });

        let p2pts = 0;
        if (document.getElementById('p2-1').value === 'init') p2pts += 1;
        if (document.getElementById('p2-2').value === 'loop') p2pts += 1;
        if (document.getElementById('p2-3').value === 'add') p2pts += 1;
        totalPoints += p2pts;
        details.push({ label: 'Практика 2 («Продажі у шкільному буфеті»)', earned: p2pts, max: 3 });

        let p3pts = 0;
        if (document.getElementById('p3-1').value === '4') p3pts += 1;
        if (document.getElementById('p3-2').value === 'Ботанічний сад') p3pts += 1;
        if (document.getElementById('p3-3').value === '3') p3pts += 1;
        if (document.getElementById('p3-4').value === '500') p3pts += 1;
        totalPoints += p3pts;
        details.push({ label: 'Практика 3 («Екскурсії 9 класу»)', earned: p3pts, max: 4 });

        const schoolGrade = Number((totalPoints / 2).toFixed(1)).toString().replace('.0', '');

        state.evaluated = true;
        state.rawScore = totalPoints;
        state.schoolGrade = schoolGrade;

        const pill = document.getElementById('live-score-pill');
        if (pill) pill.textContent = 'Бали: ' + totalPoints + ' / 20';

        updateReportHeader();
        document.getElementById('rep-raw-score').textContent = totalPoints + ' / 20';
        document.getElementById('rep-school-grade').textContent = schoolGrade + ' / 10';

        const banner = document.getElementById('rep-feedback-banner');
        if (totalPoints >= 17) {
            banner.textContent = 'Чудовий результат! Ти впевнено опрацьовуєш колекції даних у базах даних!';
        } else if (totalPoints >= 12) {
            banner.textContent = 'Добра робота! Основні поняття та операції з таблицями БД засвоєно успішно.';
        } else if (totalPoints >= 6) {
            banner.textContent = 'Непоганий старт! Можеш переглянути симулятори на Аркуші 2 і спробувати покращити результат.';
        } else {
            banner.textContent = 'Варто ще раз переглянути матеріали на Аркуші 2 («Теорія») і повторити спробу.';
        }

        const listEl = document.getElementById('rep-details-list');
        listEl.innerHTML = '';
        details.forEach(function (item) {
            const row = document.createElement('div');
            let statusClass = 'fail';
            if (item.earned === item.max) statusClass = 'ok';
            else if (item.earned > 0) statusClass = 'partial';

            row.className = 'detail-item ' + statusClass;
            row.innerHTML = '<span>' + item.label + '</span><strong>' + item.earned + ' / ' + item.max + ' б.</strong>';
            listEl.appendChild(row);
        });

        const dateStr = new Date().toLocaleDateString('uk-UA');
        const reportLines = [
            'ЗВІТ ПРО ВИКОНАННЯ НАВЧАЛЬНОЇ РОБОТИ',
            'Предмет: Інформатика (Бази даних, 9 клас)',
            'Тема: Опрацювання елементів колекції даних',
            'Учениця: ' + state.studentName,
            'Клас: ' + state.studentClass,
            'Дата: ' + dateStr,
            '----------------------------------------',
            'Набрано балів: ' + totalPoints + ' з 20',
            'Оцінка (за 10-бальною шкалою): ' + schoolGrade + ' з 10',
            '----------------------------------------',
            'Деталізація:'
        ];
        details.forEach(function (d) {
            reportLines.push('- ' + d.label + ': ' + d.earned + '/' + d.max + ' б.');
        });
        state.reportText = reportLines.join('
');
    }

    function finishWork() {
        const nameInput = document.getElementById('student-name');
        const classSelect = document.getElementById('student-class');
        const currentName = nameInput ? nameInput.value.trim() : '';
        const currentClass = classSelect ? classSelect.value.trim() : '';

        if (currentName) state.studentName = currentName;
        if (currentClass) state.studentClass = currentClass;

        if (!state.studentName || !state.studentClass) {
            alert('Спочатку заповни ПІБ та клас на Аркуші 1!');
            switchTab('sheet1');
            return;
        }

        evaluateWork();
        switchTab('sheet4');
    }

    function copyReport() {
        if (!state.evaluated) {
            alert('Спочатку заверши роботу на Аркуші 3!');
            return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(state.reportText).then(function () {
                const statusEl = document.getElementById('copy-status');
                if (statusEl) {
                    statusEl.classList.remove('hidden');
                    setTimeout(function () {
                        statusEl.classList.add('hidden');
                    }, 4000);
                }
            }).catch(function () {
                alert('Не вдалося скопіювати автоматично. Скористайся кнопкою завантаження файлу нижче.');
            });
        } else {
            alert('Не вдалося скопіювати автоматично. Скористайся кнопкою завантаження файлу нижче.');
        }
    }

    function downloadReport() {
        if (!state.evaluated) {
            alert('Спочатку заверши роботу на Аркуші 3!');
            return;
        }
        const blob = new Blob([state.reportText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const safeName = (state.studentName || 'uchenytsya').replace(/\s+/g, '_');
        a.href = url;
        a.download = 'Zvit_BD_9klas_' + safeName + '.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    window.dbApp = {
        switchTab: switchTab,
        handleStartClick: handleStartClick,
        finishWork: finishWork,
        copyReport: copyReport,
        downloadReport: downloadReport
    };

    function initApp() {
        const nameInput = document.getElementById('student-name');
        const classSelect = document.getElementById('student-class');

        const savedName = safeGetStorage('db9_name');
        const savedClass = safeGetStorage('db9_class');
        if (savedName && nameInput) {
            nameInput.value = savedName;
            state.studentName = savedName;
        }
        if (savedClass && classSelect) {
            classSelect.value = savedClass;
            state.studentClass = savedClass;
        }

        updateReportHeader();
        initSimulators();

        if (nameInput) {
            nameInput.addEventListener('keydown', function (e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    handleStartClick();
                }
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
})();
