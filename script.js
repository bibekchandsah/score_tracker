class ScoreTracker {
    constructor() {
        this.scores = this.loadScores();
        this.chart = null;
        this.editingIndex = -1;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setMaxDate();
        this.renderScores();
        this.renderChart();
        this.renderTrends();
    }

    setupEventListeners() {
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

    setMaxDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('testDate').max = today;
        document.getElementById('editDate').max = today;
    }

    addScore() {
        const date = document.getElementById('testDate').value;
        const score = parseInt(document.getElementById('testScore').value);

        if (!date || isNaN(score)) {
            this.showAlert('Validation Error', 'Please fill in all fields correctly.');
            return;
        }

        // Allow duplicate dates - just add the score
        this.scores.push({ date, score });
        this.saveScores();
        this.renderScores();
        this.renderChart();
        this.renderTrends();
        this.clearForm();
    }

    editScore(index) {
        this.editingIndex = index;
        const score = this.scores[index];
        document.getElementById('editDate').value = score.date;
        document.getElementById('editScore').value = score.score;
        document.getElementById('editModal').style.display = 'block';
    }

    updateScore() {
        const date = document.getElementById('editDate').value;
        const score = parseInt(document.getElementById('editScore').value);

        if (!date || isNaN(score)) {
            this.showAlert('Validation Error', 'Please fill in all fields correctly.');
            return;
        }

        // Allow duplicate dates - just update the score
        this.scores[this.editingIndex] = { date, score };
        this.saveScores();
        this.renderScores();
        this.renderChart();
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

            return `
                <div class="score-item">
                    <div class="score-info">
                        <div class="score-date">${formattedDate}</div>
                        <div class="score-value">${scoreData.score}/200</div>
                        <div class="score-percentage">${percentage}%</div>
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
        
        if (this.chart) {
            this.chart.destroy();
        }

        if (this.scores.length === 0) {
            ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
            ctx.font = '16px Arial';
            ctx.fillStyle = '#666';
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
                    borderColor: '#4facfe',
                    backgroundColor: 'rgba(79, 172, 254, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#4facfe',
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
                        position: 'top'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const percentage = ((context.parsed.y / 200) * 100).toFixed(1);
                                return `Score: ${context.parsed.y}/200 (${percentage}%)`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 200,
                        ticks: {
                            stepSize: 25
                        },
                        title: {
                            display: true,
                            text: 'Score (out of 200)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Test Date'
                        }
                    }
                },
                elements: {
                    point: {
                        hoverBackgroundColor: '#00f2fe'
                    }
                }
            }
        });
    }

    loadScores() {
        const saved = localStorage.getItem('mockTestScores');
        return saved ? JSON.parse(saved) : [];
    }

    saveScores() {
        localStorage.setItem('mockTestScores', JSON.stringify(this.scores));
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
            totalTests: n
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
                    <div class="trend-value">${trends.totalAvg.toFixed(1)}/200</div>
                    <div class="trend-description">${((trends.totalAvg / 200) * 100).toFixed(1)}% overall performance</div>
                </div>
                
                <div class="trend-card">
                    <div class="trend-icon">🎯</div>
                    <div class="trend-title">Recent Performance</div>
                    <div class="trend-value">${trends.recentAvg.toFixed(1)}/200</div>
                    <div class="trend-description">${improvementText} than earlier tests</div>
                </div>
                
                <div class="trend-card">
                    <div class="trend-icon">🏆</div>
                    <div class="trend-title">Best Score</div>
                    <div class="trend-value">${trends.bestScore}/200</div>
                    <div class="trend-description">${((trends.bestScore / 200) * 100).toFixed(1)}% - your personal best!</div>
                </div>
                
                <div class="trend-card">
                    <div class="trend-icon">📝</div>
                    <div class="trend-title">Latest Score</div>
                    <div class="trend-value">${trends.lastScore}/200</div>
                    <div class="trend-description">Your most recent test performance</div>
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