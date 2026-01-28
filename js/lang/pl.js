window.translations = window.translations || {};
window.translations.pl = {
    // Navbar
    "app_title": "Symulator Harmonogramowania RTOS",
    
    // Config Card
    "config_header": "Konfiguracja",
    "algorithm_label": "Algorytm",
    "algo_rr": "Round Robin (Karuzelowy)",
    "algo_priority": "Szeregowanie Stałopriorytetowe (Wywłaszczające)",
    "algo_priority_inh": "Dziedziczenie Priorytetów (Rozwiązanie)",
    "algo_rm": "Rate Monotonic (Okresowy)",
    "algo_edf": "Earliest Deadline First (Dynamiczny)",
    "quantum_label": "Kwant Czasu",
    "duration_label": "Czas Trwania",
    
    // Tooltips
    "tip_algorithm": "Algorytm używany do ustalania kolejności wykonywania zadań.",
    "tip_quantum": "Przydział czasu dla algorytmu Round Robin.",
    "tip_duration": "Całkowity czas symulacji (wymagany dla zadań okresowych RMS).",
    "tip_task_name": "Unikalny identyfikator procesu/zadania (np. T1, Proces A).",
    "tip_priority": "Niższa wartość = Wyższy Priorytet. Ignorowane w RMS (używany jest Okres).",
    "tip_period": "Okres dla RMS. Zadanie powtarza się co P jednostek.",
    "tip_deadline": "Względny termin zakończenia (Deadline). Zadanie musi zakończyć się przed Czasem Przybycia + Deadline. Wyznacza priorytet w EDF.",
    "tip_arrival": "Moment wejścia procesu do kolejki gotowości. Dla RMS jest to Przesunięcie (Faza).",
    "tip_burst": "Całkowity czas procesora wymagany do wykonania zadania.",
    
    // Add Task Card
    "add_task_header": "Dodaj Zadanie",
    "task_name_label": "Nazwa Zadania",
    "priority_label": "Priorytet",
    "period_label": "Okres",
    "deadline_label": "Deadline",
    "arrival_label": "Czas Przybycia",
    "burst_label": "Czas Wykonania",
    "mutex_header": "Mutex (Opcjonalny)",
    "mutex_start_label": "Start (Względny)",
    "mutex_duration_label": "Czas Trwania",
    "btn_add_task": "Dodaj Zadanie",
    
    // Task List Card
    "list_header": "Lista Zadań",
    "btn_scenarios": "Wczytaj Scenariusz",
    "demo_inversion": "Inwersja Priorytetów",
    "demo_rr": "Sprawiedliwość Round Robin",
    "demo_rm": "Rate Monotonic (Bezpieczny)",
    "demo_edf": "EDF Wysokie Obciążenie (vs RM)",
    "demo_starvation": "Głodzenie (Starvation)",
    "btn_clear": "Wyczyść",
    "tbl_name": "Nazwa",
    "tbl_priority": "Priorytet",
    "tbl_period": "Okres",
    "tbl_deadline": "Deadline",
    "tbl_arrival": "Przybycie",
    "tbl_burst": "Wykonanie",
    "tbl_mutex": "Mutex",
    "tbl_action": "Akcja",
    "btn_simulate": "Symuluj",
    
    // Gantt Chart
    "chart_header": "Wykres Gantta",
    "btn_save_chart": "Zapisz Wykres",
    "alert_no_chart": "Brak wykresu do zapisania. Proszę najpierw przeprowadzić symulację.",
    
    // Statistics
    "stats_header": "Statystyki",
    "stats_task": "Zadanie",
    "stats_arrival": "Przybycie",
    "stats_completion": "Zakończenie",
    "stats_turnaround": "Czas Obsługi (Turnaround)",
    "stats_waiting": "Czas Oczekiwania",
    "stats_response": "Czas Reakcji",
    "stats_average": "Średnia",
    "stats_did_not_exec": "Nie wykonano",

    "tip_stats_task": "Nazwa zadania.",
    "tip_stats_arrival": "Czas pojawienia się zadania w kolejce gotowości.",
    "tip_stats_completion": "Czas zakończenia wykonywania zadania.",
    "tip_stats_turnaround": "Całkowity czas od przybycia do zakończenia (Zakończenie - Przybycie).",
    "tip_stats_waiting": "Całkowity czas spędzony w kolejce gotowości lub w stanie zablokowanym.",
    "tip_stats_response": "Czas od przybycia do pierwszego przydziału procesora.",
    
    // JS Dynamic
    "btn_edit": "Edytuj",
    "btn_delete": "Usuń",
    "btn_save": "Zapisz",
    "btn_cancel": "Anuluj",
    "alert_no_tasks": "Proszę dodać przynajmniej jedno zadanie.",
    "alert_cycle_limit": "Symulacja przerwana: Przekroczono limit cykli.",
    "click_to_pick": "Kliknij, aby wybrać kolor"
};
