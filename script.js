// Credit Scoring System JavaScript

class CreditScoringSystem {
    constructor() {
        this.form = document.getElementById('creditForm');
        this.submitBtn = document.getElementById('submitBtn');
        this.resultCard = document.getElementById('resultCard');
        this.loadingSpinner = document.getElementById('loadingSpinner');
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        
        // FIXED: Remove input validation during typing - only validate on submit
        // This allows free typing without interference
        const inputs = this.form.querySelectorAll('.form-input');
        inputs.forEach(input => {
            // Only add focus/blur for visual effects, no validation during typing
            input.addEventListener('focus', () => {
                input.parentElement.classList.add('focused');
            });
            input.addEventListener('blur', () => {
                input.parentElement.classList.remove('focused');
            });
        });
    }

    validateInput(input) {
        const value = parseFloat(input.value);
        let isValid = true;
        
        // Remove previous error styling
        input.classList.remove('error');
        
        switch(input.name) {
            case 'age':
                isValid = value >= 18 && value <= 100;
                break;
            case 'income':
                isValid = value > 0;
                break;
            case 'employment':
                isValid = value >= 0 && value <= 50;
                break;
            case 'debtRatio':
                isValid = value >= 0 && value <= 100;
                break;
            case 'creditHistory':
                isValid = value >= 0 && value <= 50;
                break;
            case 'loanAmount':
                isValid = value >= 1000;
                break;
        }
        
        if (!isValid && input.value !== '') {
            input.classList.add('error');
        }
        
        return isValid;
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        
        // Validate all inputs
        const inputs = this.form.querySelectorAll('.form-input');
        let allValid = true;
        
        inputs.forEach(input => {
            if (!this.validateInput(input)) {
                allValid = false;
            }
        });
        
        if (!allValid) {
            this.showError('Please correct the highlighted fields');
            return;
        }
        
        // Show loading state
        this.setLoadingState(true);
        
        // Collect form data
        const formData = new FormData(this.form);
        const data = {
            age: parseInt(formData.get('age')),
            income: parseFloat(formData.get('income')),
            employment: parseFloat(formData.get('employment')),
            debtRatio: parseFloat(formData.get('debtRatio')),
            creditHistory: parseFloat(formData.get('creditHistory')),
            loanAmount: parseFloat(formData.get('loanAmount'))
        };
        
        try {
            // Simulate API call delay
            await this.delay(2000);
            
            // Calculate risk score (simplified algorithm)
            const riskScore = this.calculateRiskScore(data);
            
            // Display results
            this.displayResults(riskScore, data);
            
        } catch (error) {
            this.showError('An error occurred while processing your request');
        } finally {
            this.setLoadingState(false);
        }
    }

    calculateRiskScore(data) {
        // Simplified risk scoring algorithm
        let score = 0.5; // Base score
        
        // Age factor (younger = higher risk)
        if (data.age < 25) score += 0.1;
        else if (data.age > 45) score -= 0.1;
        
        // Income factor
        const incomeRatio = data.loanAmount / data.income;
        if (incomeRatio > 5) score += 0.2;
        else if (incomeRatio < 2) score -= 0.15;
        
        // Employment stability
        if (data.employment < 1) score += 0.15;
        else if (data.employment > 5) score -= 0.1;
        
        // Debt-to-income ratio
        if (data.debtRatio > 40) score += 0.2;
        else if (data.debtRatio < 20) score -= 0.1;
        
        // Credit history length
        if (data.creditHistory < 2) score += 0.15;
        else if (data.creditHistory > 10) score -= 0.1;
        
        // Loan amount factor
        if (data.loanAmount > 500000) score += 0.1;
        
        // Ensure score is between 0 and 1
        score = Math.max(0, Math.min(1, score));
        
        return {
            score: score,
            confidence: Math.random() * 0.2 + 0.8, // 80-100% confidence
            isHighRisk: score > 0.5,
            incomeRatio: incomeRatio
        };
    }

