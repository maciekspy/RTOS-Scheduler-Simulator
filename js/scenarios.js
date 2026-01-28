window.Scheduler = window.Scheduler || {};

window.Scheduler.Scenarios = [
    {
        id: "rr_fairness",
        labelKey: "demo_rr",
        algorithm: "rr",
        settings: { duration: 40, quantum: 4 },
        descriptionKey: "desc_rr",
        tasks: [
            { id: 11, name: 'Job A', priority: 1, arrival: 0, burst: 10, color: '#0d6efd' },
            { id: 12, name: 'Job B', priority: 1, arrival: 0, burst: 10, color: '#6610f2' },
            { id: 13, name: 'Job C', priority: 1, arrival: 0, burst: 10, color: '#d63384' }
        ]
    },
    {
        id: "rm_schedulable",
        labelKey: "demo_rm",
        algorithm: "rm",
        settings: { duration: 60, quantum: 2 },
        descriptionKey: "desc_rm",
        tasks: [
            { id: 21, name: 'T1 (P=20)', priority: 1, period: 20, arrival: 0, burst: 5, color: '#0dcaf0' },
            { id: 22, name: 'T2 (P=40)', priority: 2, period: 40, arrival: 0, burst: 10, color: '#fd7e14' },
            { id: 23, name: 'T3 (P=60)', priority: 3, period: 60, arrival: 0, burst: 10, color: '#20c997' }
        ]
    },
    {
        id: "edf_optimal",
        labelKey: "demo_edf",
        algorithm: "edf",
        settings: { duration: 40, quantum: 2 },
        descriptionKey: "desc_edf",
        tasks: [
            { id: 31, name: 'High Load A', period: 5, deadline: 5, arrival: 0, burst: 2, color: '#6f42c1' },
            { id: 32, name: 'High Load B', period: 7, deadline: 7, arrival: 0, burst: 4, color: '#e83e8c' }
        ]
    },
    {
        id: "starvation",
        labelKey: "demo_starvation",
        algorithm: "priority",
        settings: { duration: 50, quantum: 2 },
        descriptionKey: "desc_starvation",
        tasks: [
            { id: 41, name: 'High Prio Stream', priority: 1, period: 5, arrival: 0, burst: 4, color: '#dc3545' },
            { id: 42, name: 'Low Prio Victim', priority: 5, period: 50, arrival: 0, burst: 10, color: '#adb5bd' }
        ]
    },
    {
        id: "priority_inversion",
        labelKey: "demo_inversion",
        algorithm: "priority", 
        settings: { duration: 60, quantum: 2 },
        descriptionKey: "desc_inversion",
        tasks: [
            { id: 1, name: 'Low (Holds M)', priority: 3, period: 50, arrival: 0, burst: 8, color: '#28a745', mutex: { start: 2, duration: 6 } },
            { id: 2, name: 'High (Needs M)', priority: 1, period: 20, arrival: 4, burst: 4, color: '#dc3545', mutex: { start: 0, duration: 4 } },
            { id: 3, name: 'Medium', priority: 2, period: 30, arrival: 6, burst: 4, color: '#ffc107' }
        ]
    }
];