window.translations = window.translations || {};
window.translations.en = {
    // Navbar
    "app_title": "RTOS Scheduler Simulator",
    
    // Config Card
    "config_header": "Configuration",
    "algorithm_label": "Algorithm",
    "algo_rr": "Round Robin",
    "algo_priority": "Fixed Priority Preemptive",
    "algo_priority_inh": "Priority Inheritance (Solution)",
    "algo_rm": "Rate Monotonic (Periodic)",
    "algo_edf": "Earliest Deadline First (Dynamic)",
    "quantum_label": "Quantum",
    "duration_label": "Duration",
    
    // Tooltips
    "tip_algorithm": "The scheduling algorithm used to order task execution.",
    "tip_quantum": "Time Slice for Round Robin.",
    "tip_duration": "Total simulation time (required for periodic RMS).",
    "tip_task_name": "A unique identifier for the process/task (e.g., T1, Process A).",
    "tip_priority": "Lower value = Higher Priority. Ignored in RMS (Period is used).",
    "tip_period": "Period for RMS. Task repeats every P units.",
    "tip_deadline": "Relative deadline. Task must finish by Arrival + Deadline. Defines priority in EDF.",
    "tip_arrival": "The time unit at which the process enters the Ready Queue. For RMS, this is the Offset (Phase).",
    "tip_burst": "The total amount of CPU time required by the process to complete its execution.",
    
    // Add Task Card
    "add_task_header": "Add Task",
    "task_name_label": "Task Name",
    "priority_label": "Priority",
    "period_label": "Period",
    "deadline_label": "Deadline",
    "arrival_label": "Arrival Time",
    "burst_label": "Burst Time",
    "mutex_header": "Mutex (Optional)",
    "mutex_start_label": "Start (Relative)",
    "mutex_duration_label": "Duration",
    "btn_add_task": "Add Task",
    
    // Task List Card
    "list_header": "Task List",
    "btn_scenarios": "Load Scenario",
    "demo_inversion": "Priority Inversion",
    "demo_rr": "Round Robin Fairness",
    "demo_rm": "Rate Monotonic (Safe)",
    "demo_edf": "EDF High Load (vs RM)",
    "demo_starvation": "Starvation",
    "btn_clear": "Clear All",
    "tbl_name": "Name",
    "tbl_priority": "Priority",
    "tbl_period": "Period",
    "tbl_deadline": "Deadline",
    "tbl_arrival": "Arrival",
    "tbl_burst": "Burst",
    "tbl_mutex": "Mutex",
    "tbl_action": "Action",
    "btn_simulate": "Simulate",
    
    // Gantt Chart
    "chart_header": "Gantt Chart",
    "btn_save_chart": "Save Chart",
    "alert_no_chart": "No chart to save. Please run a simulation first.",
    
    // Statistics
    "stats_header": "Statistics",
    "stats_task": "Task",
    "stats_arrival": "Arrival",
    "stats_completion": "Completion",
    "stats_turnaround": "Turnaround Time",
    "stats_waiting": "Waiting Time",
    "stats_response": "Response Time",
    "stats_average": "Average",
    "stats_did_not_exec": "Did not execute",
    
    "tip_stats_task": "The name of the task.",
    "tip_stats_arrival": "The time the task arrived in the ready queue.",
    "tip_stats_completion": "The time the task finished execution.",
    "tip_stats_turnaround": "Total time from arrival to completion (Completion - Arrival).",
    "tip_stats_waiting": "Total time spent in the ready queue or blocked state.",
    "tip_stats_response": "Time from arrival until the first time the task gets the CPU.",
    
    // JS Dynamic
    "btn_edit": "Edit",
    "btn_delete": "Delete",
    "btn_save": "Save",
    "btn_cancel": "Cancel",
    "alert_no_tasks": "Please add at least one task.",
    "alert_cycle_limit": "Simulation terminated: Cycle limit reached.",
    "click_to_pick": "Click to pick color"
};