    displayResults(riskResult, inputData) {
        // Update risk status
        const riskStatus = document.getElementById('riskStatus');
        const riskIcon = document.getElementById('riskIcon');
        const riskLabel = document.getElementById('riskLabel');
        const riskScoreValue = document.getElementById('riskScoreValue');
        
        if (riskResult.isHighRisk) {
            riskStatus.className = 'risk-status high-risk';
            riskLabel.textContent = 'HIGH RISK';
            riskIcon.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
        } else {
            riskStatus.className = 'risk-status low-risk';
            riskLabel.textContent = 'LOW RISK';
            riskIcon.innerHTML = '<i class="fas fa-shield-alt"></i>';
        }
        
        riskScoreValue.textContent = riskResult.score.toFixed(3);
        
        // Update confidence with animated SVG ring
        const confidenceValue = document.getElementById('confidenceValue');
        const confidenceRing = document.getElementById('confidenceRing');
        const confidence = Math.round(riskResult.confidence * 100);
        
        confidenceValue.textContent = `${confidence}%`;
        
        // Animate confidence ring
        const circumference = 2 * Math.PI * 36; // radius = 36 (updated for new size)
        const offset = circumference - (confidence / 100) * circumference;
        confidenceRing.style.strokeDasharray = circumference;
        confidenceRing.style.strokeDashoffset = offset;
        
        // Update recommendation
        const recommendationBadge = document.getElementById('recommendationBadge');
        const recommendationText = document.getElementById('recommendationText');
        const recommendationIcon = document.getElementById('recommendationIcon');
        
        if (riskResult.isHighRisk) {
            recommendationBadge.className = 'recommendation-badge reject';
            recommendationText.textContent = 'REJECT LOAN';
            recommendationIcon.className = 'recommendation-icon fas fa-times-circle';
        } else {
            recommendationBadge.className = 'recommendation-badge approve';
            recommendationText.textContent = 'APPROVE LOAN';
            recommendationIcon.className = 'recommendation-icon fas fa-check-circle';
        }
        
        // Update metrics
        document.getElementById('displayRiskScore').textContent = riskResult.score.toFixed(3);
        document.getElementById('displayLoanAmount').textContent = this.formatCurrency(inputData.loanAmount);
        document.getElementById('displayIncomeRatio').textContent = `${riskResult.incomeRatio.toFixed(1)}x`;
        
        // Show result card with animation
        this.resultCard.style.display = 'block';
        this.resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        // Add stagger animation to metric cards
        const metricCards = document.querySelectorAll('.metric-card');
        metricCards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
            card.style.animation = 'slideInUp 0.5s ease-out forwards';
        });
    }

    setLoadingState(isLoading) {
        if (isLoading) {
            this.submitBtn.classList.add('loading');
            this.submitBtn.disabled = true;
        } else {
            this.submitBtn.classList.remove('loading');
            this.submitBtn.disabled = false;
        }
    }

    showError(message) {
        // Create and show error notification with blue/amber theme (NO RED)
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.innerHTML = `
            <div class="error-content">
                <i class="fas fa-exclamation-triangle"></i>
                <span>${message}</span>
            </div>
        `;
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
            color: white;
            padding: 16px 24px;
            border-radius: 16px;
            border: 1px solid rgba(245, 158, 11, 0.3);
            box-shadow: 0 8px 32px rgba(245, 158, 11, 0.3);
            z-index: 1000;
            animation: slideInRight 0.3s ease-out;
            backdrop-filter: blur(10px);
            font-weight: 500;
            display: flex;
            align-items: center;
            gap: 12px;
        `;
        
        document.body.appendChild(errorDiv);
        
        // Remove after 5 seconds
        setTimeout(() => {
            errorDiv.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => errorDiv.remove(), 300);
        }, 5000);
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new CreditScoringSystem();
});

// Add some interactive enhancements
document.addEventListener('DOMContentLoaded', () => {
    // Add hover effects to nav links and handle navigation
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Get the section name from the link text
            const sectionName = link.querySelector('span').textContent.toLowerCase();
            switchSection(sectionName);
        });
    });
    
    // Initialize with dashboard section
    switchSection('dashboard');
    switchSection('dashboard');
    
    // FIXED: Clean input handling - no formatting interference during typing
    // Only basic validation without modifying values
    const debtRatioInput = document.querySelector('input[name="debtRatio"]');
    if (debtRatioInput) {
        debtRatioInput.addEventListener('input', (e) => {
            // Only prevent values over 100, don't format
            let value = parseFloat(e.target.value);
            if (value > 100) {
                e.target.value = '100';
            }
        });
    }
});

// Function to switch between sections
function switchSection(sectionName) {
    console.log('🔄 Switching to section:', sectionName);
    
    // Hide all sections first
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
        section.style.display = 'none';
        section.style.visibility = 'hidden';
        section.style.opacity = '0';
    });
    
    // Update navbar active state
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    
    // Show the selected section
    let targetSection;
    let activeNavLink;
    
    switch(sectionName) {
        case 'dashboard':
            targetSection = document.getElementById('dashboardSection');
            activeNavLink = document.querySelector('.nav-link[onclick*="dashboard"]');
            break;
        case 'assess':
            targetSection = document.getElementById('assessSection');
            activeNavLink = document.querySelector('.nav-link[onclick*="assess"]');
            break;
        case 'analytics':
            targetSection = document.getElementById('analyticsSection');
            activeNavLink = document.querySelector('.nav-link[onclick*="analytics"]');
            console.log('📊 Analytics section selected');
            break;
        default:
            targetSection = document.getElementById('dashboardSection');
            activeNavLink = document.querySelector('.nav-link[onclick*="dashboard"]');
    }
    
    console.log('🎯 Target section found:', !!targetSection);
    
    if (targetSection) {
        // Show and activate the target section
        targetSection.style.display = 'block';
        targetSection.style.visibility = 'visible';
        targetSection.classList.add('active');
        
        // Activate the corresponding nav link
        if (activeNavLink) {
            activeNavLink.classList.add('active');
        }
        
        // Animate section entrance
        targetSection.style.opacity = '0';
        targetSection.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            targetSection.style.transition = 'all 0.3s ease-out';
            targetSection.style.opacity = '1';
            targetSection.style.transform = 'translateY(0)';
        }, 50);
        
        // Update analytics activity if switching to analytics
        if (sectionName === 'analytics') {
            console.log('📋 Updating Analytics section...');
            setTimeout(() => {
                // Update the analytics table with saved assessment data
                updateAnalyticsTable();
                console.log('✅ Analytics section updated');
            }, 100);
        }
        
        console.log('✅ Section activated successfully:', sectionName);
    } else {
        console.error('❌ Section not found:', sectionName);
    }
}

// Enhanced UI interactions for the blue theme
document.addEventListener('DOMContentLoaded', () => {
    // Enhanced input interactions
    const inputs = document.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', () => {
            input.parentElement.classList.remove('focused');
        });
    });
    
    // Enhanced navigation handling
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            // Remove active from all nav links
            navLinks.forEach(l => l.classList.remove('active'));
            
            // Add active to clicked link
            link.classList.add('active');
            
            // Get section name from onclick attribute or text content
            const onclickAttr = link.getAttribute('onclick');
            let sectionName = 'dashboard';
            
            if (onclickAttr) {
                const match = onclickAttr.match(/switchSection\('([^']+)'\)/);
                if (match) {
                    sectionName = match[1];
                }
            } else {
                // Fallback to text content
                const linkText = link.querySelector('span').textContent.toLowerCase();
                sectionName = linkText;
            }
            
            console.log('Nav clicked, switching to:', sectionName);
            switchSection(sectionName);
        });
    });
    
    // Clean input handling - no formatting during typing
    // Format only for final display
});







// Enhanced premium fintech interactions
document.addEventListener('DOMContentLoaded', () => {
    // Button ripple effect
    const button = document.querySelector('.btn-primary');
    if (button) {
        button.addEventListener('click', function(e) {
            const ripple = this.querySelector('.btn-ripple');
            if (ripple) {
                ripple.style.transform = 'scale(1)';
                setTimeout(() => {
                    ripple.style.transform = 'scale(0)';
                }, 600);
            }
        });
    }
    
    // Enhanced input focus effects
    const inputs = document.querySelectorAll('.form-input');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', () => {
            input.parentElement.classList.remove('focused');
        });
    });
    
    // Create floating particles in existing container
    const particleContainer = document.querySelector('.floating-particles');
    if (particleContainer) {
        for (let i = 0; i < 12; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 3 + 1}px;
                height: ${Math.random() * 3 + 1}px;
                background: rgba(59, 130, 246, ${Math.random() * 0.4 + 0.2});
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: floatUp ${Math.random() * 15 + 10}s linear infinite;
                animation-delay: ${Math.random() * 5}s;
            `;
            particleContainer.appendChild(particle);
        }
    }
});



