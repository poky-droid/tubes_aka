// ============= Tab Switching =============
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabName = btn.dataset.tab;
        
        // Update buttons
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabName).classList.add('active');
    });
});

// ============= Period Warning =============
document.getElementById('period').addEventListener('input', (e) => {
    const warning = document.getElementById('periodsWarning');
    if (parseInt(e.target.value) > 100) {
        warning.style.display = 'block';
    } else {
        warning.style.display = 'none';
    }
});

// ============= Benchmark =============
document.getElementById('runBenchmarkBtn').addEventListener('click', runBenchmark);

async function runBenchmark() {
    const capital = parseFloat(document.getElementById('benchCapital').value);
    const baseRate = parseFloat(document.getElementById('benchRate').value);
    const testSizes = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 4000 , 8000, 16000];
    
    document.getElementById('runBenchmarkBtn').disabled = true;
    document.getElementById('benchmarkProgress').style.display = 'block';
    document.getElementById('benchmarkResults').style.display = 'none';
    
    const results = [];
    
    for (let i = 0; i < testSizes.length; i++) {
        const periods = testSizes[i];
        const progress = ((i + 1) / testSizes.length) * 100;
        
        document.getElementById('progressBar').style.width = progress + '%';
        document.getElementById('progressPercent').textContent = progress.toFixed(0);
        
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Create rates array
        let rates = [];
        for (let j = 0; j < periods; j++) {
            rates.push((baseRate + (0.5 * j)) / 100);
        }
        
        try {
            // Iterative
            const iterStart = performance.now();
            const iterValue = investmentIterative(capital, rates);
            const iterEnd = performance.now();
            const iterTime = (iterEnd - iterStart) * 1000000; // Konversi ke nanosecond
            
            // Recursive
            const recStart = performance.now();
            const recValue = investmentRecursive(capital, rates);
            const recEnd = performance.now();
            const recTime = (recEnd - recStart) * 1000000; // Konversi ke nanosecond
            
            results.push({
                periods,
                iterativeTime: iterTime,
                recursiveTime: recTime,
                iterativeValue: iterValue,
                recursiveValue: recValue
            });
        } catch (error) {
            console.error('Error at period ' + periods, error);
            results.push({
                periods,
                iterativeTime: 0,
                recursiveTime: 0,
                iterativeValue: 0,
                recursiveValue: 0
            });
        }
    }
    
    displayBenchmarkResults(results);
    
    document.getElementById('runBenchmarkBtn').disabled = false;
    document.getElementById('benchmarkProgress').style.display = 'none';
}

function displayBenchmarkResults(results) {
    document.getElementById('benchmarkResults').style.display = 'block';
    
    // Calculate averages
    const avgIter = results.reduce((sum, r) => sum + r.iterativeTime, 0) / results.length;
    const avgRec = results.reduce((sum, r) => sum + r.recursiveTime, 0) / results.length;
    
    document.getElementById('avgIterativeTime').textContent = avgIter.toFixed(2) + ' ns';
    document.getElementById('avgRecursiveTime').textContent = avgRec.toFixed(2) + ' ns';
    
    const ratio = (avgRec / avgIter).toFixed(2);
    document.getElementById('performanceRatio').textContent = ratio + 'x';
    document.getElementById('ratioDescription').textContent = avgRec > avgIter ? 'Iterative faster' : 'Recursive faster';
    
    // Draw benchmark chart
    drawBenchmarkChart(results);
    
    // Fill table
    const tbody = document.getElementById('resultsTableBody');
    tbody.innerHTML = '';
    
    results.forEach(result => {
        const row = tbody.insertRow();
        const faster = result.iterativeTime < result.recursiveTime ? 'Iterative' : 'Recursive';
        
        row.innerHTML = ` 
            <td>${result.periods}</td>
            <td>${result.iterativeTime.toFixed(2)}</td>
            <td>${result.recursiveTime.toFixed(2)}</td>
            <td>${Math.abs(result.recursiveTime - result.iterativeTime).toFixed(2)}</td>
            <td><span class="badge ${faster === 'Iterative' ? 'badge-success' : ''}">${faster}</span></td>
        `;
    });
}

function drawBenchmarkChart(results) {
    const chartElement = document.getElementById('benchmarkChart');
    if (!chartElement) return; // Jika elemen tidak ada, keluar
    
    const ctx = chartElement.getContext('2d');
    
    if (window.benchmarkChart && typeof window.benchmarkChart.destroy === 'function') {
        window.benchmarkChart.destroy();
    }
    
    window.benchmarkChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: results.map(r => r.periods),
            datasets: [{
                label: 'Iterative',
                data: results.map(r => parseFloat(r.iterativeTime.toFixed(2))),
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                tension: 0.4
            }, {
                label: 'Recursive',
                data: results.map(r => parseFloat(r.recursiveTime.toFixed(2))),
                borderColor: '#8B5CF6',
                backgroundColor: 'rgba(139, 92, 246, 0.1)',
                borderWidth: 2,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Number of Periods'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Execution Time (ns)'
                    }
                }
            }
        }
    });
}

