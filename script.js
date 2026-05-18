class ScoreTracker {
    constructor() {
        this.themeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        this.scores = this.loadScores();
        this.chart = null;
        this.rankChart = null;
        this.editingIndex = -1;
        this.theme = this.loadTheme();
        this.applyTheme(this.theme, false);
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setMaxDate();
        this.renderScores();
        this.renderChart();
        this.renderRankChart();
        this.renderTrends();
        this.updateThemeToggle();
    }

    setupEventListeners() {
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        document.getElementById('exportJsonBtn').addEventListener('click', () => {
            this.exportScoresAsJson();
        });

        document.getElementById('exportCsvBtn').addEventListener('click', () => {
            this.exportScoresAsCsv();
        });

        document.getElementById('importDataBtn').addEventListener('click', () => {
            document.getElementById('importFileInput').click();
        });

        document.getElementById('importFileInput').addEventListener('change', (e) => {
            this.handleImportFile(e);
        });

        document.getElementById('scoreForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addScore();
        });

        document.getElementById('editForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.updateScore();
        });

        // Edit modal close
        document.querySelector('.close').addEventListener('click', () => {
            this.closeModal();
        });

        // Alert modal close
        document.getElementById('alertClose').addEventListener('click', () => {
            this.closeAlertModal();
        });

        document.getElementById('alertOk').addEventListener('click', () => {
            this.closeAlertModal();
        });

        // Confirm modal close
        document.getElementById('confirmClose').addEventListener('click', () => {
            this.closeConfirmModal();
        });

        document.getElementById('confirmNo').addEventListener('click', () => {
            this.closeConfirmModal();
        });

        window.addEventListener('click', (e) => {
            if (e.target === document.getElementById('editModal')) {
                this.closeModal();
            }
            if (e.target === document.getElementById('alertModal')) {
                this.closeAlertModal();
            }
            if (e.target === document.getElementById('confirmModal')) {
                this.closeConfirmModal();
            }
        });
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('scoreTrackerTheme');
        if (savedTheme === 'light' || savedTheme === 'dark') {
            return savedTheme;
        }

        return this.themeMediaQuery.matches ? 'dark' : 'light';
    }

    applyTheme(theme, persist = true) {
        this.theme = theme;
        document.documentElement.dataset.theme = theme;
        document.body.dataset.theme = theme;
        this.updateThemeMetaColor();

        if (persist) {
            localStorage.setItem('scoreTrackerTheme', theme);
        }

        this.updateThemeToggle();

        if (this.chart) {
            this.renderChart();
        }

        if (this.rankChart) {
            this.renderRankChart();
        }
    }

    toggleTheme() {
        this.applyTheme(this.theme === 'dark' ? 'light' : 'dark');
    }

    updateThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        const themeToggleIcon = themeToggle.querySelector('.theme-toggle-icon');
        const themeToggleText = themeToggle.querySelector('.theme-toggle-text');
        const isDark = this.theme === 'dark';

        themeToggle.setAttribute('aria-pressed', String(isDark));
        themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
        themeToggleIcon.textContent = isDark ? '☀️' : '🌙';
        themeToggleText.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    }

    updateThemeMetaColor() {
        const metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (metaThemeColor) {
            metaThemeColor.setAttribute('content', this.theme === 'dark' ? '#0f172a' : '#ffffff');
        }
    }

    getChartThemeColors() {
        if (this.theme === 'dark') {
            return {
                border: '#7dd3fc',
                fill: 'rgba(125, 211, 252, 0.18)',
                point: '#7dd3fc',
                pointHover: '#38bdf8',
                text: '#e2e8f0',
                grid: 'rgba(148, 163, 184, 0.2)',
                tooltipBackground: '#0f172a',
                tooltipBorder: '#334155'
            };
        }

        return {
            border: '#4facfe',
            fill: 'rgba(79, 172, 254, 0.12)',
            point: '#4facfe',
            pointHover: '#00f2fe',
            text: '#334155',
            grid: 'rgba(148, 163, 184, 0.18)',
            tooltipBackground: '#ffffff',
            tooltipBorder: '#cbd5e1'
        };
    }

    setMaxDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('testDate').max = today;
        document.getElementById('editDate').max = today;
    }

    formatScore(value) {
        return Number(value).toFixed(1);
    }

    parseScore(inputId) {
        const score = Number.parseFloat(document.getElementById(inputId).value);
        return Number.isFinite(score) ? score : NaN;
    }

    parseRank(inputId) {
        const rank = Number.parseInt(document.getElementById(inputId).value, 10);
        return Number.isFinite(rank) ? rank : NaN;
    }

    normalizeResult(result, score) {
        if (result === 'pass' || result === 'fail') {
            return result;
        }

        return Number(score) >= 100 ? 'pass' : 'fail';
    }

    getResultLabel(result) {
        return result === 'pass' ? 'Pass' : 'Fail';
    }

    addScore() {
        const date = document.getElementById('testDate').value;
        const score = this.parseScore('testScore');
        const rank = this.parseRank('testRank');
        const result = document.getElementById('testResult').value;

        if (!date || !Number.isFinite(score) || score < 0 || score > 200 || !Number.isFinite(rank) || rank < 1) {
            this.showAlert('Validation Error', 'Please fill in all fields correctly.');
            return;
        }

        // Allow duplicate dates - just add the score
        this.scores.push({ date, score, rank, result: this.normalizeResult(result, score) });
        this.saveScores();
        this.renderScores();
        this.renderChart();
        this.renderRankChart();
        this.renderTrends();
        this.clearForm();
    }

    editScore(index) {
        this.editingIndex = index;
        const score = this.scores[index];
        document.getElementById('editDate').value = score.date;
        document.getElementById('editScore').value = this.formatScore(score.score);
        document.getElementById('editRank').value = score.rank ?? '';
        document.getElementById('editResult').value = this.normalizeResult(score.result, score.score);
        document.getElementById('editModal').style.display = 'block';
    }

    updateScore() {
        const date = document.getElementById('editDate').value;
        const score = this.parseScore('editScore');
        const rank = this.parseRank('editRank');
        const result = document.getElementById('editResult').value;

        if (!date || !Number.isFinite(score) || score < 0 || score > 200 || !Number.isFinite(rank) || rank < 1) {
            this.showAlert('Validation Error', 'Please fill in all fields correctly.');
            return;
        }

        // Allow duplicate dates - just update the score
        this.scores[this.editingIndex] = { date, score, rank, result: this.normalizeResult(result, score) };
        this.saveScores();
        this.renderScores();
        this.renderChart();
        this.renderRankChart();
        this.renderTrends();
        this.closeModal();
    }

    deleteScore(index) {
        this.showConfirm('Delete Score', 'Are you sure you want to delete this score?', (confirmed) => {
            if (confirmed) {
                this.scores.splice(index, 1);
                this.saveScores();
                this.renderScores();
                this.renderChart();
                this.renderRankChart();
                this.renderTrends();
            }
        });
    }

    closeModal() {
        document.getElementById('editModal').style.display = 'none';
        this.editingIndex = -1;
    }

    closeAlertModal() {
        document.getElementById('alertModal').style.display = 'none';
    }

    closeConfirmModal() {
        document.getElementById('confirmModal').style.display = 'none';
        this.confirmCallback = null;
    }

    showAlert(title, message) {
        document.getElementById('alertTitle').textContent = title;
        document.getElementById('alertMessage').textContent = message;
        document.getElementById('alertModal').style.display = 'block';
    }

    showConfirm(title, message, callback) {
        document.getElementById('confirmTitle').textContent = title;
        document.getElementById('confirmMessage').textContent = message;
        document.getElementById('confirmModal').style.display = 'block';
        
        this.confirmCallback = callback;
        
        // Remove any existing event listeners and add new ones
        const yesBtn = document.getElementById('confirmYes');
        const newYesBtn = yesBtn.cloneNode(true);
        yesBtn.parentNode.replaceChild(newYesBtn, yesBtn);
        
        newYesBtn.addEventListener('click', () => {
            const callbackToExecute = this.confirmCallback;
            this.closeConfirmModal();
            if (callbackToExecute) {
                callbackToExecute(true);
            }
        });
    }

    clearForm() {
        document.getElementById('testDate').value = '';
        document.getElementById('testScore').value = '';
        document.getElementById('testRank').value = '';
        document.getElementById('testResult').value = 'pass';
    }

    renderScores() {
        const scoresList = document.getElementById('scoresList');
        
        if (this.scores.length === 0) {
            scoresList.innerHTML = '<div class="no-scores">No scores recorded yet. Add your first score above!</div>';
            return;
        }

        // Create array with original indices and sort by date (newest first)
        const scoresWithIndex = this.scores.map((score, index) => ({ ...score, originalIndex: index }));
        const sortedScores = scoresWithIndex.sort((a, b) => new Date(b.date) - new Date(a.date));

        scoresList.innerHTML = sortedScores.map((scoreData) => {
            const percentage = ((scoreData.score / 200) * 100).toFixed(1);
            const formattedDate = new Date(scoreData.date).toLocaleDateString('en-US', {
                weekday: 'short',
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
            const result = this.normalizeResult(scoreData.result, scoreData.score);

            return `
                <div class="score-item">
                    <div class="score-info">
                        <div class="score-date">${formattedDate}</div>
                        <div class="score-value">${this.formatScore(scoreData.score)}/200</div>
                        <div class="score-percentage">${percentage}%</div>
                        <div class="score-meta">
                            <span class="score-badge score-rank-badge">Rank ${scoreData.rank ?? '-'}</span>
                            <span class="score-badge score-${result}">${this.getResultLabel(result)}</span>
                        </div>
                    </div>
                    <div class="score-actions">
                        <button class="edit-btn" onclick="scoreTracker.editScore(${scoreData.originalIndex})">
                            ✏️ Edit
                        </button>
                        <button class="delete-btn" onclick="scoreTracker.deleteScore(${scoreData.originalIndex})">
                            🗑️ Delete
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    renderChart() {
        const ctx = document.getElementById('scoreChart').getContext('2d');
        const chartColors = this.getChartThemeColors();
        const tracker = this;
        
        if (this.chart) {
            this.chart.destroy();
        }

        if (this.scores.length === 0) {
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            ctx.font = '16px Inter, Segoe UI, sans-serif';
            ctx.fillStyle = chartColors.text;
            ctx.textAlign = 'center';
            ctx.fillText('No data to display', ctx.canvas.width / 2, ctx.canvas.height / 2);
            return;
        }

        // Sort scores by date for chart
        const sortedScores = [...this.scores].sort((a, b) => new Date(a.date) - new Date(b.date));

        const labels = sortedScores.map(score => {
            return new Date(score.date).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric'
            });
        });

        const data = sortedScores.map(score => score.score);

        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Test Scores',
                    data: data,
                    borderColor: chartColors.border,
                    backgroundColor: chartColors.fill,
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: chartColors.point,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            color: chartColors.text
                        }
                    },
                    tooltip: {
                        backgroundColor: chartColors.tooltipBackground,
                        borderColor: chartColors.tooltipBorder,
                        borderWidth: 1,
                        titleColor: chartColors.text,
                        bodyColor: chartColors.text,
                        callbacks: {
                            title: function(context) {
                                return context[0].label;
                            },
                            label: function(context) {
                                const percentage = ((context.parsed.y / 200) * 100).toFixed(1);
                                const entry = sortedScores[context.dataIndex];
                                const rank = entry?.rank ?? '-';
                                const result = tracker.normalizeResult(entry?.result, entry?.score);
                                return [
                                    `Score: ${Number(context.parsed.y).toFixed(1)}/200 (${percentage}%)`,
                                    `Rank: ${rank}`,
                                    `Result: ${tracker.getResultLabel(result)}`
                                ];
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 200,
                        grid: {
                            color: chartColors.grid
                        },
                        ticks: {
                            color: chartColors.text,
                            stepSize: 25,
                            callback: function(value) {
                                return Number(value).toFixed(0);
                            }
                        },
                        title: {
                            display: true,
                            text: 'Score (out of 200)',
                            color: chartColors.text
                        }
                    },
                    x: {
                        grid: {
                            color: chartColors.grid
                        },
                        ticks: {
                            color: chartColors.text
                        },
                        title: {
                            display: true,
                            text: 'Test Date',
                            color: chartColors.text
                        }
                    }
                },
                elements: {
                    point: {
                        hoverBackgroundColor: chartColors.pointHover
                    }
                }
            }
        });
    }

    renderRankChart() {
        const ctx = document.getElementById('rankChart').getContext('2d');
        const chartColors = this.getChartThemeColors();

        if (this.rankChart) {
            this.rankChart.destroy();
        }

        if (this.scores.length === 0) {
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            ctx.font = '16px Inter, Segoe UI, sans-serif';
            ctx.fillStyle = chartColors.text;
            ctx.textAlign = 'center';
            ctx.fillText('No data to display', ctx.canvas.width / 2, ctx.canvas.height / 2);
            return;
        }

        const sortedScores = [...this.scores].sort((a, b) => new Date(a.date) - new Date(b.date));
        const labels = sortedScores.map((score) => new Date(score.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        const rankData = sortedScores.map((score) => Number(score.rank ?? 0));

        this.rankChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Rank',
                    data: rankData,
                    borderColor: chartColors.pointHover,
                    backgroundColor: 'rgba(56, 189, 248, 0.12)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.35,
                    pointBackgroundColor: chartColors.pointHover,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            color: chartColors.text
                        }
                    },
                    tooltip: {
                        backgroundColor: chartColors.tooltipBackground,
                        borderColor: chartColors.tooltipBorder,
                        borderWidth: 1,
                        titleColor: chartColors.text,
                        bodyColor: chartColors.text,
                        callbacks: {
                            title: function(context) {
                                return context[0].label;
                            },
                            label: function(context) {
                                return `Rank: ${Number(context.parsed.y).toFixed(0)}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        reverse: true,
                        beginAtZero: false,
                        grid: {
                            color: chartColors.grid
                        },
                        ticks: {
                            color: chartColors.text,
                            callback: function(value) {
                                return Number(value).toFixed(0);
                            }
                        },
                        title: {
                            display: true,
                            text: 'Rank (lower is better)',
                            color: chartColors.text
                        }
                    },
                    x: {
                        grid: {
                            color: chartColors.grid
                        },
                        ticks: {
                            color: chartColors.text
                        },
                        title: {
                            display: true,
                            text: 'Test Date',
                            color: chartColors.text
                        }
                    }
                }
            }
        });
    }

    loadScores() {
        const saved = localStorage.getItem('mockTestScores');

        if (!saved) {
            return [];
        }

        try {
            const parsed = JSON.parse(saved);
            return Array.isArray(parsed)
                ? parsed.map((score, index) => ({
                    date: score.date,
                    score: Number.parseFloat(score.score),
                    rank: Number.isFinite(Number.parseInt(score.rank, 10)) && Number.parseInt(score.rank, 10) > 0 ? Number.parseInt(score.rank, 10) : index + 1,
                    result: this.normalizeResult(score.result, score.score)
                }))
                : [];
        } catch (error) {
            return [];
        }
    }

    saveScores() {
        localStorage.setItem('mockTestScores', JSON.stringify(this.scores));
    }

    exportScoresAsJson() {
        const exportData = {
            exportedAt: new Date().toISOString(),
            scores: this.scores
        };
        this.downloadFile(JSON.stringify(exportData, null, 2), 'score-tracker-backup.json', 'application/json');
    }

    exportScoresAsCsv() {
        const header = 'date,score,rank,result';
        const rows = this.scores.map((score) => `${score.date},${this.formatScore(score.score)},${score.rank ?? ''},${this.normalizeResult(score.result, score.score)}`);
        const csv = [header, ...rows].join('\n');
        this.downloadFile(csv, 'score-tracker-backup.csv', 'text/csv');
    }

    downloadFile(content, fileName, mimeType) {
        const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    }

    handleImportFile(event) {
        const file = event.target.files && event.target.files[0];
        if (!file) {
            return;
        }

        const fileExtension = file.name.split('.').pop().toLowerCase();

        const reader = new FileReader();
        reader.onload = () => {
            try {
                const importedScores = this.parseImportedScores(String(reader.result || ''), fileExtension);
                this.showConfirm(
                    'Import Data',
                    `This will replace your current ${this.scores.length} saved score(s) with ${importedScores.length} imported score(s). Continue?`,
                    (confirmed) => {
                        if (confirmed) {
                            this.scores = importedScores;
                            this.saveScores();
                            this.renderScores();
                            this.renderChart();
                            this.renderRankChart();
                            this.renderTrends();
                            this.showAlert('Import Complete', 'Your score data has been imported successfully.');
                        }
                    }
                );
            } catch (error) {
                this.showAlert('Import Error', error.message);
            } finally {
                event.target.value = '';
            }
        };

        reader.onerror = () => {
            this.showAlert('Import Error', 'Unable to read the selected file.');
            event.target.value = '';
        };

        reader.readAsText(file);
    }

    parseImportedScores(fileContent, fileExtension) {
        if (fileExtension === 'json') {
            return this.parseImportedJson(fileContent);
        }

        if (fileExtension === 'csv') {
            return this.parseImportedCsv(fileContent);
        }

        throw new Error('Please import a .json or .csv file.');
    }

    parseImportedJson(fileContent) {
        const parsed = JSON.parse(fileContent);
        const candidateScores = Array.isArray(parsed) ? parsed : parsed.scores;

        if (!Array.isArray(candidateScores)) {
            throw new Error('Invalid JSON format. Expected an array of scores or an object with a scores array.');
        }

        return this.normalizeImportedScores(candidateScores);
    }

    parseImportedCsv(fileContent) {
        const lines = fileContent.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

        if (lines.length < 2) {
            throw new Error('CSV file must include a header row and at least one score.');
        }

        const headers = lines[0].split(',').map((header) => header.trim().toLowerCase());
        const dateIndex = headers.indexOf('date');
        const scoreIndex = headers.indexOf('score');
        const rankIndex = headers.indexOf('rank');
        const resultIndex = headers.indexOf('result');

        if (dateIndex === -1 || scoreIndex === -1) {
            throw new Error('CSV must contain date and score columns.');
        }

        const importedScores = lines.slice(1).map((line) => {
            const values = line.split(',');
            return {
                date: values[dateIndex]?.trim(),
                score: values[scoreIndex]?.trim(),
                rank: rankIndex >= 0 ? values[rankIndex]?.trim() : '',
                result: resultIndex >= 0 ? values[resultIndex]?.trim() : ''
            };
        });

        return this.normalizeImportedScores(importedScores);
    }

    normalizeImportedScores(scoreEntries) {
        const normalizedScores = scoreEntries.map((entry, index) => {
            const date = entry.date;
            const score = Number.parseFloat(entry.score);
            const parsedRank = Number.parseInt(entry.rank, 10);
            const rank = Number.isFinite(parsedRank) && parsedRank > 0 ? parsedRank : index + 1;
            const result = this.normalizeResult(entry.result, score);

            if (!date || Number.isNaN(Date.parse(date))) {
                throw new Error(`Invalid date found in imported data at row ${index + 1}.`);
            }

            if (!Number.isFinite(score) || score < 0 || score > 200) {
                throw new Error(`Invalid score found in imported data at row ${index + 1}.`);
            }

            return { date, score, rank, result };
        });

        if (normalizedScores.length === 0) {
            throw new Error('No valid scores found in the imported file.');
        }

        return normalizedScores;
    }

    calculateTrends() {
        if (this.scores.length < 2) {
            return null;
        }

        // Sort scores by date
        const sortedScores = [...this.scores].sort((a, b) => new Date(a.date) - new Date(b.date));
        
        // Calculate overall trend using linear regression
        const n = sortedScores.length;
        const xValues = sortedScores.map((_, index) => index);
        const yValues = sortedScores.map(score => score.score);
        const passCount = sortedScores.filter((score) => this.normalizeResult(score.result, score.score) === 'pass').length;
        const failCount = n - passCount;
        const averageRank = sortedScores.reduce((sum, score) => sum + Number(score.rank || 0), 0) / n;
        
        const sumX = xValues.reduce((a, b) => a + b, 0);
        const sumY = yValues.reduce((a, b) => a + b, 0);
        const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
        const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);
        
        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        
        // Calculate recent vs older performance
        const halfPoint = Math.floor(n / 2);
        const olderScores = sortedScores.slice(0, halfPoint);
        const recentScores = sortedScores.slice(halfPoint);
        
        const olderAvg = olderScores.reduce((sum, s) => sum + s.score, 0) / olderScores.length;
        const recentAvg = recentScores.reduce((sum, s) => sum + s.score, 0) / recentScores.length;
        
        // Calculate overall statistics
        const totalAvg = yValues.reduce((a, b) => a + b, 0) / n;
        const bestScore = Math.max(...yValues);
        const worstScore = Math.min(...yValues);
        const lastScore = yValues[yValues.length - 1];
        const improvement = recentAvg - olderAvg;
        
        // Determine trend direction
        let trendDirection;
        let trendStrength;
        
        if (Math.abs(slope) < 0.5) {
            trendDirection = 'stable';
            trendStrength = 'maintaining consistent performance';
        } else if (slope > 0) {
            trendDirection = 'improving';
            trendStrength = slope > 2 ? 'rapidly improving' : 'steadily improving';
        } else {
            trendDirection = 'declining';
            trendStrength = slope < -2 ? 'rapidly declining' : 'gradually declining';
        }
        
        return {
            direction: trendDirection,
            strength: trendStrength,
            slope: slope,
            improvement: improvement,
            totalAvg: totalAvg,
            recentAvg: recentAvg,
            olderAvg: olderAvg,
            bestScore: bestScore,
            worstScore: worstScore,
            lastScore: lastScore,
            totalTests: n,
            passCount: passCount,
            failCount: failCount,
            passRate: (passCount / n) * 100,
            averageRank: averageRank,
            latestRank: sortedScores[sortedScores.length - 1].rank
        };
    }

    renderTrends() {
        const trendsContainer = document.getElementById('trendsContainer');
        const trends = this.calculateTrends();
        
        if (!trends) {
            trendsContainer.innerHTML = '<div class="no-trends">Add at least 2 scores to see performance trends!</div>';
            return;
        }
        
        const trendClass = `trend-${trends.direction}`;
        const trendIcon = trends.direction === 'improving' ? '📈' : 
                         trends.direction === 'declining' ? '📉' : '📊';
        
        const improvementText = trends.improvement > 0 ? 
            `+${trends.improvement.toFixed(1)} points better` : 
            `${trends.improvement.toFixed(1)} points lower`;
        
        trendsContainer.innerHTML = `
            <div class="trends-container">
                <div class="trend-card ${trendClass}">
                    <div class="trend-icon">${trendIcon}</div>
                    <div class="trend-title">Overall Trend</div>
                    <div class="trend-value">${trends.direction.charAt(0).toUpperCase() + trends.direction.slice(1)}</div>
                    <div class="trend-description">${trends.strength}</div>
                </div>
                
                <div class="trend-card">
                    <div class="trend-icon">📊</div>
                    <div class="trend-title">Average Score</div>
                    <div class="trend-value">${this.formatScore(trends.totalAvg)}/200</div>
                    <div class="trend-description">${((trends.totalAvg / 200) * 100).toFixed(1)}% overall performance</div>
                </div>
                
                <div class="trend-card">
                    <div class="trend-icon">🎯</div>
                    <div class="trend-title">Recent Performance</div>
                    <div class="trend-value">${this.formatScore(trends.recentAvg)}/200</div>
                    <div class="trend-description">${improvementText} than earlier tests</div>
                </div>
                
                <div class="trend-card">
                    <div class="trend-icon">🏆</div>
                    <div class="trend-title">Best Score</div>
                    <div class="trend-value">${this.formatScore(trends.bestScore)}/200</div>
                    <div class="trend-description">${((trends.bestScore / 200) * 100).toFixed(1)}% - your personal best!</div>
                </div>
                
                <div class="trend-card">
                    <div class="trend-icon">📝</div>
                    <div class="trend-title">Latest Score</div>
                    <div class="trend-value">${this.formatScore(trends.lastScore)}/200</div>
                    <div class="trend-description">Your most recent test performance</div>
                </div>

                <div class="trend-card">
                    <div class="trend-icon">🏅</div>
                    <div class="trend-title">Average Rank</div>
                    <div class="trend-value">${trends.averageRank.toFixed(1)}</div>
                    <div class="trend-description">Average rank across all tests</div>
                </div>

                <div class="trend-card">
                    <div class="trend-icon">✅</div>
                    <div class="trend-title">Pass Rate</div>
                    <div class="trend-value">${trends.passRate.toFixed(1)}%</div>
                    <div class="trend-description">${trends.passCount} pass / ${trends.failCount} fail</div>
                </div>

                <div class="trend-card">
                    <div class="trend-icon">🔢</div>
                    <div class="trend-title">Latest Rank</div>
                    <div class="trend-value">${trends.latestRank ?? '-'}</div>
                    <div class="trend-description">Rank from the most recent test</div>
                </div>
                
                <div class="trend-card">
                    <div class="trend-icon">📈</div>
                    <div class="trend-title">Progress Rate</div>
                    <div class="trend-value">${trends.slope > 0 ? '+' : ''}${trends.slope.toFixed(2)}</div>
                    <div class="trend-description">Points per test on average</div>
                </div>
            </div>
        `;
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.scoreTracker = new ScoreTracker();
});