// 📊 ANALYTICS ACTIVITY DISPLAY FUNCTIONS
function updateAnalyticsActivityDisplay() {
    const analyticsActivityList = document.getElementById('analyticsActivityList');
    if (!analyticsActivityList) return;
    
    analyticsActivityList.innerHTML = '';
    
    if (recentActivities.length === 0) {
        analyticsActivityList.innerHTML = `
            <div class="no-activity-message">
                <p>No recent activity to display</p>
                <button class="start-assessment-btn" onclick="switchSection('assess')">
                    Start New Assessment
                </button>
            </div>
        `;
        return;
    }
    
    recentActivities.forEach((activity, index) => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item-analytics';
        
        const statusIcon = activity.status === 'approved' ? 'check' : 'times';
        const statusClass = activity.status === 'approved' ? 'approved' : 'rejected';
        
        activityItem.innerHTML = `
            <div class="activity-status-icon ${statusClass}">
                <i class="fas fa-${statusIcon}"></i>
            </div>
            <div class="activity-details">
                <div class="activity-title">Loan #${activity.id} ${activity.status === 'approved' ? 'Approved' : 'Rejected'}</div>
                <div class="activity-time">${activity.time}</div>
                <div class="activity-info">Age: ${activity.details.age}, Income: $${(activity.details.income/1000).toFixed(0)}K, DTI: ${activity.details.dti}%</div>
            </div>
            <div class="activity-amount">$${activity.amount.toLocaleString()}</div>
        `;
        
        analyticsActivityList.appendChild(activityItem);
    });
}

// Function to update activity statistics
function updateActivityStats() {
    const approvedCount = recentActivities.filter(a => a.status === 'approved').length;
    const rejectedCount = recentActivities.filter(a => a.status === 'rejected').length;
    const totalAssessments = recentActivities.length;
    
    // Calculate total amount correctly
    const totalAmount = recentActivities.reduce((sum, a) => {
        const amount = a.loanAmount || a.amount || 0;
        return sum + amount;
    }, 0);
    
    // Update stat displays if they exist
    const approvedCountEl = document.getElementById('approvedCount');
    const rejectedCountEl = document.getElementById('rejectedCount');
    const totalAssessmentsEl = document.getElementById('totalAssessments');
    const totalAmountEl = document.getElementById('totalAmount');
    
    if (approvedCountEl) approvedCountEl.textContent = approvedCount;
    if (rejectedCountEl) rejectedCountEl.textContent = rejectedCount;
    if (totalAssessmentsEl) totalAssessmentsEl.textContent = totalAssessments;
    
    // Format and display total amount
    if (totalAmountEl) {
        if (totalAmount >= 1000000) {
            totalAmountEl.textContent = `$${(totalAmount / 1000000).toFixed(1)}M`;
        } else if (totalAmount >= 1000) {
            totalAmountEl.textContent = `$${(totalAmount / 1000).toFixed(0)}K`;
        } else {
            totalAmountEl.textContent = `$${totalAmount.toLocaleString()}`;
        }
    }
    
    console.log('📊 Activity Stats Updated:', {
        approved: approvedCount,
        rejected: rejectedCount,
        total: totalAssessments,
        totalAmount: `$${totalAmount.toLocaleString()}`
    });
}

// Function to switch between sections
function switchSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
        section.style.display = 'none';
    });
    
    // Show the selected section
    let targetSection;
    switch(sectionName) {
        case 'dashboard':
            targetSection = document.getElementById('dashboardSection');
            break;
        case 'assess':
            targetSection = document.getElementById('assessSection');
            break;
        case 'analytics':
            targetSection = document.getElementById('analyticsSection');
            break;
        default:
            targetSection = document.getElementById('dashboardSection');
    }
    
    if (targetSection) {
        targetSection.style.display = 'block';
        targetSection.classList.add('active');
        
        // Update analytics activity if switching to analytics
        if (sectionName === 'analytics') {
            setTimeout(() => {
                updateAnalyticsActivityDisplay();
            }, 100);
        }
    }
}
// 🔄 DYNAMIC RECENT ACTIVITY SYSTEM
let recentActivities = [
    {
        id: 1247,
        status: 'approved',
        time: '2 minutes ago',
        amount: 45000,
        details: { age: 35, income: 60000, dti: 28, employment: 5.5, creditHistory: 8 },
        riskScore: 0.35
    },
    {
        id: 1246,
        status: 'rejected',
        time: '5 minutes ago',
        amount: 120000,
        details: { age: 25, income: 35000, dti: 55, employment: 1.2, creditHistory: 2 },
        riskScore: 0.75
    },
    {
        id: 1245,
        status: 'approved',
        time: '8 minutes ago',
        amount: 75000,
        details: { age: 42, income: 75000, dti: 22, employment: 8.0, creditHistory: 12 },
        riskScore: 0.25
    },
    {
        id: 1244,
        status: 'rejected',
        time: '12 minutes ago',
        amount: 85000,
        details: { age: 28, income: 40000, dti: 48, employment: 2.5, creditHistory: 3 },
        riskScore: 0.68
    },
    {
        id: 1243,
        status: 'approved',
        time: '15 minutes ago',
        amount: 55000,
        details: { age: 38, income: 65000, dti: 25, employment: 6.0, creditHistory: 10 },
        riskScore: 0.30
    }
];

