// Tab switching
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
        
        // If switching to comparison tab and we have data, show it
        if (tabName === 'comparison' && lastCalculationData) {
            showComparisonGraphs(lastCalculationData);
        }
    });
});

// Check periods warning
document.getElementById('periods').addEventListener('input', (e) => {
    const warning = document.getElementById('periodsWarning');
    if (parseInt(e.target.value) > 100) {
        warning.style.display = 'block';
    } else {
        warning.style.display = 'none';
    }
});

// Main calculation handler
document.getElementById('calculateBtn').addEventListener('click', () => {
    const initialCapital = parseFloat(document.getElementById('initialCapital').value);
    const periods = parseInt(document.getElementById('periods').value);
    const baseRate = parseFloat(document.getElementById('baseRate').value);
    const rateIncrement = parseFloat(document.getElementById('rateIncrement').value);
    
    const rates = generateTieredRates(baseRate, periods, rateIncrement);
    
    const iterativeResult = calculateIterative(initialCapital, periods, rates);
    const recursiveResult = calculateRecursive(initialCapital, periods, rates);
    
    // Store for comparison tab
    lastCalculationData = {
        iterativeResult,
        recursiveResult,
        initialCapital,
        periods,
        rates
    };
    
    displayResults(iterativeResult, recursiveResult, initialCapital, periods, rates);
});

function displayResults(iterativeResult, recursiveResult, initialCapital, periods, rates) {
    // Hide placeholder, show results
    document.getElementById('resultsContainer').style.display = 'none';
    document.getElementById('detailedResults').style.display = 'block';
    
    // Summary stats
    document.getElementById('resultPeriods').textContent = periods;
    document.getElementById('displayInitialCapital').textContent = 'Rp' + initialCapital.toLocaleString();
    document.getElementById('displayFinalValue').textContent = 'Rp' + iterativeResult.finalValue.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
    
    const totalReturn = ((iterativeResult.finalValue - initialCapital) / initialCapital * 100).toFixed(2);
    document.getElementById('displayReturn').textContent = totalReturn + '%';
    
    // Performance comparison
    document.getElementById('iterativeTime').textContent = 'Time: ' + iterativeResult.executionTime.toFixed(4) + ' ms';
    document.getElementById('recursiveTime').textContent = 'Time: ' + recursiveResult.executionTime.toFixed(4) + ' ms';
    
    const fasterMethod = iterativeResult.executionTime < recursiveResult.executionTime ? 'Iterative' : 'Recursive';
    const slowerTime = Math.max(iterativeResult.executionTime, recursiveResult.executionTime);
    const fasterTime = Math.min(iterativeResult.executionTime, recursiveResult.executionTime);
    const percentageDiff = ((slowerTime - fasterTime) / slowerTime * 100).toFixed(2);
    const timeDiff = (slowerTime - fasterTime).toFixed(4);
    
    document.getElementById('iterativeBadge').style.display = fasterMethod === 'Iterative' ? 'inline' : 'none';
    document.getElementById('recursiveBadge').style.display = fasterMethod === 'Recursive' ? 'inline' : 'none';
    
    document.getElementById('performanceDifference').textContent = fasterMethod + ' is ' + percentageDiff + '% faster';
    document.getElementById('performanceDetail').textContent = '(' + timeDiff + ' ms difference)';
    
    // Growth chart description
    const growthDesc = periods > 20 ? '(first 20 periods)' : 'over ' + periods + ' periods';
    document.getElementById('growthDescription').textContent = 'Value progression ' + growthDesc;
    
    // Draw charts
    drawExecutionTimeChart(iterativeResult, recursiveResult);
    drawGrowthChart(initialCapital, periods, rates);
}

// Benchmark functionality
document.getElementById('runBenchmarkBtn').addEventListener('click', runBenchmark);

