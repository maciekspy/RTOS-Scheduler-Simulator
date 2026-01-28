window.Scheduler = window.Scheduler || {};

Scheduler.Utils = {
    t: function(key) {
        const lang = window.Scheduler.currentLang || 'en';
        const dict = window.translations ? window.translations[lang] : {};
        
        if (dict && dict[key]) {
            return dict[key];
        }
        
        if (lang !== 'en' && window.translations && window.translations['en'] && window.translations['en'][key]) {
            return window.translations['en'][key];
        }
        
        return key;
    },

    getDistinctColor: function(usedHexColors) {
        if (!usedHexColors || usedHexColors.length === 0) {
            const hue = Math.floor(Math.random() * 360);
            return this.hslToHex(hue, 70, 50);
        }

        let hues = usedHexColors.map(hex => this.hexToHue(hex)).sort((a, b) => a - b);
        if (hues.length === 1) {
             return this.hslToHex((hues[0] + 180) % 360, 70, 50);
        }

        let maxGap = 0;
        let bestHue = 0;

        for (let i = 0; i < hues.length; i++) {
            let current = hues[i];
            let next = hues[(i + 1) % hues.length];
            let gap = (next - current + 360) % 360;
            if (gap > maxGap) {
                maxGap = gap;
                bestHue = (current + gap / 2) % 360;
            }
        }
        
        if (maxGap === 0) return this.hslToHex((hues[0] + 45) % 360, 70, 50);

        return this.hslToHex(bestHue, 70, 50);
    },

    hexToHue: function(hex) {
        let r = 0, g = 0, b = 0;
        if (hex.startsWith('#')) hex = hex.slice(1);
        if (hex.length === 3) {
            r = parseInt(hex[0] + hex[0], 16);
            g = parseInt(hex[1] + hex[1], 16);
            b = parseInt(hex[2] + hex[2], 16);
        } else if (hex.length === 6) {
            r = parseInt(hex.substring(0, 2), 16);
            g = parseInt(hex.substring(2, 4), 16);
            b = parseInt(hex.substring(4, 6), 16);
        }
        r /= 255; g /= 255; b /= 255;
        let cmin = Math.min(r,g,b), cmax = Math.max(r,g,b), delta = cmax - cmin;
        let h = 0;
        if (delta === 0) h = 0;
        else if (cmax === r) h = ((g - b) / delta) % 6;
        else if (cmax === g) h = (b - r) / delta + 2;
        else h = (r - g) / delta + 4;
        h = Math.round(h * 60);
        if (h < 0) h += 360;
        return h;
    },

    hslToHex: function(h, s, l) {
        l /= 100;
        const a = s * Math.min(l, 1 - l) / 100;
        const f = n => {
            const k = (n + h / 30) % 12;
            const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
            return Math.round(255 * color).toString(16).padStart(2, '0');
        };
        return `#${f(0)}${f(8)}${f(4)}`;
    },

    hexToRgba: function(hex, alpha) {
        let r = 0, g = 0, b = 0;
        if (hex.length === 4) {
            r = parseInt(hex[1] + hex[1], 16);
            g = parseInt(hex[2] + hex[2], 16);
            b = parseInt(hex[3] + hex[3], 16);
        } else if (hex.length === 7) {
            r = parseInt(hex.substring(1, 3), 16);
            g = parseInt(hex.substring(3, 5), 16);
            b = parseInt(hex.substring(5, 7), 16);
        }
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
};