let nextLoanId = 1248;

// Function to clear form and reset state
function clearFormAndErrors() {
    console.log('🧹 Clearing form and errors...');
    
    // Clear all form inputs
    const form = document.getElementById('creditForm');
    if (form) {
        form.reset();
        
        // Remove error classes from inputs
        const inputs = form.querySelectorAll('.form-input');
        inputs.forEach(input => {
            input.classList.remove('error');
            input.parentElement.classList.remove('focused');
        });
    }
    
    // Hide result card
    const resultCard = document.getElementById('resultCard');
    if (resultCard) {
        resultCard.style.display = 'none';
    }
    
    // Remove any error notifications
    const errorNotifications = document.querySelectorAll('.error-notification');
    errorNotifications.forEach(notification => notification.remove());
    
    console.log('✅ Form cleared and reset');
}

// Function to add new activity when assessment is completed
function addRecentActivity(assessmentData, result) {
    console.log('📝 Adding new activity to recent assessments...');
    
    const newActivity = {
        id: nextLoanId++,
        status: result.isHighRisk ? 'rejected' : 'approved',
        time: 'Just now',
        submittedAt: new Date().toLocaleString(),
        age: assessmentData.age,
        income: assessmentData.income,
        employment: assessmentData.employment,
        debtRatio: assessmentData.debtRatio,
        creditHistory: assessmentData.creditHistory,
        loanAmount: assessmentData.loanAmount,
        riskScore: result.score,
        confidence: result.confidence
    };
    
    // Add to beginning of array
    recentActivities.unshift(newActivity);
    
    // Keep only last 20 activities for better performance
    if (recentActivities.length > 20) {
        recentActivities = recentActivities.slice(0, 20);
    }
    
    // Update all displays
    updateActivityDisplay();
    updateAnalyticsTable();
    updateActivityStats();
    
    // Show notification
    showActivityNotification(newActivity);
    
    // Update dashboard stats
    updateDashboardStats();
    
    console.log('✅ New activity added successfully');
}

