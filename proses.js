function investmentIterative(initial, rates) {
  let amount = initial;
  for (let r of rates) {
    amount += amount * r; // r sudah berbentuk desimal
  }
  return amount;
}

// Rekursif
function investmentRecursive(amount, rates, year = 0) {
  if (year === rates.length) return amount;
  const newAmount = amount + (amount * rates[year]);
  return investmentRecursive(newAmount, rates, year + 1);
}

function calculate() {
  try {
    const initial = parseFloat(document.getElementById("initial").value);
    const period = parseInt(document.getElementById("period").value);
    const baseRate = parseFloat(document.getElementById("baseRate").value);
    const incrementRate = parseFloat(document.getElementById("incrementRate").value);

    // Validasi input
    if (isNaN(initial) || isNaN(period) || isNaN(baseRate) || isNaN(incrementRate)) {
      alert('Silakan masukkan semua nilai dengan benar');
      return;
    }

    // Buat array bunga per tahun
    let rates = [];
    for (let i = 0; i < period; i++) {
      rates.push((baseRate + (incrementRate * i)) / 100);
    }

    // Hitung Iteratif
    const IterStart = performance.now();
    const resultIter = investmentIterative(initial, rates);
    const IterEnd = performance.now();
    const iterativeTime = ((IterEnd - IterStart) * 1000000).toFixed(2); // Konversi ke nanosecond

    // Hitung Rekursif
    const RecurStart = performance.now();
    const resultRecur = investmentRecursive(initial, rates);
    const RecurEnd = performance.now();
    const recursiveTime = ((RecurEnd - RecurStart) * 1000000).toFixed(2); // Konversi ke nanosecond

    // Log ke console
    console.log(`Iterative Time: ${iterativeTime} ns`);
    console.log(`Recursive Time: ${recursiveTime} ns`);
    console.log(`Iterative Result: ${resultIter}`);
    console.log(`Recursive Result: ${resultRecur}`);

    // Tampilkan hasil di container awal (resultsContainer)
    document.getElementById("resultIterative").innerText =
      "Iteratif: Rp " + resultIter.toFixed(2) + "\nWaktu: " + iterativeTime + " ns";
    document.getElementById("resultRecursive").innerText =
      "Rekursif: Rp " + resultRecur.toFixed(2) + "\nWaktu: " + recursiveTime + " ns";

    // Tampilkan detail hasil di card
    document.getElementById('resultPeriods').textContent = period;
    document.getElementById('displayInitialCapital').textContent = 'Rp ' + initial.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    document.getElementById('displayFinalValue').textContent = 'Rp ' + resultIter.toLocaleString('id-ID', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    const totalReturn = ((resultIter - initial) / initial * 100).toFixed(2);
    document.getElementById('displayReturn').textContent = totalReturn + '%';

    document.getElementById('iterativeTime').textContent = 'Waktu: ' + iterativeTime + ' ns';
    document.getElementById('recursiveTime').textContent = 'Waktu: ' + recursiveTime + ' ns';

    // Tampilkan badge pemenang
    if (parseFloat(iterativeTime) < parseFloat(recursiveTime)) {
      document.getElementById('iterativeBadge').style.display = 'inline';
      document.getElementById('recursiveBadge').style.display = 'none';
    } else {
      document.getElementById('iterativeBadge').style.display = 'none';
      document.getElementById('recursiveBadge').style.display = 'inline';
    }

    // Tampilkan perbedaan kinerja
    const maxTime = Math.max(parseFloat(iterativeTime), parseFloat(recursiveTime));
    const minTime = Math.min(parseFloat(iterativeTime), parseFloat(recursiveTime));
    const percentDiff = ((maxTime - minTime) / maxTime * 100).toFixed(2);
    const timeDiff = (maxTime - minTime).toFixed(2);
    const fasterMethod = parseFloat(iterativeTime) < parseFloat(recursiveTime) ? 'Iteratif' : 'Rekursif';

    document.getElementById('performanceDifference').textContent = fasterMethod + ' lebih cepat ' + percentDiff + '%';
    document.getElementById('performanceDetail').textContent = '(' + timeDiff + ' ns lebih cepat)';

    // Set deskripsi pertumbuhan
    const growthDesc = period > 20 ? '(20 periode pertama)' : 'selama ' + period + ' periode';
    document.getElementById('growthDescription').textContent = 'Pertumbuhan nilai investasi ' + growthDesc;

    // Tampilkan detailedResults
    document.getElementById('detailedResults').style.display = 'block';

    // Draw charts jika fungsi tersedia
    if (typeof drawExecutionTimeChart === 'function') {
      drawExecutionTimeChart(parseFloat(iterativeTime), parseFloat(recursiveTime));
    }

    if (typeof drawGrowthChart === 'function') {
      drawGrowthChart(initial, period, rates);
    }

    // Display comparison tab data
    if (typeof displayComparison === 'function') {
      displayComparison(iterativeTime, recursiveTime, period);
    }

  } catch (error) {
    console.error('Error dalam calculate:', error);
    alert('Terjadi kesalahan: ' + error.message);
  }
}
