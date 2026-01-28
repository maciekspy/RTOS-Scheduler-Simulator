window.Scheduler = window.Scheduler || {};

Scheduler.UI = {
    init: function() {
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });

        this.taskListBody = document.getElementById('taskListBody');
        this.statsTableBody = document.getElementById('statsTableBody');
        this.statsTableFooter = document.getElementById('statsTableFooter');
        this.addTaskForm = document.getElementById('addTaskForm');
        this.editingRowId = null;
        this.zoomInput = document.getElementById('zoomInput');
        this.currentZoom = 1.0;
        this.lastSchedule = null;
        this.tasks = [];
        this.editingColorTaskId = null;
        this.colorPicker = document.getElementById('taskColorPicker');
    },

    renderTaskList: function(tasks) {
        this.tasks = tasks; 
        const t = Scheduler.Utils.t;
        const hexToRgba = Scheduler.Utils.hexToRgba;
        
        this.taskListBody.innerHTML = '';
        tasks.sort((a,b) => a.id - b.id); 
        
        tasks.forEach(task => {
            const tr = document.createElement('tr');
            const bgColor = hexToRgba(task.color, 0.15); 
            tr.style.backgroundColor = bgColor;

            if (this.editingRowId === task.id) {
                const mStart = task.mutex ? task.mutex.start : '';
                const mDur = task.mutex ? task.mutex.duration : '';
                const tPeriod = task.period || 0;
                const tDeadline = task.deadline || 0;
                tr.innerHTML = `
                    <td><input type="text" class="form-control form-control-sm edit-name" value="${task.name}"></td>
                    <td><input type="number" class="form-control form-control-sm edit-priority" value="${task.priority}" min="1" style="width: 50px;"></td>
                    <td><input type="number" class="form-control form-control-sm edit-period" value="${tPeriod}" min="0" style="width: 50px;" title="${t('period_label')}"></td>
                    <td><input type="number" class="form-control form-control-sm edit-deadline" value="${tDeadline}" min="0" style="width: 50px;" title="${t('deadline_label')}"></td>
                    <td><input type="number" class="form-control form-control-sm edit-arrival" value="${task.arrival}" min="0" style="width: 50px;"></td>
                    <td><input type="number" class="form-control form-control-sm edit-burst" value="${task.burst}" min="1" style="width: 50px;"></td>
                    <td>
                        <div class="input-group input-group-sm" style="width: 100px;">
                            <input type="number" class="form-control edit-mutex-start" placeholder="S" value="${mStart}" title="${t('mutex_start_label')}">
                            <input type="number" class="form-control edit-mutex-dur" placeholder="D" value="${mDur}" title="${t('mutex_duration_label')}">
                        </div>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-success save-btn me-1" data-id="${task.id}">${t('btn_save')}</button>
                        <button class="btn btn-sm btn-secondary cancel-btn" data-id="${task.id}">${t('btn_cancel')}</button>
                    </td>
                `;
            } else {
                const mutexInfo = task.mutex ? `<span class="badge bg-secondary">S:${task.mutex.start} L:${task.mutex.duration}</span>` : '<span class="text-muted">-</span>';
                const periodInfo = task.period && task.period > 0 ? task.period : '<span class="text-muted">-</span>';
                const deadlineInfo = task.deadline && task.deadline > 0 ? task.deadline : '<span class="text-muted">-</span>';
                
                tr.innerHTML = `
                    <td><span class="badge task-badge" data-id="${task.id}" style="background-color: ${task.color}; cursor: pointer; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,0.5);" title="${t('click_to_pick')}">${task.name}</span></td>
                    <td>${task.priority}</td>
                    <td>${periodInfo}</td>
                    <td>${deadlineInfo}</td>
                    <td>${task.arrival}</td>
                    <td>${task.burst}</td>
                    <td>${mutexInfo}</td>
                    <td>
                        <button class="btn btn-sm btn-primary edit-btn me-1" data-id="${task.id}">${t('btn_edit')}</button>
                        <button class="btn btn-sm btn-danger delete-btn" data-id="${task.id}">${t('btn_delete')}</button>
                    </td>
                `;
            }
            this.taskListBody.appendChild(tr);
        });
    },

    calculateAndRenderStats: function(schedule, tasks) {
        const t = Scheduler.Utils.t;
        this.statsTableBody.innerHTML = '';
        this.statsTableFooter.innerHTML = '';
        
        if (!schedule || schedule.length === 0) return;

        let stats = {};
        let totalIdle = 0;
        
        tasks.forEach(t => {
            stats[t.name] = {
                arrival: t.arrival,
                completion: 0,
                firstRun: -1,
                waiting: 0,
                burst: t.burst
            };
        });

        schedule.forEach(block => {
            if (block.type === 'idle') {
                totalIdle += (block.end - block.start);
                return;
            }
            if (!stats[block.task]) return; 
            
            if (block.type === 'waiting' || block.type === 'blocked') {
                stats[block.task].waiting += (block.end - block.start);
            } else {
                if (stats[block.task].firstRun === -1) {
                    stats[block.task].firstRun = block.start;
                }
                if (block.end > stats[block.task].completion) {
                    stats[block.task].completion = block.end;
                }
            }
        });

        let totalTurnaround = 0;
        let totalWaiting = 0;
        let totalResponse = 0;
        let count = 0;

        tasks.forEach(t => {
            const s = stats[t.name];
            if (s.firstRun === -1) {
                const tr = document.createElement('tr');
                tr.innerHTML = `<td>${t.name}</td><td>${s.arrival}</td><td colspan="4" class="text-muted">${t('stats_did_not_exec')}</td>`;
                this.statsTableBody.appendChild(tr);
                return;
            }

            const turnaround = s.completion - s.arrival;
            const response = s.firstRun - s.arrival;
            
            totalTurnaround += turnaround;
            totalWaiting += s.waiting;
            totalResponse += response;
            count++;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><span class="badge" style="background-color: ${t.color}">${t.name}</span></td>
                <td>${s.arrival}</td>
                <td>${s.completion}</td>
                <td>${turnaround}</td>
                <td>${s.waiting}</td>
                <td>${response}</td>
            `;
            this.statsTableBody.appendChild(tr);
        });

        if (totalIdle > 0) {
            const tr = document.createElement('tr');
            tr.className = 'table-secondary italic';
            tr.innerHTML = `<td><em>Idle</em></td><td>-</td><td>-</td><td>-</td><td><strong>${totalIdle}</strong></td><td>-</td>`;
            this.statsTableBody.appendChild(tr);
        }

        if (count > 0) {
            this.statsTableFooter.innerHTML = `
                <tr>
                    <td colspan="3">${t('stats_average')}</td>
                    <td>${(totalTurnaround / count).toFixed(2)}</td>
                    <td>${(totalWaiting / count).toFixed(2)}</td>
                    <td>${(totalResponse / count).toFixed(2)}</td>
                </tr>
            `;
        }
    },

    updateZoom: function(newZoom) {
        this.currentZoom = Math.min(Math.max(newZoom, 0.1), 5.0);
        const zoomPct = Math.round(this.currentZoom * 100);
        if (document.activeElement !== this.zoomInput) {
            this.zoomInput.value = zoomPct + '%';
        }
        if (this.lastSchedule) {
            Scheduler.Chart.drawGanttChart(this.lastSchedule, this.tasks, document.getElementById('ganttChart'), this.currentZoom);
        }
    }
};