// Function to update the complete assessments table
function updateAllAssessmentsTable() {
    console.log('📊 Updating All Assessments Table');
    const tableBody = document.getElementById('assessmentsTableBody');
    if (!tableBody) {
        console.error('❌ Assessments table body not found');
        return;
    }
    
    console.log('✅ Table body found, updating with', recentActivities.length, 'assessments');
    tableBody.innerHTML = '';
    
    if (recentActivities.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="10" style="text-align: center; padding: 2rem; color: var(--ice-blue);">
                    No assessments data available. Submit an assessment to see data here.
                </td>
            </tr>
        `;
        return;
    }
    
    recentActivities.forEach((activity, index) => {
        const row = document.createElement('tr');
        if (index === 0 && activity.time === 'Just now') {
            row.classList.add('new-assessment');
            row.style.background = 'rgba(59, 130, 246, 0.1)';
            row.style.border = '1px solid rgba(59, 130, 246, 0.3)';
        }
        
        const statusClass = activity.status === 'approved' ? 'approved' : 'rejected';
        const riskClass = activity.riskScore > 0.5 ? 'high' : 'low';
        
        row.innerHTML = `
            <td><span class="loan-id">#${activity.id}</span></td>
            <td><span class="status-badge ${statusClass}">${activity.status === 'approved' ? 'Approved' : 'Rejected'}</span></td>
            <td>${activity.details.age}</td>
            <td>$${activity.details.income.toLocaleString()}</td>
            <td>${activity.details.employment} years</td>
            <td>${activity.details.dti}%</td>
            <td>${activity.details.creditHistory} years</td>
            <td>$${activity.amount.toLocaleString()}</td>
            <td><span class="risk-score ${riskClass}">${activity.riskScore.toFixed(2)}</span></td>
            <td>${activity.time}</td>
        `;
        
        tableBody.appendChild(row);
    });
    
    console.log('✅ All assessments table updated successfully');
}

// Function to refresh all assessments
function refreshAllAssessments() {
    const refreshBtn = document.querySelector('.assessments-table-container .refresh-btn');
    if (refreshBtn) {
        refreshBtn.style.animation = 'spin 1s linear';
        setTimeout(() => {
            refreshBtn.style.animation = '';
        }, 1000);
    }
    
    // Update timestamps
    recentActivities.forEach((activity, index) => {
        if (activity.time === 'Just now') {
            activity.time = '1 minute ago';
        } else if (activity.time.includes('minute')) {
            const minutes = parseInt(activity.time) + 1;
            activity.time = `${minutes} minutes ago`;
        }
    });
    
    updateAllAssessmentsTable();
    
    // Show refresh notification
    const notification = document.createElement('div');
    notification.className = 'refresh-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-sync-alt"></i>
            <span>Assessments data refreshed</span>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
        color: white;
        padding: 0.75rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
        z-index: 1000;
        animation: slideInRight 0.3s ease-out;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Function to update activity display
function updateActivityDisplay() {
    const activityList = document.getElementById('activityList');
    if (!activityList) return;
    
    activityList.innerHTML = '';
    
    recentActivities.forEach((activity, index) => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        if (index === 0 && activity.time === 'Just now') {
            activityItem.classList.add('new-activity');
        }
        
        activityItem.innerHTML = `
            <div class="activity-icon ${activity.status}">
                <i class="fas fa-${activity.status === 'approved' ? 'check' : 'times'}"></i>
            </div>
            <div class="activity-info">
                <p class="activity-title">Loan #${activity.id} ${activity.status === 'approved' ? 'Approved' : 'Rejected'}</p>
                <p class="activity-time">${activity.time}</p>
                <p class="activity-details">Age: ${activity.details.age}, Income: $${(activity.details.income/1000).toFixed(0)}K, DTI: ${activity.details.dti}%</p>
            </div>
            <div class="activity-amount">$${activity.amount.toLocaleString()}</div>
        `;
        
        activityList.appendChild(activityItem);
    });
}

// Function to show activity notification
function showActivityNotification(activity) {
    const notification = document.createElement('div');
    notification.className = 'activity-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-icon ${activity.status}">
                <i class="fas fa-${activity.status === 'approved' ? 'check-circle' : 'times-circle'}"></i>
            </div>
            <div class="notification-text">
                <h4>New Assessment Complete!</h4>
                <p>Loan #${activity.id} ${activity.status === 'approved' ? 'Approved' : 'Rejected'} - $${activity.amount.toLocaleString()}</p>
            </div>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${activity.status === 'approved' ? 
            'linear-gradient(135deg, #0d9488 0%, #0891b2 100%)' : 
            'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 16px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        animation: slideInRight 0.5s ease-out;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        min-width: 300px;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-out';
        setTimeout(() => notification.remove(), 500);
    }, 5000);
}

// Function to refresh activity (simulate new data)
function refreshActivity() {
    const refreshBtn = document.querySelector('.refresh-btn');
    if (refreshBtn) {
        refreshBtn.style.animation = 'spin 1s linear';
        setTimeout(() => {
            refreshBtn.style.animation = '';
        }, 1000);
    }
    
    // Update timestamps
    recentActivities.forEach((activity, index) => {
        if (activity.time === 'Just now') {
            activity.time = '1 minute ago';
        } else if (activity.time.includes('minute')) {
            const minutes = parseInt(activity.time) + 1;
            activity.time = `${minutes} minutes ago`;
        }
    });
    
    updateActivityDisplay();
    
    // Show refresh notification
    const notification = document.createElement('div');
    notification.className = 'refresh-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-sync-alt"></i>
            <span>Activity refreshed</span>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
        color: white;
        padding: 0.75rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
        z-index: 1000;
        animation: slideInRight 0.3s ease-out;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

// Function to update dashboard stats
function updateDashboardStats() {
    const approvedCount = recentActivities.filter(a => a.status === 'approved').length;
    const rejectedCount = recentActivities.filter(a => a.status === 'rejected').length;
    const totalAssessments = recentActivities.length;
    
    // Calculate total amount correctly
    const totalAmount = recentActivities.reduce((sum, a) => {
        const amount = a.loanAmount || a.amount || 0;
        return sum + amount;
    }, 0);
    
    console.log('📊 Dashboard Stats:', {
        approved: approvedCount,
        rejected: rejectedCount,
        total: totalAssessments,
        totalAmount: `$${totalAmount.toLocaleString()}`
    });
    
    // Update stat cards with animation
    const statCards = document.querySelectorAll('.stat-value');
    statCards.forEach(card => {
        card.style.animation = 'pulse 0.5s ease-out';
        setTimeout(() => {
            card.style.animation = '';
        }, 500);
    });
}

// Override the existing assessment form submission to save data
document.addEventListener('DOMContentLoaded', function() {
    const creditForm = document.getElementById('creditForm');
    if (creditForm) {
        creditForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('📝 Form submitted - saving assessment data...');
            
            // Get form data
            const formData = new FormData(creditForm);
            const assessmentData = {
                age: parseInt(formData.get('age')),
                income: parseFloat(formData.get('income')),
                employment: parseFloat(formData.get('employment')),
                debtRatio: parseFloat(formData.get('debtRatio')),
                creditHistory: parseFloat(formData.get('creditHistory')),
                loanAmount: parseFloat(formData.get('loanAmount'))
            };
            
            // Calculate risk score
            const riskResult = calculateRiskScore(assessmentData);
            
            // Save to analytics immediately
            const newAssessment = {
                id: nextLoanId++,
                status: riskResult.isHighRisk ? 'rejected' : 'approved',
                time: 'Just now',
                submittedAt: new Date().toLocaleString(),
                age: assessmentData.age,
                income: assessmentData.income,
                employment: assessmentData.employment,
                debtRatio: assessmentData.debtRatio,
                creditHistory: assessmentData.creditHistory,
                loanAmount: assessmentData.loanAmount,
                riskScore: riskResult.score,
                confidence: riskResult.confidence,
                details: {
                    age: assessmentData.age,
                    income: assessmentData.income,
                    dti: assessmentData.debtRatio,
                    employment: assessmentData.employment,
                    creditHistory: assessmentData.creditHistory
                },
                amount: assessmentData.loanAmount
            };
            
            // Add to beginning of activities array
            recentActivities.unshift(newAssessment);
            
            // Keep only last 50 assessments
            if (recentActivities.length > 50) {
                recentActivities = recentActivities.slice(0, 50);
            }
            
            // Update all displays
            updateActivityDisplay();
            updateAnalyticsTable();
            updateModalStats();
            updateModalTable();
            
            // Show success notification
            showAssessmentRegisteredNotification(newAssessment);
            
            console.log('✅ Assessment data saved successfully:', newAssessment);
            
            // Continue with normal form processing (let the original system handle display)
            // This ensures the risk assessment results still show properly
        });
    }
});

// Standalone risk calculation function
function calculateRiskScore(data) {
    let score = 0.5; // Base score
    
    // Age factor (younger = higher risk)
    if (data.age < 25) score += 0.1;
    else if (data.age > 45) score -= 0.1;
    
    // Income factor
    const incomeRatio = data.loanAmount / data.income;
    if (incomeRatio > 5) score += 0.2;
    else if (incomeRatio < 2) score -= 0.15;
    
    // Employment stability
    if (data.employment < 1) score += 0.15;
    else if (data.employment > 5) score -= 0.1;
    
    // Debt-to-income ratio
    if (data.debtRatio > 40) score += 0.2;
    else if (data.debtRatio < 20) score -= 0.1;
    
    // Credit history length
    if (data.creditHistory < 2) score += 0.15;
    else if (data.creditHistory > 10) score -= 0.1;
    
    // Loan amount factor
    if (data.loanAmount > 500000) score += 0.1;
    
    // Ensure score is between 0 and 1
    score = Math.max(0, Math.min(1, score));
    
    return {
        score: score,
        confidence: Math.random() * 0.2 + 0.8, // 80-100% confidence
        isHighRisk: score > 0.5,
        incomeRatio: incomeRatio
    };
}

// Function to save assessment data to analytics
function saveAssessmentToAnalytics(assessmentData, riskResult) {
    console.log('💾 Saving assessment to analytics...');
    
    const newAssessment = {
        id: nextLoanId++,
        status: riskResult.isHighRisk ? 'rejected' : 'approved',
        time: new Date().toLocaleString(),
        submittedAt: 'Just now',
        age: assessmentData.age,
        income: assessmentData.income,
        employment: assessmentData.employment,
        debtRatio: assessmentData.debtRatio,
        creditHistory: assessmentData.creditHistory,
        loanAmount: assessmentData.loanAmount,
        amount: assessmentData.loanAmount, // Keep both for compatibility
        riskScore: riskResult.score,
        confidence: riskResult.confidence
    };
    
    // Add to beginning of array
    recentActivities.unshift(newAssessment);
    
    // Keep only last 20 assessments
    if (recentActivities.length > 20) {
        recentActivities = recentActivities.slice(0, 20);
    }
    
    // Calculate and log total amount
    const totalAmount = recentActivities.reduce((sum, a) => {
        const amount = a.loanAmount || a.amount || 0;
        return sum + amount;
    }, 0);
    
    console.log('💰 Total Loan Amount:', `$${totalAmount.toLocaleString()}`);
    console.log('📊 Assessment Details:', newAssessment);
    
    // Update analytics table immediately
    updateAnalyticsTable();
    
    console.log('✅ Assessment saved to analytics');
}

// Function to update analytics table with saved data
function updateAnalyticsTable() {
    console.log('📊 Updating analytics table...');
    
    const tableBody = document.getElementById('simpleAssessmentsTable');
    if (!tableBody) {
        console.error('❌ Analytics table not found');
        return;
    }
    
    // Clear existing data
    tableBody.innerHTML = '';
    
    if (recentActivities.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="9" style="padding: 2rem; text-align: center; color: #bfdbfe;">
                    No assessment data available. Submit an assessment to see your data here.
                </td>
            </tr>
        `;
        return;
    }
    
    // Add each assessment to the table
    recentActivities.forEach((assessment, index) => {
        const row = document.createElement('tr');
        if (index === 0 && assessment.submittedAt === 'Just now') {
            row.style.background = 'rgba(59, 130, 246, 0.2)';
            row.style.border = '1px solid rgba(59, 130, 246, 0.5)';
        } else {
            row.style.borderBottom = '1px solid rgba(255, 255, 255, 0.1)';
        }
        
        const statusColor = assessment.status === 'approved' ? '#0d9488' : '#f59e0b';
        const riskColor = assessment.riskScore > 0.5 ? '#f59e0b' : '#0d9488';
        
        row.innerHTML = `
            <td style="padding: 1rem;">#${assessment.id}</td>
            <td style="padding: 1rem;">
                <span style="background: ${statusColor}; color: white; padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.8rem; text-transform: uppercase;">
                    ${assessment.status}
                </span>
            </td>
            <td style="padding: 1rem;">${assessment.age}</td>
            <td style="padding: 1rem;">$${assessment.income.toLocaleString()}</td>
            <td style="padding: 1rem;">${assessment.employment} years</td>
            <td style="padding: 1rem;">${assessment.debtRatio}%</td>
            <td style="padding: 1rem;">${assessment.creditHistory} years</td>
            <td style="padding: 1rem;">$${assessment.loanAmount.toLocaleString()}</td>
            <td style="padding: 1rem;">
                <span style="background: ${riskColor}; color: white; padding: 0.25rem 0.5rem; border-radius: 8px;">
                    ${assessment.riskScore.toFixed(2)}
                </span>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
    
    console.log('✅ Analytics table updated with', recentActivities.length, 'assessments');
}

// Function to show assessment saved notification
function showAssessmentSavedNotification(assessmentData, riskResult) {
    const notification = document.createElement('div');
    notification.className = 'assessment-saved-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-icon ${riskResult.isHighRisk ? 'rejected' : 'approved'}">
                <i class="fas fa-${riskResult.isHighRisk ? 'times-circle' : 'check-circle'}"></i>
            </div>
            <div class="notification-text">
                <h4>Assessment Saved!</h4>
                <p>Loan #${nextLoanId - 1} ${riskResult.isHighRisk ? 'Rejected' : 'Approved'} - $${assessmentData.loanAmount.toLocaleString()}</p>
                <small>View in Analytics Dashboard</small>
            </div>
            <button class="view-analytics-btn" onclick="switchSection('analytics'); this.parentElement.parentElement.remove();">
                View Analytics
            </button>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${riskResult.isHighRisk ? 
            'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)' : 
            'linear-gradient(135deg, #0d9488 0%, #0891b2 100%)'};
        color: white;
        padding: 1.5rem;
        border-radius: 16px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        animation: slideInRight 0.5s ease-out;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        min-width: 350px;
        max-width: 400px;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 8 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-out';
        setTimeout(() => notification.remove(), 500);
    }, 8000);
}

// Initialize activity display on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Initializing application');
    
    // Test Analytics section visibility
    const analyticsSection = document.getElementById('analyticsSection');
    const analyticsActivityList = document.getElementById('analyticsActivityList');
    
    console.log('Analytics section found:', !!analyticsSection);
    console.log('Analytics activity list found:', !!analyticsActivityList);
    
    // Add some sample data if no activities exist for testing
    if (recentActivities.length === 0) {
        console.log('No activities found, adding sample data');
        // Add sample activities for testing
        recentActivities = [
            {
                id: 1001,
                status: 'approved',
                time: '5 minutes ago',
                amount: 45000,
                details: { age: 35, income: 60000, dti: 28 }
            },
            {
                id: 1002,
                status: 'rejected',
                time: '10 minutes ago',
                amount: 120000,
                details: { age: 25, income: 35000, dti: 55 }
            },
            {
                id: 1003,
                status: 'approved',
                time: '15 minutes ago',
                amount: 75000,
                details: { age: 42, income: 75000, dti: 22 }
            },
            {
                id: 1004,
                status: 'rejected',
                time: '20 minutes ago',
                amount: 85000,
                details: { age: 28, income: 40000, dti: 48 }
            }
        ];
    }
    
    setTimeout(() => {
        console.log('Updating displays with', recentActivities.length, 'activities');
        updateActivityDisplay();
        updateAnalyticsActivityDisplay();
        updateActivityStats();
    }, 1000);
    
    // Add direct test for Analytics navigation
    setTimeout(() => {
        console.log('Testing Analytics section navigation');
        const analyticsNavLink = document.querySelector('.nav-link[onclick*="analytics"]');
        if (analyticsNavLink) {
            console.log('Analytics nav link found, adding test click handler');
            analyticsNavLink.addEventListener('click', (e) => {
                console.log('Analytics nav clicked - forcing section switch');
                e.preventDefault();
                e.stopPropagation();
                switchSection('analytics');
            });
        }
    }, 2000);
});

// 📊 ANALYTICS MODAL FUNCTIONS
function showAnalyticsModal() {
    console.log('📊 Opening Analytics Modal...');
    
    try {
        const modal = document.getElementById('analyticsModal');
        if (!modal) {
            console.error('❌ Analytics modal not found');
            alert('Analytics modal not found. Please refresh the page.');
            return;
        }
        
        // Update modal stats and table before showing
        updateModalStats();
        updateModalTable();
        
        // Show modal
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden'; // Prevent background scrolling
        
        console.log('✅ Analytics modal opened successfully');
    } catch (error) {
        console.error('❌ Error opening analytics modal:', error);
        alert('Error opening analytics modal: ' + error.message);
    }
}

function closeAnalyticsModal() {
    console.log('📊 Closing Analytics Modal...');
    
    const modal = document.getElementById('analyticsModal');
    if (!modal) {
        console.error('❌ Analytics modal not found');
        return;
    }
    
    // Hide modal
    modal.style.display = 'none';
    document.body.style.overflow = 'auto'; // Restore scrolling
    
    console.log('✅ Analytics modal closed');
}

function updateModalStats() {
    console.log('📊 Updating modal statistics...');
    
    const approvedCount = recentActivities.filter(a => a.status === 'approved').length;
    const rejectedCount = recentActivities.filter(a => a.status === 'rejected').length;
    const totalAssessments = recentActivities.length;
    
    // Calculate total loan amount correctly - use loanAmount or amount as fallback
    const totalLoanAmount = recentActivities.reduce((sum, a) => {
        const amount = a.loanAmount || a.amount || 0;
        return sum + amount;
    }, 0);
    
    // Update stat elements
    const totalApprovedEl = document.getElementById('totalApproved');
    const totalRejectedEl = document.getElementById('totalRejected');
    const totalAssessmentsEl = document.getElementById('totalAssessments');
    const totalLoanAmountEl = document.getElementById('totalLoanAmount');
    
    if (totalApprovedEl) totalApprovedEl.textContent = approvedCount;
    if (totalRejectedEl) totalRejectedEl.textContent = rejectedCount;
    if (totalAssessmentsEl) totalAssessmentsEl.textContent = totalAssessments;
    
    // Format total amount properly
    if (totalLoanAmountEl) {
        if (totalLoanAmount >= 1000000) {
            totalLoanAmountEl.textContent = `$${(totalLoanAmount / 1000000).toFixed(1)}M`;
        } else if (totalLoanAmount >= 1000) {
            totalLoanAmountEl.textContent = `$${(totalLoanAmount / 1000).toFixed(0)}K`;
        } else {
            totalLoanAmountEl.textContent = `$${totalLoanAmount.toLocaleString()}`;
        }
    }
    
    console.log('✅ Modal stats updated:', { 
        approvedCount, 
        rejectedCount, 
        totalAssessments, 
        totalLoanAmount: `$${totalLoanAmount.toLocaleString()}` 
    });
}

function updateModalTable() {
    console.log('📊 Updating modal table...');
    
    try {
        const tableBody = document.getElementById('analyticsTableBody');
        if (!tableBody) {
            console.error('❌ Analytics table body not found');
            return;
        }
        
        // Clear existing rows
        tableBody.innerHTML = '';
        
        if (recentActivities.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="10" style="text-align: center; padding: 2rem; color: #666;">
                        No assessment data available. Submit an assessment to see your data here.
                    </td>
                </tr>
            `;
            return;
        }
        
        // Add each assessment to the table
        recentActivities.forEach((assessment, index) => {
            try {
                const row = document.createElement('tr');
                
                // Highlight new assessments
                if (index === 0 && (assessment.time === 'Just now' || assessment.submittedAt === 'Just now')) {
                    row.style.background = 'rgba(59, 130, 246, 0.1)';
                    row.style.border = '1px solid rgba(59, 130, 246, 0.3)';
                }
                
                const statusClass = assessment.status === 'approved' ? 'approved' : 'rejected';
                const riskClass = (assessment.riskScore || 0) > 0.5 ? 'high' : 'low';
                
                // Safely get values with fallbacks
                const age = assessment.age || assessment.details?.age || 'N/A';
                const income = assessment.income || assessment.details?.income || 0;
                const employment = assessment.employment || assessment.details?.employment || 'N/A';
                const debtRatio = assessment.debtRatio || assessment.details?.dti || 'N/A';
                const creditHistory = assessment.creditHistory || assessment.details?.creditHistory || 'N/A';
                const loanAmount = assessment.loanAmount || assessment.amount || 0;
                const riskScore = assessment.riskScore || 0;
                const time = assessment.time || assessment.submittedAt || 'N/A';
                
                row.innerHTML = `
                    <td>#${assessment.id}</td>
                    <td><span class="status-badge-modal ${statusClass}">${assessment.status}</span></td>
                    <td>${age}</td>
                    <td>$${income.toLocaleString()}</td>
                    <td>${employment} years</td>
                    <td>${debtRatio}%</td>
                    <td>${creditHistory} years</td>
                    <td>$${loanAmount.toLocaleString()}</td>
                    <td><span class="risk-score-badge ${riskClass}">${riskScore.toFixed(2)}</span></td>
                    <td>${time}</td>
                `;
                
                tableBody.appendChild(row);
            } catch (rowError) {
                console.error('❌ Error creating table row:', rowError, assessment);
            }
        });
        
        console.log('✅ Modal table updated with', recentActivities.length, 'assessments');
    } catch (error) {
        console.error('❌ Error updating modal table:', error);
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('analyticsModal');
    const modalContent = document.querySelector('.modal-content');
    
    if (modal && modal.style.display === 'flex') {
        if (event.target === modal || !modalContent.contains(event.target)) {
            closeAnalyticsModal();
        }
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const modal = document.getElementById('analyticsModal');
        if (modal && modal.style.display === 'flex') {
            closeAnalyticsModal();
        }
    }
});

