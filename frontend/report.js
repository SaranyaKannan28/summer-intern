// Global variable to store report data
let reportData = [];

// Generate report
const generateReport = async () => {
    const startDate = document.getElementById('reportStartDate').value;
    const endDate = document.getElementById('reportEndDate').value;
    const reportType = document.getElementById('reportType').value;

    if (!startDate || !endDate) {
        showAlert('error', 'Please select both start and end dates');
        return;
    }

    try {
        reportData = await fetchSalaries(startDate, endDate);

        if (!reportData || reportData.length === 0) {
            showAlert('error', 'No data found for the selected period');
            return;
        }

        // Show summary and tables
        document.getElementById('emptyState').style.display = 'none';
        document.getElementById('reportSummary').style.display = 'grid';
        document.getElementById('reportTables').style.display = 'block';

        // Update summary cards
        updateReportSummary(reportData);

        // Display appropriate table based on report type
        displayReportTables(reportType, reportData);

    } catch (error) {
        showAlert('error', 'Failed to generate report: ' + error.message);
    }
};

// Update report summary cards
const updateReportSummary = (salaries) => {
    const stats = calculateStats(salaries);

    document.getElementById('reportTotalAmount').textContent = formatCurrency(stats.total);
    document.getElementById('reportTotalRecords').textContent = stats.count;
    document.getElementById('reportTotalEmployees').textContent = stats.uniqueEmployees;
    document.getElementById('reportAverage').textContent = formatCurrency(stats.average);
};

// Display report tables based on type
const displayReportTables = (type, salaries) => {
    // Hide all tables first
    document.getElementById('allPaymentsTable').style.display = 'none';
    document.getElementById('employeeSummaryTable').style.display = 'none';
    document.getElementById('methodSummaryTable').style.display = 'none';

    switch (type) {
        case 'all':
            displayAllPayments(salaries);
            break;
        case 'monthly':
            displayMonthlyReport(salaries);
            break;
        case 'employee':
            displayEmployeeReport(salaries);
            break;
        case 'method':
            displayMethodReport(salaries);
            break;
    }
};

// Display all payments
const displayAllPayments = (salaries) => {
    const tbody = document.getElementById('allPaymentsBody');
    document.getElementById('allPaymentsTable').style.display = 'block';

    tbody.innerHTML = salaries.map(s => `
        <tr>
            <td>${formatDate(s.paidOn)}</td>
            <td>${s.paidTo}</td>
            <td>${s.type}</td>
            <td>${formatCurrency(s.amount)}</td>
            <td>${s.paidThrough}</td>
            <td>${formatDate(s.startDate)} - ${formatDate(s.endDate)}</td>
        </tr>
    `).join('');
};

// Display monthly report
const displayMonthlyReport = (salaries) => {
    const monthly = getMonthlyData(salaries);
    const tbody = document.getElementById('allPaymentsBody');
    document.getElementById('allPaymentsTable').style.display = 'block';

    // Change table headers for monthly view
    const table = document.querySelector('#allPaymentsTable table');
    table.querySelector('thead tr').innerHTML = `
        <th>Month</th>
        <th>Number of Payments</th>
        <th>Total Amount</th>
        <th>Average Amount</th>
    `;

    tbody.innerHTML = monthly.map(m => `
        <tr>
            <td>${m.month}</td>
            <td>${m.count}</td>
            <td>${formatCurrency(m.totalAmount)}</td>
            <td>${formatCurrency(m.totalAmount / m.count)}</td>
        </tr>
    `).join('');
};

// Display employee report
const displayEmployeeReport = (salaries) => {
    const employeeData = groupByEmployee(salaries);
    const tbody = document.getElementById('employeeSummaryBody');
    document.getElementById('employeeSummaryTable').style.display = 'block';

    tbody.innerHTML = employeeData.map(emp => `
        <tr>
            <td>${emp.name}</td>
            <td>${emp.count}</td>
            <td>${formatCurrency(emp.totalAmount)}</td>
            <td>${formatCurrency(emp.totalAmount / emp.count)}</td>
        </tr>
    `).join('');
};

// Display payment method report
const displayMethodReport = (salaries) => {
    const methodData = groupByMethod(salaries);
    const total = salaries.reduce((sum, s) => sum + parseFloat(s.amount), 0);
    const tbody = document.getElementById('methodSummaryBody');
    document.getElementById('methodSummaryTable').style.display = 'block';

    tbody.innerHTML = Object.values(methodData).map(method => `
        <tr>
            <td>${method.method}</td>
            <td>${method.count}</td>
            <td>${formatCurrency(method.totalAmount)}</td>
            <td>${((method.totalAmount / total) * 100).toFixed(2)}%</td>
        </tr>
    `).join('');
};

// Export report as PDF (simplified version - prints the page)
const exportReport = () => {
    if (!reportData || reportData.length === 0) {
        showAlert('error', 'Please generate a report first');
        return;
    }

    window.print();
};

// Set default dates (current month)
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    document.getElementById('reportStartDate').valueAsDate = firstDay;
    document.getElementById('reportEndDate').valueAsDate = lastDay;
});