async function runBenchmark() {
    const capital = parseFloat(document.getElementById('benchCapital').value);
    const baseRate = parseFloat(document.getElementById('benchRate').value);
    const testSizes = [5, 10, 20, 50, 100, 200, 500, 1000];
    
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
        
        const rates = generateTieredRates(baseRate, periods, 0.5);
        
        try {
            const iterResult = calculateIterative(capital, periods, rates);
            const recResult = calculateRecursive(capital, periods, rates);
            
            results.push({
                periods,
                iterativeTime: iterResult.executionTime,
                recursiveTime: recResult.executionTime,
                iterativeValue: iterResult.finalValue,
                recursiveValue: recResult.finalValue
            });
        } catch (error) {
            console.error('Error at period ' + periods, error);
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
    
    document.getElementById('avgIterativeTime').textContent = avgIter.toFixed(4) + ' ms';
    document.getElementById('avgRecursiveTime').textContent = avgRec.toFixed(4) + ' ms';
    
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
            <td>${result.iterativeTime.toFixed(4)}</td>
            <td>${result.recursiveTime.toFixed(4)}</td>
            <td>${Math.abs(result.recursiveTime - result.iterativeTime).toFixed(4)}</td>
            <td><span class="badge ${faster === 'Iterative' ? 'badge-success' : ''}">${faster}</span></td>
        `;
    });
}

function drawBenchmarkChart(results) {
    const ctx = document.getElementById('benchmarkChart').getContext('2d');
    
    if (benchmarkChart) {
        benchmarkChart.destroy();
    }
    
    benchmarkChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: results.map(r => r.periods),
            datasets: [{
                label: 'Iterative',
                data: results.map(r => parseFloat(r.iterativeTime.toFixed(4))),
                borderColor: '#3B82F6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                borderWidth: 2,
                tension: 0.4
            }, {
                label: 'Recursive',
                data: results.map(r => parseFloat(r.recursiveTime.toFixed(4))),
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
                        text: 'Execution Time (ms)'
                    }
                }
            }
        }
    });
}

// Comparison graphs
function showComparisonGraphs(data) {
    const { iterativeResult, recursiveResult, periods } = data;
    
    document.getElementById('comparisonPlaceholder').style.display = 'none';
    document.getElementById('comparisonContent').style.display = 'block';
    
    // Key metrics
    document.getElementById('compPeriods').textContent = periods;
    
    const fasterMethod = iterativeResult.executionTime < recursiveResult.executionTime ? 'Iterative' : 'Recursive';
    const slowerTime = Math.max(iterativeResult.executionTime, recursiveResult.executionTime);
    const fasterTime = Math.min(iterativeResult.executionTime, recursiveResult.executionTime);
    const percentageDiff = ((slowerTime - fasterTime) / slowerTime * 100).toFixed(1);
    const timeDiff = (slowerTime - fasterTime).toFixed(4);
    
    document.getElementById('compFasterMethod').textContent = fasterMethod;
    document.getElementById('compFasterPercent').textContent = percentageDiff + '% faster';
    document.getElementById('compTimeDiff').textContent = timeDiff + ' ms';
    
    // Winner summary
    document.getElementById('winnerTitle').textContent = 'Performance Winner: ' + fasterMethod;
    document.getElementById('winnerDescription').textContent = 
        `The ${fasterMethod.toLowerCase()} method executed ${percentageDiff}% faster (${timeDiff} ms faster) for this ${periods}-period calculation.` ;
    
    const badges = fasterMethod === 'Iterative' 
        ? ['O(1) Space', 'No Stack Overflow', 'Better Scalability']
        : ['More Elegant', 'Concise Code'];
    
    document.getElementById('winnerBadges').innerHTML = badges.map(b => 
        `<span class="winner-badge">${b}</span>`
    ).join('');
    
    // Draw comparison charts
    drawComparisonBarChart(iterativeResult, recursiveResult);
    drawEfficiencyChart(iterativeResult, recursiveResult);
    drawRadarChart(periods);
}