// Initialize activity display on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 DOM Content Loaded - Initializing CreditFlow application...');
    
    // Test Analytics section visibility
    const analyticsSection = document.getElementById('analyticsSection');
    const modal = document.getElementById('analyticsModal');
    
    console.log('📊 Analytics section found:', !!analyticsSection);
    console.log('📊 Analytics modal found:', !!modal);
    
    // Add some sample data if no activities exist for testing
    if (recentActivities.length === 0) {
        console.log('📝 No activities found, adding sample data for testing...');
        recentActivities = [
            {
                id: 1247,
                status: 'approved',
                time: '2 minutes ago',
                age: 35,
                income: 60000,
                employment: 5.5,
                debtRatio: 28,
                creditHistory: 8,
                loanAmount: 45000,
                riskScore: 0.35,
                details: { age: 35, income: 60000, dti: 28, employment: 5.5, creditHistory: 8 }
            },
            {
                id: 1246,
                status: 'rejected',
                time: '5 minutes ago',
                age: 25,
                income: 35000,
                employment: 1.2,
                debtRatio: 55,
                creditHistory: 2,
                loanAmount: 120000,
                riskScore: 0.75,
                details: { age: 25, income: 35000, dti: 55, employment: 1.2, creditHistory: 2 }
            },
            {
                id: 1245,
                status: 'approved',
                time: '8 minutes ago',
                age: 42,
                income: 75000,
                employment: 8.0,
                debtRatio: 22,
                creditHistory: 12,
                loanAmount: 75000,
                riskScore: 0.25,
                details: { age: 42, income: 75000, dti: 22, employment: 8.0, creditHistory: 12 }
            },
            {
                id: 1244,
                status: 'rejected',
                time: '12 minutes ago',
                age: 28,
                income: 40000,
                employment: 2.5,
                debtRatio: 48,
                creditHistory: 3,
                loanAmount: 85000,
                riskScore: 0.68,
                details: { age: 28, income: 40000, dti: 48, employment: 2.5, creditHistory: 3 }
            }
        ];
        nextLoanId = 1248;
    }
    
    // Initialize displays
    setTimeout(() => {
        console.log('🔄 Updating displays with', recentActivities.length, 'activities...');
        updateActivityDisplay();
        updateAnalyticsTable();
        updateActivityStats();
        
        // Test modal functionality
        const viewAllBtn = document.querySelector('.view-all-btn');
        if (viewAllBtn) {
            console.log('✅ View All Analytics button found');
            // Ensure the button has the correct onclick handler
            viewAllBtn.onclick = showAnalyticsModal;
        } else {
            console.error('❌ View All Analytics button not found');
        }
        
        console.log('✅ Application initialized successfully');
    }, 500);
});

