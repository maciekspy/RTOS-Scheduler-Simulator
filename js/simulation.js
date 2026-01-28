window.Scheduler = window.Scheduler || {};

Scheduler.Simulation = {
    ALGORITHMS: [
        { value: 'rr', key: 'algo_rr' },
        { value: 'priority', key: 'algo_priority' },
        { value: 'priority_inheritance', key: 'algo_priority_inh' },
        { value: 'rm', key: 'algo_rm' },
        { value: 'edf', key: 'algo_edf' }
    ],
    
    runRoundRobin: function(inputTasks, quantum) {
        let remainingTasks = inputTasks.map(t => ({ ...t, remaining: t.burst }));
        remainingTasks.sort((a, b) => a.arrival - b.arrival);
        
        let time = 0;
        let queue = [];
        let schedule = [];
        let completed = 0;
        let n = remainingTasks.length;
        let i = 0;

        while(i < n && remainingTasks[i].arrival <= time) {
            queue.push(remainingTasks[i]);
            i++;
        }
        
        if (queue.length === 0 && i < n) {
            if (remainingTasks[i].arrival > time) {
                schedule.push({ task: "Idle", start: time, end: remainingTasks[i].arrival, type: 'idle' });
                time = remainingTasks[i].arrival;
            }
            while(i < n && remainingTasks[i].arrival <= time) { queue.push(remainingTasks[i]); i++; }
        }

        while (completed < n) {
            if (queue.length === 0) {
                if (i < n) {
                    let next = remainingTasks[i].arrival;
                    if (next > time) {
                        schedule.push({ task: "Idle", start: time, end: next, type: 'idle' });
                        time = next;
                    }
                    while(i < n && remainingTasks[i].arrival <= time) { queue.push(remainingTasks[i]); i++; }
                }
                continue;
            }

            let currentTask = queue.shift();
            let activeAndReady = remainingTasks.filter(t => t.arrival <= time && t.remaining > 0 && t.name !== currentTask.name);
            let executeTime = Math.min(currentTask.remaining, quantum);
            
            schedule.push({ task: currentTask.name, start: time, end: time + executeTime });
            activeAndReady.forEach(t => {
                schedule.push({ task: t.name, start: time, end: time + executeTime, type: 'waiting' });
            });

            time += executeTime;
            currentTask.remaining -= executeTime;

            while(i < n && remainingTasks[i].arrival <= time) { queue.push(remainingTasks[i]); i++; }

            if (currentTask.remaining > 0) {
                queue.push(currentTask);
            } else {
                completed++;
            }
        }
        return this.mergeSchedule(schedule);
    },

    runPriorityPreemptive: function(inputTasks, useInheritance) {
        const t = Scheduler.Utils.t;
        let activeTasks = inputTasks.map(t => ({ 
            ...t, 
            remaining: t.burst,
            executed: 0,
            hasMutex: false
        }));
        
        let mutexHeldBy = null; 
        let time = 0;
        let schedule = [];
        let completedCount = 0;
        let safetyCounter = 0;
        const MAX_CYCLES = 10000;
        
        while(completedCount < activeTasks.length) {
            safetyCounter++;
            if (safetyCounter > MAX_CYCLES) {
                alert(t('alert_cycle_limit'));
                break;
            }

            let readyTasks = activeTasks.filter(t => t.arrival <= time && t.remaining > 0);
            
            if (readyTasks.length === 0) { 
                schedule.push({ task: "Idle", start: time, end: time+1, type: 'idle' });
                time++; 
                continue; 
            }

            let blockedTasks = [];
            readyTasks.forEach(t => {
                if (!t.mutex) {
                     t.isBlocked = false;
                     return;
                }
                let needsMutexNow = (t.executed >= t.mutex.start) && 
                                    (t.executed < t.mutex.start + t.mutex.duration);
                if (needsMutexNow) {
                    if (mutexHeldBy === null || mutexHeldBy === t.id) {
                        t.isBlocked = false;
                    } else {
                        t.isBlocked = true;
                        blockedTasks.push(t);
                    }
                } else {
                    t.isBlocked = false;
                }
            });

            let effectivePriorities = {};
            activeTasks.forEach(t => effectivePriorities[t.id] = t.priority);

            if (useInheritance && mutexHeldBy !== null) {
                let highestBlockedPriority = 999;
                blockedTasks.forEach(bt => {
                    if (bt.priority < highestBlockedPriority) {
                        highestBlockedPriority = bt.priority;
                    }
                });
                let holder = activeTasks.find(t => t.id === mutexHeldBy);
                if (holder && holder.priority > highestBlockedPriority) {
                    effectivePriorities[holder.id] = highestBlockedPriority;
                }
            }

            let candidates = readyTasks.filter(t => !t.isBlocked);
            
            if (candidates.length === 0) {
                blockedTasks.forEach(bt => {
                    schedule.push({ task: bt.name, start: time, end: time+1, type: 'blocked' });
                });
                schedule.push({ task: "Idle", start: time, end: time+1, type: 'idle' });
                time++;
                continue;
            }

            candidates.sort((a,b) => {
                let pA = effectivePriorities[a.id];
                let pB = effectivePriorities[b.id];
                if (pA !== pB) return pA - pB; 
                return a.arrival - b.arrival; 
            });

            let current = candidates[0];

            schedule.push({
                task: current.name,
                start: time,
                end: time + 1,
                priority: effectivePriorities[current.id] 
            });
            blockedTasks.forEach(bt => {
                schedule.push({
                    task: bt.name,
                    start: time,
                    end: time + 1,
                    type: 'blocked'
                });
            });
            readyTasks.forEach(rt => {
                if (rt.id !== current.id && !rt.isBlocked) {
                    schedule.push({
                        task: rt.name,
                        start: time,
                        end: time + 1,
                        type: 'waiting'
                    });
                }
            });

            if (current.mutex) {
                let needsMutex = (current.executed >= current.mutex.start) && 
                                 (current.executed < current.mutex.start + current.mutex.duration);
                if (needsMutex && mutexHeldBy === null) mutexHeldBy = current.id; 
            }

            current.remaining--;
            current.executed++;
            time++;

            if (mutexHeldBy === current.id) {
                if (current.executed >= current.mutex.start + current.mutex.duration) mutexHeldBy = null; 
            }
            if (current.remaining === 0) {
                completedCount++;
                if (mutexHeldBy === current.id) mutexHeldBy = null; 
            }
        }
        return this.mergeSchedule(schedule);
    },

    runRateMonotonic: function(inputTasks, duration) {
        let schedule = [];
        let time = 0;
        let readyQueue = []; 
        let taskDefs = inputTasks.map(t => ({ ...t }));
        
        while (time < duration) {
            taskDefs.forEach(task => {
                let p = task.period > 0 ? task.period : duration + 1; 
                if (time >= task.arrival && (time - task.arrival) % p === 0) {
                    readyQueue.push({
                        id: task.id,
                        name: task.name,
                        remaining: task.burst,
                        period: p,
                        deadline: time + p, 
                        absoluteArrival: time
                    });
                }
            });

            if (readyQueue.length > 0) {
                readyQueue.sort((a, b) => {
                    if (a.period !== b.period) return a.period - b.period;
                    return a.absoluteArrival - b.absoluteArrival;
                });

                let current = readyQueue[0];
                schedule.push({ task: current.name, start: time, end: time + 1 });
                
                for (let i = 1; i < readyQueue.length; i++) {
                    schedule.push({ task: readyQueue[i].name, start: time, end: time + 1, type: 'waiting' });
                }

                current.remaining--;
                if (current.remaining <= 0) readyQueue.shift();
            } else {
                schedule.push({ task: "Idle", start: time, end: time + 1, type: 'idle' });
            }
            time++;
        }
        return this.mergeSchedule(schedule);
    },

    runEarliestDeadlineFirst: function(inputTasks, duration) {
        let schedule = [];
        let time = 0;
        let readyQueue = []; 
        let taskDefs = inputTasks.map(t => ({ ...t }));
        
        while (time < duration) {
            taskDefs.forEach(task => {
                let p = task.period > 0 ? task.period : 0;
                let relDeadline = (task.deadline && task.deadline > 0) ? task.deadline : (p > 0 ? p : duration * 2);
                
                let shouldRelease = false;
                if (p > 0) {
                    if (time >= task.arrival && (time - task.arrival) % p === 0) shouldRelease = true;
                } else {
                    if (time === task.arrival) shouldRelease = true;
                }

                if (shouldRelease) {
                    readyQueue.push({
                        id: task.id,
                        name: task.name,
                        remaining: task.burst,
                        absoluteDeadline: time + relDeadline,
                        absoluteArrival: time
                    });
                }
            });

            if (readyQueue.length > 0) {
                readyQueue.sort((a, b) => {
                    if (a.absoluteDeadline !== b.absoluteDeadline) return a.absoluteDeadline - b.absoluteDeadline;
                    return a.absoluteArrival - b.absoluteArrival; 
                });

                let current = readyQueue[0];
                
                schedule.push({ task: current.name, start: time, end: time + 1 });
                
                for (let i = 1; i < readyQueue.length; i++) {
                    schedule.push({ task: readyQueue[i].name, start: time, end: time + 1, type: 'waiting' });
                }

                current.remaining--;
                if (current.remaining <= 0) {
                    readyQueue.shift();
                }
            } else {
                schedule.push({ task: "Idle", start: time, end: time + 1, type: 'idle' });
            }
            time++;
        }
        return this.mergeSchedule(schedule);
    },

    mergeSchedule: function(rawSchedule) {
        if (rawSchedule.length === 0) return [];
        
        let execBlocks = rawSchedule.filter(s => !s.type);
        let blockBlocks = rawSchedule.filter(s => s.type === 'blocked');
        let waitBlocks = rawSchedule.filter(s => s.type === 'waiting');
        let idleBlocks = rawSchedule.filter(s => s.type === 'idle');

        function mergeList(list) {
            if (list.length === 0) return [];
            list.sort((a,b) => {
                if (a.task < b.task) return -1;
                if (a.task > b.task) return 1;
                return a.start - b.start;
            });

            let res = [];
            let curr = list[0];
            for (let i = 1; i < list.length; i++) {
                let next = list[i];
                if (next.task === curr.task && next.start === curr.end && next.type === curr.type) {
                    curr.end = next.end;
                } else {
                    res.push(curr);
                    curr = next;
                }
            }
            res.push(curr);
            return res;
        }

        return [...mergeList(execBlocks), ...mergeList(blockBlocks), ...mergeList(waitBlocks), ...mergeList(idleBlocks)];
    }
};