// ============= Chart Functions =============
function drawExecutionTimeChart(iterTime, recTime) {
    const chartElement = document.getElementById('executionTimeChart');
    if (!chartElement) return; // Jika elemen tidak ada, keluar
    
    const ctx = chartElement.getContext('2d');
    
    // Destroy chart yang lama jika ada
    if (window.executionChart && typeof window.executionChart.destroy === 'function') {
        window.executionChart.destroy();
    }
    
    window.executionChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Iterative', 'Recursive'],
            datasets: [{
                label: 'Execution Time (ms)',
                data: [iterTime, recTime],
                backgroundColor: ['#3B82F6', '#8B5CF6']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function drawGrowthChart(initial, periods, rates) {
    const chartElement = document.getElementById('growthChart');
    if (!chartElement) return; // Jika elemen tidak ada, keluar
    
    const ctx = chartElement.getContext('2d');
    
    // Destroy chart yang lama jika ada
    if (window.growthChart && typeof window.growthChart.destroy === 'function') {
        window.growthChart.destroy();
    }
    
    // Calculate growth over periods
    let values = [initial];
    let amount = initial;
    const maxDisplay = Math.min(periods, 20);
    
    for (let i = 0; i < maxDisplay; i++) {
        amount += amount * rates[i];
        values.push(amount);
    }
    
    const labels = [];
    for (let i = 0; i <= maxDisplay; i++) {
        labels.push('Tahun ' + i);
    }
    
    window.growthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Investment Value (Rp)',
                data: values,
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function drawComparisonBarChart(iterTime, recTime) {
    const chartElement = document.getElementById('comparisonBarChart');
    if (!chartElement) return; // Jika elemen tidak ada, keluar
    
    const ctx = chartElement.getContext('2d');
    
    if (window.comparisonBarChart && typeof window.comparisonBarChart.destroy === 'function') {
        window.comparisonBarChart.destroy();
    }
    
    window.comparisonBarChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Iterative', 'Recursive'],
            datasets: [{
                label: 'Execution Time (ms)',
                data: [iterTime, recTime],
                backgroundColor: ['#3B82F6', '#8B5CF6']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

function drawEfficiencyChart(iterTime, recTime) {
    const chartElement = document.getElementById('efficiencyChart');
    if (!chartElement) return; // Jika elemen tidak ada, keluar
    
    const ctx = chartElement.getContext('2d');
    
    if (window.efficiencyChart && typeof window.efficiencyChart.destroy === 'function') {
        window.efficiencyChart.destroy();
    }
    
    const maxTime = Math.max(iterTime, recTime);
    const iterEfficiency = (100 - (iterTime / maxTime * 100));
    const recEfficiency = (100 - (recTime / maxTime * 100));
    
    window.efficiencyChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Iterative', 'Recursive'],
            datasets: [{
                data: [iterEfficiency, recEfficiency],
                backgroundColor: ['#3B82F6', '#8B5CF6']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true
                }
            }
        }
    });
}

// ============= Comparison Display Function =============
function displayComparison(iterativeTime, recursiveTime, period) {
    // Tampilkan perbandingan placeholder dan content
    document.getElementById('comparisonPlaceholder').style.display = 'none';
    document.getElementById('comparisonContent').style.display = 'block';
    
    // Set periode
    document.getElementById('compPeriods').textContent = period;
    
    // Tentukan metode yang lebih cepat
    const fasterMethod = parseFloat(iterativeTime) < parseFloat(recursiveTime) ? 'Iteratif' : 'Rekursif';
    const maxTime = Math.max(parseFloat(iterativeTime), parseFloat(recursiveTime));
    const minTime = Math.min(parseFloat(iterativeTime), parseFloat(recursiveTime));
    const percentDiff = ((maxTime - minTime) / maxTime * 100).toFixed(2);
    const timeDiff = (maxTime - minTime).toFixed(2);
    
    // Set metrik utama
    document.getElementById('compFasterMethod').textContent = fasterMethod;
    document.getElementById('compFasterPercent').textContent = percentDiff + '% lebih cepat';
    document.getElementById('compTimeDiff').textContent = timeDiff + ' ns';
    
    // Set winner info
    document.getElementById('winnerTitle').textContent = 'Pemenang: ' + fasterMethod;
    document.getElementById('winnerDescription').textContent = 
        `Metode ${fasterMethod.toLowerCase()} menjalankan perhitungan ${percentDiff}% lebih cepat (${timeDiff} ns) untuk ${period} periode.`;
    
    const badges = fasterMethod === 'Iteratif' 
        ? ['O(1) Space', 'Tidak Ada Stack Overflow', 'Lebih Scalable']
        : ['Kode Lebih Elegan', 'Lebih Ringkas'];
    
    document.getElementById('winnerBadges').innerHTML = badges.map(b => 
        `<span class="winner-badge" style="display:inline-block;margin:5px;padding:8px 12px;background:#E0E7FF;border-radius:6px;font-size:12px;">${b}</span>`
    ).join('');
    
    // Draw comparison charts
    drawComparisonBarChart(parseFloat(iterativeTime), parseFloat(recursiveTime));
    drawEfficiencyChart(parseFloat(iterativeTime), parseFloat(recursiveTime));
}
