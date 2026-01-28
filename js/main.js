document.addEventListener('DOMContentLoaded', () => {
    window.Scheduler.currentLang = 'en';
    const langSelect = document.getElementById('langSelect');
    const colorPicker = document.getElementById('taskColorPicker');
    
    const UI = Scheduler.UI;
    const Utils = Scheduler.Utils;
    const Simulation = Scheduler.Simulation;
    const Chart = Scheduler.Chart;

    UI.init();

    const algorithmSelect = document.getElementById('algorithmSelect');
    algorithmSelect.innerHTML = '';
    Simulation.ALGORITHMS.forEach(algo => {
        const option = document.createElement('option');
        option.value = algo.value;
        option.setAttribute('data-i18n', algo.key);
        option.textContent = Utils.t(algo.key);
        algorithmSelect.appendChild(option);
    });

    let tasks = [];
    const c1 = Utils.getDistinctColor([]);
    tasks.push({ id: 1, name: 'T1', priority: 1, period: 20, deadline: 20, arrival: 0, burst: 5, color: c1 });
    const c2 = Utils.getDistinctColor([c1]);
    tasks.push({ id: 2, name: 'T2', priority: 2, period: 30, deadline: 30, arrival: 0, burst: 7, color: c2 });
    const c3 = Utils.getDistinctColor([c1, c2]);
    tasks.push({ id: 3, name: 'T3', priority: 3, period: 40, deadline: 40, arrival: 0, burst: 4, color: c3 });

    UI.renderTaskList(tasks);

    function updateLanguage(lang) {
        window.Scheduler.currentLang = lang;
        const t = Utils.t;
        
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const text = t(key);
            
            if (el.tagName === 'INPUT' && (el.type === 'submit' || el.type === 'button')) {
                el.value = text;
            } else if (el.hasAttribute('data-bs-toggle') && el.getAttribute('data-bs-toggle') === 'tooltip') {
                el.setAttribute('data-bs-title', text);
                const tooltip = bootstrap.Tooltip.getInstance(el);
                if (tooltip) tooltip.setContent({ '.tooltip-inner': text });
            } else {
                el.textContent = text;
            }
        });

        UI.renderTaskList(tasks);
        if (UI.lastSchedule) {
            UI.calculateAndRenderStats(UI.lastSchedule, tasks);
        }
    }

    langSelect.addEventListener('change', (e) => {
        updateLanguage(e.target.value);
    });

    document.getElementById('addTaskForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('taskName').value;
        const priority = parseInt(document.getElementById('priority').value);
        const period = document.getElementById('period').value ? parseInt(document.getElementById('period').value) : 0;
        const deadline = document.getElementById('deadline').value ? parseInt(document.getElementById('deadline').value) : 0;
        const arrival = parseInt(document.getElementById('arrivalTime').value);
        const burst = parseInt(document.getElementById('burstTime').value);
        
        const mStartStr = document.getElementById('mutexStart').value;
        const mDurStr = document.getElementById('mutexDuration').value;
        let mutex = null;
        if (mStartStr !== '' && mDurStr !== '') {
            mutex = { start: parseInt(mStartStr), duration: parseInt(mDurStr) };
        }

        const usedColors = tasks.map(t => t.color);
        const newColor = Utils.getDistinctColor(usedColors);

        const task = {
            id: Date.now(),
            name, priority, period, deadline, arrival, burst, mutex, color: newColor
        };
        tasks.push(task);
        e.target.reset();
        document.getElementById('taskName').focus();
        UI.renderTaskList(tasks);
    });

    document.getElementById('clearTasksBtn').addEventListener('click', () => {
        tasks = [];
        UI.lastSchedule = null;
        UI.editingRowId = null;
        UI.renderTaskList(tasks);
        Snap('#ganttChart').clear();
        document.getElementById('statsTableBody').innerHTML = '';
        document.getElementById('statsTableFooter').innerHTML = '';
    });

    const scenarioDropdown = document.getElementById('scenarioDropdown');
    const scenarios = window.Scheduler.Scenarios || [];

    function populateScenarios() {
        scenarioDropdown.innerHTML = '';
        const t = Utils.t;
        scenarios.forEach(scen => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.className = 'dropdown-item';
            a.href = '#';
            a.textContent = t(scen.labelKey);
            a.setAttribute('data-id', scen.id);
            a.addEventListener('click', (e) => {
                e.preventDefault();
                loadScenario(scen);
            });
            li.appendChild(a);
            scenarioDropdown.appendChild(li);
        });
    }

    function loadScenario(scen) {
        tasks = JSON.parse(JSON.stringify(scen.tasks));
        
        document.getElementById('algorithmSelect').value = scen.algorithm;
        if (scen.settings.quantum) {
            document.getElementById('timeQuantum').value = scen.settings.quantum;
        }
        if (scen.settings.duration) {
            document.getElementById('simDuration').value = scen.settings.duration;
        }

        UI.editingRowId = null;
        UI.renderTaskList(tasks);
        
        setTimeout(() => document.getElementById('simulateBtn').click(), 100);
    }

    populateScenarios();

    const originalUpdateLanguage = updateLanguage; 
    langSelect.addEventListener('change', () => {
        populateScenarios();
    });

    document.getElementById('taskListBody').addEventListener('click', (e) => {
        const target = e.target;

        if (target.classList.contains('delete-btn')) {
            const id = parseInt(target.dataset.id);
            const index = tasks.findIndex(t => t.id === id);
            if (index !== -1) tasks.splice(index, 1);
            if (UI.editingRowId === id) UI.editingRowId = null;
            UI.renderTaskList(tasks);
        }
        
        if (target.classList.contains('edit-btn')) {
            UI.editingRowId = parseInt(target.dataset.id);
            UI.renderTaskList(tasks);
        }

        if (target.classList.contains('cancel-btn')) {
            UI.editingRowId = null;
            UI.renderTaskList(tasks);
        }

        if (target.classList.contains('save-btn')) {
            const id = parseInt(target.dataset.id);
            const row = target.closest('tr');
            
            const newName = row.querySelector('.edit-name').value;
            const newPriority = parseInt(row.querySelector('.edit-priority').value);
            const newPeriod = parseInt(row.querySelector('.edit-period').value);
            const newDeadline = parseInt(row.querySelector('.edit-deadline').value);
            const newArrival = parseInt(row.querySelector('.edit-arrival').value);
            const newBurst = parseInt(row.querySelector('.edit-burst').value);
            
            const mStartStr = row.querySelector('.edit-mutex-start').value;
            const mDurStr = row.querySelector('.edit-mutex-dur').value;
            let newMutex = null;
            if (mStartStr !== '' && mDurStr !== '') {
                newMutex = { start: parseInt(mStartStr), duration: parseInt(mDurStr) };
            }

            const task = tasks.find(t => t.id === id);
            if (task) {
                task.name = newName;
                task.priority = newPriority;
                task.period = newPeriod;
                task.deadline = newDeadline;
                task.arrival = newArrival;
                task.burst = newBurst;
                task.mutex = newMutex;
            }
            UI.editingRowId = null;
            UI.renderTaskList(tasks);
        }

        if (target.closest('.task-badge')) {
            const badge = target.closest('.task-badge');
            UI.editingColorTaskId = parseInt(badge.dataset.id);
            const task = tasks.find(t => t.id === UI.editingColorTaskId);
            if (task) {
                const rect = badge.getBoundingClientRect();
                colorPicker.style.left = (rect.left + window.scrollX) + 'px';
                colorPicker.style.top = (rect.top + window.scrollY) + 'px';
                colorPicker.value = task.color; 
                colorPicker.showPicker ? colorPicker.showPicker() : colorPicker.click();
            }
        }
    });

    colorPicker.addEventListener('input', (e) => {
        if (UI.editingColorTaskId !== null) {
            const task = tasks.find(t => t.id === UI.editingColorTaskId);
            if (task) {
                task.color = e.target.value;
                UI.renderTaskList(tasks);
                if (UI.lastSchedule) Chart.drawGanttChart(UI.lastSchedule, tasks, document.getElementById('ganttChart'), UI.currentZoom);
            }
        }
    });

    document.getElementById('simulateBtn').addEventListener('click', () => {
        const algorithm = document.getElementById('algorithmSelect').value;
        const quantum = parseInt(document.getElementById('timeQuantum').value);
        const simDuration = parseInt(document.getElementById('simDuration').value) || 50;
        
        if (tasks.length === 0) {
            alert(Utils.t('alert_no_tasks'));
            return;
        }
        
        let schedule = [];
        if (algorithm === 'rr') {
            schedule = Simulation.runRoundRobin(tasks, quantum);
        } else if (algorithm === 'priority') {
            schedule = Simulation.runPriorityPreemptive(tasks, false);
        } else if (algorithm === 'priority_inheritance') {
            schedule = Simulation.runPriorityPreemptive(tasks, true);
        } else if (algorithm === 'rm') {
            schedule = Simulation.runRateMonotonic(tasks, simDuration);
        } else if (algorithm === 'edf') {
            schedule = Simulation.runEarliestDeadlineFirst(tasks, simDuration);
        }
        
        UI.lastSchedule = schedule;
        Chart.drawGanttChart(schedule, tasks, document.getElementById('ganttChart'), UI.currentZoom);
        UI.calculateAndRenderStats(schedule, tasks);
    });

    document.getElementById('zoomInBtn').addEventListener('click', () => {
        UI.updateZoom(UI.currentZoom + 0.25);
    });

    document.getElementById('zoomOutBtn').addEventListener('click', () => {
        UI.updateZoom(UI.currentZoom - 0.25);
    });

    document.getElementById('zoomInput').addEventListener('change', (e) => {
        let val = parseFloat(e.target.value);
        if (isNaN(val)) return;
        if (e.target.value.includes('%')) val /= 100;
        UI.updateZoom(val);
    });

    document.querySelectorAll('#zoomDropdownList .dropdown-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const val = parseFloat(e.target.dataset.value);
            UI.updateZoom(val);
        });
    });

    document.getElementById('ganttChart').parentElement.addEventListener('wheel', (e) => {
        if (e.ctrlKey) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.1 : 0.1;
            UI.updateZoom(UI.currentZoom + delta);
        }
    });

    document.getElementById('saveChartBtn').addEventListener('click', (e) => {
        e.preventDefault();
        const svg = document.getElementById('ganttChart');
        if (svg.childElementCount === 0) {
            alert(Utils.t('alert_no_chart'));
            return;
        }
        Chart.exportToPng(svg, 'rtos_schedule.png');
    });

    updateLanguage(window.Scheduler.currentLang);
});