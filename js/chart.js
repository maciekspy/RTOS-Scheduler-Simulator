window.Scheduler = window.Scheduler || {};

Scheduler.Chart = {
    drawGanttChart: function(schedule, tasks, ganttChartSvg, currentZoom) {
        const snap = Snap(ganttChartSvg);
        snap.clear();
        
        if (schedule.length === 0) return;

        const BASE_TIME_SCALE = 20; 

        let maxTime = 0;
        schedule.forEach(s => { if (s.end > maxTime) maxTime = s.end; });
        const totalTime = maxTime;

        const containerWidth = ganttChartSvg.parentElement.clientWidth;
        
        const scaleX = BASE_TIME_SCALE * currentZoom; 
        const width = totalTime * scaleX; 
        
        const uniqueTaskNames = [...new Set(schedule.map(s => s.task))].filter(t => t !== null).sort((a, b) => {
            if (a === 'Idle') return 1; 
            if (b === 'Idle') return -1;
            return 0; 
        });
        
        const taskMap = {};
        tasks.forEach(t => taskMap[t.name] = t);

        const taskRows = {};
        uniqueTaskNames.forEach((name, index) => {
            taskRows[name] = index;
        });

        const maxLabelChars = Math.max(...uniqueTaskNames.map(n => n.length), 5); 
        const dynamicLeftMargin = maxLabelChars * 9 + 20; 

        const margin = { top: 30, right: 30, bottom: 40, left: dynamicLeftMargin };
        const barHeight = 30;
        const rowGap = 30;
        
        const contentWidth = margin.left + width + margin.right;
        if (contentWidth > containerWidth) {
            ganttChartSvg.setAttribute('width', contentWidth);
        } else {
            ganttChartSvg.setAttribute('width', '100%');
        }

        const totalHeight = margin.top + margin.bottom + (uniqueTaskNames.length * (barHeight + rowGap));
        ganttChartSvg.setAttribute('height', totalHeight);

        const hatchPattern = snap.path("M10-5-10,15M15,0,0,15M0-5-20,15").attr({
            fill: "none",
            stroke: "#e74c3c",
            strokeWidth: 1
        }).pattern(0, 0, 10, 10);

        const idleHatch = snap.path("M10-5-10,15M15,0,0,15M0-5-20,15").attr({ 
            fill: "none", 
            stroke: "#999", 
            strokeWidth: 1.5 
        }).pattern(0, 0, 10, 10);

        const arrowMarker = snap.paper.path("M 0 0 L 6 3 L 0 6 z").marker(0, 0, 6, 6, 6, 3).attr({
            fill: "#000",
            orient: "auto"
        });

        const step = 5; 
        for (let t = 0; t <= totalTime; t += step) {
            const x = margin.left + (t * scaleX);
            snap.line(x, margin.top - 10, x, totalHeight - margin.bottom).attr({
                stroke: '#e0e0e0',
                strokeWidth: 1,
                strokeDasharray: '2,2'
            });
            snap.text(x, totalHeight - margin.bottom + 15, t.toString()).attr({
                'text-anchor': 'middle',
                'font-size': '10px',
                'fill': '#666'
            });
        }

        uniqueTaskNames.forEach((name, index) => {
            const y = margin.top + index * (barHeight + rowGap);
            const taskObj = taskMap[name];
            const color = taskObj ? taskObj.color : (name === 'Idle' ? '#eee' : '#999');

            snap.rect(margin.left, y - rowGap/4, width, barHeight + rowGap/2).attr({
                fill: color,
                opacity: name === 'Idle' ? 0.2 : 0.05
            });
            
            snap.text(margin.left - 10, y + barHeight/2 + 5, name).attr({
                'text-anchor': 'end',
                'font-size': '14px',
                'font-weight': 'bold',
                'fill': name === 'Idle' ? '#666' : color
            });

            snap.line(margin.left, y + barHeight + rowGap/4, margin.left + width, y + barHeight + rowGap/4).attr({
                stroke: '#e0e0e0',
                strokeWidth: 1,
                strokeDasharray: '2,2'
            });
        });

        const execSchedule = schedule.filter(s => !s.type || s.type === 'idle');
        execSchedule.sort((a,b) => a.start - b.start);

        schedule.forEach((block, index) => {
            const x = margin.left + (block.start * scaleX);
            const w = (block.end - block.start) * scaleX;
            const rowIndex = taskRows[block.task];
            const y = margin.top + rowIndex * (barHeight + rowGap);
            const taskObj = taskMap[block.task];
            const color = taskObj ? taskObj.color : '#999999';

            if (block.type === 'blocked') {
                snap.rect(x, y + barHeight/4, w, barHeight/2).attr({
                    fill: hatchPattern,
                    stroke: "#e74c3c",
                    strokeWidth: 1,
                    opacity: 0.8
                });
            } else if (block.type === 'waiting') {
                 snap.rect(x, y + 5, w, barHeight - 10).attr({
                    fill: color,
                    opacity: 0.2,
                    stroke: "none"
                });
                snap.rect(x, y + 5, w, barHeight - 10).attr({
                    fill: "none",
                    stroke: "#666",
                    strokeWidth: 1,
                    strokeDasharray: "2,2",
                    opacity: 0.5
                });
            } else if (block.type === 'idle') {
                 snap.rect(x, y, w, barHeight).attr({
                    fill: idleHatch,
                    opacity: 0.8,
                    stroke: "#ccc",
                    strokeWidth: 1
                });
            } else {
                snap.rect(x, y, w, barHeight).attr({
                    fill: color,
                    stroke: "#333",
                    strokeWidth: 1,
                    opacity: 0.9
                });
            }
        });

        for(let i=0; i < execSchedule.length - 1; i++) {
            let curr = execSchedule[i];
            let next = execSchedule[i+1];
            
            let r1 = taskRows[curr.task];
            let r2 = taskRows[next.task];
            
            let x1 = margin.left + (curr.end * scaleX);
            let x2 = margin.left + (next.start * scaleX);
            
            let y1, y2;
            let rowY1 = margin.top + r1 * (barHeight + rowGap);
            let rowY2 = margin.top + r2 * (barHeight + rowGap);

            if (r2 > r1) { 
                y1 = rowY1 + barHeight;
                y2 = rowY2;
            } else if (r2 < r1) { 
                y1 = rowY1;
                y2 = rowY2 + barHeight;
            } else { 
                y1 = rowY1 + barHeight/2;
                y2 = rowY2 + barHeight/2;
            }

            if (x2 >= x1 || r1 !== r2) {
                snap.path(`M ${x1} ${y1} L ${x2} ${y2}`).attr({
                    stroke: "#000",
                    strokeWidth: 1.5,
                    fill: "none",
                    markerEnd: arrowMarker
                });
            }
        }
    },

    exportToPng: function(svgElement, fileName) {
        const svgData = new XMLSerializer().serializeToString(svgElement);
        const canvas = document.createElement("canvas");
        const svgSize = svgElement.getBoundingClientRect();
        
        const pixelRatio = window.devicePixelRatio || 1;
        canvas.width = svgSize.width * pixelRatio;
        canvas.height = svgSize.height * pixelRatio;
        canvas.style.width = svgSize.width + "px";
        canvas.style.height = svgSize.height + "px";
        
        const ctx = canvas.getContext("2d");
        ctx.scale(pixelRatio, pixelRatio);
        
        const img = document.createElement("img");
        img.setAttribute("src", "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData))));
        
        img.onload = function() {
            ctx.fillStyle = "white"; 
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
            
            const imgUrl = canvas.toDataURL("image/png");
            const downloadLink = document.createElement("a");
            downloadLink.href = imgUrl;
            downloadLink.download = fileName || "gantt_chart.png";
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
        };
    }
};