// Function to show assessment registered notification
function showAssessmentRegisteredNotification(assessment) {
    const notification = document.createElement('div');
    notification.className = 'assessment-registered-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <div class="notification-icon ${assessment.status}">
                <i class="fas fa-${assessment.status === 'approved' ? 'check-circle' : 'times-circle'}"></i>
            </div>
            <div class="notification-text">
                <h4>Assessment Registered!</h4>
                <p>Loan #${assessment.id} ${assessment.status === 'approved' ? 'Approved' : 'Rejected'} - $${assessment.loanAmount.toLocaleString()}</p>
                <small>Age: ${assessment.age}, Income: $${assessment.income.toLocaleString()}, DTI: ${assessment.debtRatio}%</small>
            </div>
            <button class="view-analytics-btn" onclick="showAnalyticsModal(); this.parentElement.parentElement.remove();">
                View Analytics
            </button>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${assessment.status === 'approved' ? 
            'linear-gradient(135deg, #0d9488 0%, #0891b2 100%)' : 
            'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)'};
        color: white;
        padding: 1.5rem;
        border-radius: 16px;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        animation: slideInRight 0.5s ease-out;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        min-width: 350px;
        max-width: 400px;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 8 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-out';
        setTimeout(() => notification.remove(), 500);
    }, 8000);
}