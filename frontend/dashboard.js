document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
});

// Load dashboard data
const loadDashboardData = async () => {
    try {
        const salaries = await fetchSalaries();
        updateStatistics(salaries);
        loadRecentSalaries(salaries);
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showAlert('error', 'Failed to load dashboard data');
    }
};

// Update statistics cards
const updateStatistics = (salaries) => {
    const stats = calculateStats(salaries);
    
    // Total salaries paid
    const totalSalariesEl = document.getElementById('totalSalaries');
    if (totalSalariesEl) {
        totalSalariesEl.textContent = formatCurrency(stats.total);
    }

    // Total employees
    const totalEmployeesEl = document.getElementById('totalEmployees');
    if (totalEmployeesEl) {
        totalEmployeesEl.textContent = stats.uniqueEmployees;
    }

    // Total records
    const totalRecordsEl = document.getElementById('totalRecords');
    if (totalRecordsEl) {
        totalRecordsEl.textContent = stats.count;
    }

    // This month's payments
    const thisMonthEl = document.getElementById('thisMonth');
    if (thisMonthEl) {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        
        const thisMonthPayments = salaries.filter(s => {
            const date = new Date(s.paidOn);
            return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        });

        const thisMonthTotal = thisMonthPayments.reduce((sum, s) => sum + parseFloat(s.amount), 0);
        thisMonthEl.textContent = formatCurrency(thisMonthTotal);
    }
};

// Load recent salaries (last 5)
const loadRecentSalaries = (salaries) => {
    const tbody = document.getElementById('recentTableBody');
    if (!tbody) return;

    if (!salaries || salaries.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 40px; color: #999;">
                    No salary records found
                </td>
            </tr>
        `;
        return;
    }

    // Sort by date (newest first) and take first 5
    const recentSalaries = salaries
        .sort((a, b) => new Date(b.paidOn) - new Date(a.paidOn))
        .slice(0, 5);

    tbody.innerHTML = recentSalaries.map(salary => `
        <tr>
            <td>${formatDate(salary.paidOn)}</td>
            <td>${salary.paidTo}</td>
            <td><span style="background: #667eea; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px;">${salary.type}</span></td>
            <td><strong>${formatCurrency(salary.amount)}</strong></td>
            <td>${salary.paidThrough}</td>
        </tr>
    `).join('');
};