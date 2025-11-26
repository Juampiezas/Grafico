 
        // ==================== DATA ====================
        let salesData = [
            { month: 'Enero', amount: 12500 },
            { month: 'Febrero', amount: 18200 },
            { month: 'Marzo', amount: 15800 },
            { month: 'Abril', amount: 22400 },
            { month: 'Mayo', amount: 19600 },
        ];

        let currentChartType = 'bar';
        let chart = null;

        // ==================== CHART COLORS ====================
        const COLORS = [
            'rgba(20, 184, 166, 0.8)',
            'rgba(6, 182, 212, 0.8)',
            'rgba(147, 51, 234, 0.8)',
            'rgba(236, 72, 153, 0.8)',
            'rgba(234, 179, 8, 0.8)',
        ];

        // ==================== TOAST ====================
        function showToast(message, type = 'success') {
            const toast = document.getElementById('toast');
            toast.textContent = message;
            toast.className = `toast ${type} show`;
            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }

        // ==================== CHART ====================
        function createChart() {
            const ctx = document.getElementById('salesChart').getContext('2d');
            
            if (chart) {
                chart.destroy();
            }

            const labels = salesData.map(d => d.month);
            const values = salesData.map(d => d.amount);

            if (salesData.length === 0) {
                document.getElementById('chartContainer').innerHTML = `
                    <div class="empty-state">
                        <div class="icon">📊</div>
                        <p style="font-size: 1.125rem; font-weight: 500;">Sin datos para mostrar</p>
                        <p>Agrega datos de ventas para ver el gráfico</p>
                    </div>
                `;
                return;
            }

            // Ensure canvas exists
            if (!document.getElementById('salesChart')) {
                document.getElementById('chartContainer').innerHTML = '<canvas id="salesChart"></canvas>';
            }

            const config = {
                type: currentChartType,
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Ventas',
                        data: values,
                        backgroundColor: currentChartType === 'line' 
                            ? 'rgba(20, 184, 166, 0.1)' 
                            : COLORS.slice(0, salesData.length),
                        borderColor: currentChartType === 'line' 
                            ? 'rgb(20, 184, 166)' 
                            : COLORS.map(c => c.replace('0.8', '1')),
                        borderWidth: currentChartType === 'line' ? 3 : 0,
                        borderRadius: currentChartType === 'bar' ? 8 : 0,
                        fill: currentChartType === 'line',
                        tension: 0.4,
                        pointBackgroundColor: 'rgb(20, 184, 166)',
                        pointRadius: 6,
                        pointHoverRadius: 8,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: currentChartType === 'doughnut',
                            position: 'bottom',
                            labels: {
                                color: '#f1f5f9',
                                padding: 20,
                            }
                        },
                        tooltip: {
                            backgroundColor: '#0f1629',
                            titleColor: '#f1f5f9',
                            bodyColor: '#64748b',
                            borderColor: '#1e293b',
                            borderWidth: 1,
                            padding: 12,
                            cornerRadius: 8,
                            callbacks: {
                                label: function(context) {
                                    return 'Ventas: $' + context.raw.toLocaleString();
                                }
                            }
                        }
                    },
                    scales: currentChartType !== 'doughnut' ? {
                        x: {
                            grid: { color: 'rgba(30, 41, 59, 0.5)' },
                            ticks: { color: '#64748b' }
                        },
                        y: {
                            grid: { color: 'rgba(30, 41, 59, 0.5)' },
                            ticks: { 
                                color: '#64748b',
                                callback: function(value) {
                                    return '$' + value.toLocaleString();
                                }
                            }
                        }
                    } : {}
                }
            };

            const canvasCtx = document.getElementById('salesChart');
            if (canvasCtx) {
                chart = new Chart(canvasCtx.getContext('2d'), config);
            }
        }

        // ==================== TABLE ====================
        function updateTable() {
            const tableCard = document.getElementById('tableCard');
            const tableBody = document.getElementById('tableBody');
            const tableFoot = document.getElementById('tableFoot');

            if (salesData.length === 0) {
                tableCard.style.display = 'none';
                return;
            }

            tableCard.style.display = 'block';

            // Body
            tableBody.innerHTML = salesData.map((item, index) => `
                <tr>
                    <td>${item.month}</td>
                    <td>$${item.amount.toLocaleString()}</td>
                    <td>
                        <button class="btn-delete" onclick="removeSale(${index})" title="Eliminar">✕</button>
                    </td>
                </tr>
            `).join('');

            // Footer
            const total = salesData.reduce((sum, item) => sum + item.amount, 0);
            tableFoot.innerHTML = `
                <tr>
                    <td>Total</td>
                    <td style="text-align: right; font-family: monospace;">$${total.toLocaleString()}</td>
                    <td></td>
                </tr>
            `;
        }

        // ==================== STATS ====================
        function updateStats() {
            const statsContainer = document.getElementById('statsContainer');
            
            if (salesData.length === 0) {
                statsContainer.style.display = 'none';
                return;
            }

            statsContainer.style.display = 'grid';

            const total = salesData.reduce((sum, item) => sum + item.amount, 0);
            const average = Math.round(total / salesData.length);

            document.getElementById('totalStat').textContent = '$' + total.toLocaleString();
            document.getElementById('countStat').textContent = salesData.length;
            document.getElementById('avgStat').textContent = '$' + average.toLocaleString();
        }

        // ==================== ACTIONS ====================
        function addSale(month, amount) {
            const existingIndex = salesData.findIndex(s => s.month === month);
            
            if (existingIndex !== -1) {
                salesData[existingIndex].amount = amount;
                showToast(`Datos de ${month} actualizados`);
            } else {
                salesData.push({ month, amount });
                showToast(`Venta de ${month} agregada`);
            }

            updateAll();
        }

        function removeSale(index) {
            salesData.splice(index, 1);
            showToast('Registro eliminado');
            updateAll();
        }

        function clearData() {
            salesData = [];
            showToast('Todos los datos eliminados');
            updateAll();
        }

        function updateAll() {
            // Recreate canvas if needed
            const container = document.getElementById('chartContainer');
            if (!document.getElementById('salesChart')) {
                container.innerHTML = '<canvas id="salesChart"></canvas>';
            }
            
            createChart();
            updateTable();
            updateStats();
        }

        // ==================== EVENT LISTENERS ====================
        document.getElementById('salesForm').addEventListener('submit', function(e) {
            e.preventDefault();
            const month = document.getElementById('month').value;
            const amount = parseFloat(document.getElementById('amount').value);

            if (!month || isNaN(amount) || amount < 0) {
                showToast('Por favor completa todos los campos', 'error');
                return;
            }

            addSale(month, amount);
            this.reset();
        });

        document.getElementById('clearBtn').addEventListener('click', clearData);

        document.querySelectorAll('.chart-type-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                document.querySelectorAll('.chart-type-btn').forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentChartType = this.dataset.type;
                createChart();
            });
        });

        // ==================== INIT ====================
        updateAll();
  