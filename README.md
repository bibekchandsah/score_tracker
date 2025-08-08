# 📊 Mock Test Score Tracker

A modern, responsive web application for tracking and analyzing your mock test performance. Built with vanilla JavaScript, HTML5, and CSS3 with a beautiful glassmorphism design.

![Mock Test Score Tracker](https://img.shields.io/badge/Status-Active-brightgreen)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Features

### 📈 Score Management
- **Add Scores**: Easy form to input test dates and scores (out of 200)
- **Edit Scores**: Modify existing entries with a user-friendly modal
- **Delete Scores**: Remove entries with confirmation dialog
- **Data Persistence**: All data stored locally in browser storage

### 📊 Visual Analytics
- **Interactive Charts**: Beautiful line charts showing score progression over time
- **Performance Trends**: AI-powered analysis showing if you're improving, declining, or stable
- **Statistics Dashboard**: Key metrics including averages, best scores, and progress rates

### 🎯 Performance Insights
- **Trend Analysis**: Linear regression to determine performance direction
- **Recent vs Historical**: Compare recent performance with older scores
- **Progress Tracking**: Points gained/lost per test on average
- **Personal Records**: Track your best and latest scores

### 🎨 Modern UI/UX
- **Glassmorphism Design**: Modern frosted glass aesthetic
- **Smooth Animations**: Micro-interactions and hover effects
- **Responsive Layout**: Works perfectly on desktop, tablet, and mobile
- **Dark/Light Contrast**: Easy-to-read typography and color scheme

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No server required - runs entirely in the browser

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/bibekchandsah/score_tracker.git
   cd score_tracker
   ```

2. **Open in browser**
   ```bash
   # Simply open index.html in your browser
   open index.html
   # or
   double-click index.html
   ```

3. **Start tracking!**
   - Add your first test score
   - Watch the trends develop as you add more data

## 📁 Project Structure

```
mock-test-score-tracker/
├── index.html          # Main HTML file
├── style.css           # Styles and animations
├── script.js           # JavaScript functionality
├── favicon/            # Favicon files
│   ├── favicon-16x16.png
│   ├── favicon-32x32.png
│   └── ...
└── README.md           # This file
```

## 🛠️ Technical Details

### Built With
- **HTML5**: Semantic markup and modern form elements
- **CSS3**: Flexbox, Grid, animations, and glassmorphism effects
- **Vanilla JavaScript**: ES6+ features, classes, and modern APIs
- **Chart.js**: Beautiful, responsive charts
- **Local Storage**: Client-side data persistence

### Key Technologies
- **Responsive Design**: Mobile-first approach with CSS Grid and Flexbox
- **Modern CSS**: Custom properties, animations, and advanced selectors
- **ES6+ JavaScript**: Classes, arrow functions, destructuring, and more
- **Chart.js Integration**: Interactive and animated data visualization

## 📊 How It Works

### Data Storage
- Uses browser's `localStorage` to persist data
- JSON format for easy data management
- No server or database required

### Trend Analysis Algorithm
```javascript
// Linear regression for trend detection
const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);

// Classification
if (Math.abs(slope) < 0.5) return 'stable';
else if (slope > 0) return 'improving';
else return 'declining';
```

### Performance Metrics
- **Overall Average**: Mean of all test scores
- **Recent Performance**: Average of latest 50% of tests
- **Improvement Rate**: Points gained per test (slope)
- **Best Score**: Highest score achieved

## 🎨 Design Features

### Visual Elements
- **Glassmorphism**: Frosted glass containers with backdrop blur
- **Gradient Backgrounds**: Multi-stop gradients for depth
- **Smooth Animations**: CSS transitions and keyframe animations
- **Interactive Cards**: Hover effects and micro-interactions

### Color Palette
- **Primary**: `#4facfe` to `#00f2fe` (Blue gradient)
- **Success**: `#48bb78` to `#38a169` (Green gradient)
- **Danger**: `#f56565` to `#e53e3e` (Red gradient)
- **Warning**: `#ed8936` to `#dd6b20` (Orange gradient)

## 📱 Responsive Design

### Breakpoints
- **Desktop**: 1200px+ (Full layout)
- **Tablet**: 768px - 1199px (Adapted layout)
- **Mobile**: < 768px (Stacked layout)
- **Small Mobile**: < 480px (Compact layout)

### Mobile Features
- Touch-friendly buttons and inputs
- Optimized spacing and typography
- Collapsible sections for better navigation
- Swipe-friendly interactions

## 🔧 Customization

### Adding New Features
1. **New Metrics**: Add calculations in `calculateTrends()` method
2. **Chart Types**: Extend Chart.js configuration in `renderChart()`
3. **Styling**: Modify CSS custom properties for theme changes
4. **Data Export**: Add JSON/CSV export functionality

### Configuration Options
```javascript
// In script.js - modify these values
const MAX_SCORE = 200;          // Maximum possible score
const TREND_THRESHOLD = 0.5;    // Sensitivity for trend detection
const CHART_HEIGHT = 400;       // Chart container height
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow existing code style and conventions
- Add comments for complex functionality
- Test on multiple browsers and devices
- Ensure responsive design principles

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Chart.js** - Beautiful charts and graphs
- **Google Fonts** - Inter font family
- **CSS Tricks** - Glassmorphism and animation inspiration
- **MDN Web Docs** - JavaScript and CSS references

## 📞 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/yourusername/mock-test-score-tracker/issues) page
2. Create a new issue with detailed description
3. Include browser version and steps to reproduce

## 🔮 Future Enhancements

- [ ] Data export/import functionality
- [ ] Multiple test categories/subjects
- [ ] Goal setting and achievement tracking
- [ ] Performance comparison with peers
- [ ] Advanced analytics and insights
- [ ] PWA (Progressive Web App) support
- [ ] Dark/light theme toggle
- [ ] Print-friendly reports

---

**Made with ❤️ for students and test-takers everywhere**

*Happy studying! 📚✨*