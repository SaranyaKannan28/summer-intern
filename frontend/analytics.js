// Load analytics
const loadAnalytics = async () => {
    const startDate = document.getElementById('analyticsStartDate').value;
    const endDate = document.getElementById('analyticsEndDate').value;

    if (!startDate || !endDate) {
        showAlert('error', 'Please select both start and end dates');
        return;
    }

    try {
        const salaries = await fetchSalaries(startDate, endDate);

        if (!salaries || salaries.length === 0) {
            showAlert('error', 'No data found for the selected period');
            return;
        }

        updateMetrics(salaries);
        updateCharts(salaries);
        updateTopEmployees(salaries);
        updateMonthlyTrend(salaries);

        showAlert('success', 'Analytics loaded successfully!');
    } catch (error) {
        showAlert('error', 'Failed to load analytics: ' + error.message);
    }
};

// Update key metrics
const updateMetrics = (salaries) => {
    const stats = calculateStats(salaries);

    document.getElementById('analyticsTotalAmount').textContent = formatCurrency(stats.total);
    document.getElementById('analyticsHighest').textContent = formatCurrency(stats.highest);
    document.getElementById('analyticsLowest').textContent = formatCurrency(stats.lowest);
    document.getElementById('analyticsAverage').textContent = formatCurrency(stats.average);
};

// Update charts
const updateCharts = (salaries) => {
    updateTypeChart(salaries);
    updateMethodChart(salaries);
};

// Update salary type chart
const updateTypeChart = (salaries) => {
    const typeData = groupByType(salaries);
    const total = salaries.length;

    Object.keys(typeData).forEach(type => {
        const percentage = (typeData[type].count / total) * 100;
        const bar = document.querySelector(`[data-type="${type}"]`);
        const value = document.querySelector(`[data-value="${type}"]`);

        if (bar && value) {
            setTimeout(() => {
                bar.style.width = percentage + '%';
            }, 100);
            value.textContent = typeData[type].count;
        }
    });
};

// Update payment method chart
const updateMethodChart = (salaries) => {
    const methodData = groupByMethod(salaries);
    const total = salaries.length;

    Object.keys(methodData).forEach(method => {
        const percentage = (methodData[method].count / total) * 100;
        const bar = document.querySelector(`[data-method="${method}"]`);
        const value = document.querySelector(`[data-value="${method}"]`);

        if (bar && value) {
            setTimeout(() => {
                bar.style.width = percentage + '%';
            }, 100);
            value.textContent = methodData[method].count;
        }
    });
};

// Update top employees table
const updateTopEmployees = (salaries) => {
    const employeeData = groupByEmployee(salaries);
    const top10 = employeeData.slice(0, 10);
    const tbody = document.getElementById('topEmployeesBody');

    tbody.innerHTML = top10.map((emp, index) => `
        <tr>
            <td><strong>#${index + 1}</strong></td>
            <td>${emp.name}</td>
            <td><strong>${formatCurrency(emp.totalAmount)}</strong></td>
            <td>${emp.count}</td>
            <td>${formatCurrency(emp.totalAmount / emp.count)}</td>
        </tr>
    `).join('');
};

// Update monthly trend
const updateMonthlyTrend = (salaries) => {
    const monthlyData = getMonthlyData(salaries);
    const container = document.getElementById('monthlyTrend');

    if (monthlyData.length === 0) {
        container.innerHTML = '<p style="text-align: center; padding: 40px; color: #999;">No monthly data available</p>';
        return;
    }

    // Find max value for scaling
    const maxAmount = Math.max(...monthlyData.map(m => m.totalAmount));

    container.innerHTML = `
        <div style="display: flex; align-items: flex-end; justify-content: space-around; height: 300px; padding: 20px; gap: 10px;">
            ${monthlyData.map(m => {
                const height = (m.totalAmount / maxAmount) * 100;
                return `
                    <div style="display: flex; flex-direction: column; align-items: center; flex: 1; min-width: 60px;">
                        <div style="font-size: 12px; font-weight: 600; color: #667eea; margin-bottom: 5px;">
                            ${formatCurrency(m.totalAmount)}
                        </div>
                        <div style="
                            width: 100%;
                            height: ${height}%;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            border-radius: 8px 8px 0 0;
                            transition: height 1s ease;
                            min-height: 20px;
                        "></div>
                        <div style="font-size: 11px; color: #666; margin-top: 8px; transform: rotate(-45deg); white-space: nowrap;">
                            ${m.month}
                        </div>
                        <div style="font-size: 10px; color: #999; margin-top: 4px;">
                            ${m.count} payments
                        </div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
};

// Set default dates (last 6 months)
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(today.getMonth() - 6);

    document.getElementById('analyticsStartDate').valueAsDate = sixMonthsAgo;
    document.getElementById('analyticsEndDate').valueAsDate = today;
});