// Theme Toggle Functionality
function toggleTheme() {
  const body = document.body;
  const themeIcon = document.querySelector('.theme-toggle i');
  
  if (body.getAttribute('data-theme') === 'dark') {
    body.setAttribute('data-theme', 'light');
    themeIcon.className = 'fas fa-moon';
    localStorage.setItem('theme', 'light');
  } else {
    body.setAttribute('data-theme', 'dark');
    themeIcon.className = 'fas fa-sun';
    localStorage.setItem('theme', 'dark');
  }
}

// Load saved theme on page load
document.addEventListener('DOMContentLoaded', function() {
  const savedTheme = localStorage.getItem('theme');
  const themeIcon = document.querySelector('.theme-toggle i');
  
  if (savedTheme === 'dark') {
    document.body.setAttribute('data-theme', 'dark');
    if (themeIcon) themeIcon.className = 'fas fa-sun';
  } else {
    document.body.setAttribute('data-theme', 'light');
    if (themeIcon) themeIcon.className = 'fas fa-moon';
  }

  // Initialize GPA calculator if on GPA page
  if (document.getElementById('gpaForm')) {
    initializeGPACalculator();
  }

  // Initialize CGPA calculator if on CGPA page
  if (document.getElementById('cgpaForm')) {
    initializeCGPACalculator();
  }
});

// Mobile Menu Toggle
function toggleMobileMenu() {
  const mobileMenu = document.querySelector('.mobile-menu');
  const menuToggle = document.querySelector('.mobile-menu-toggle');
  
  mobileMenu.classList.toggle('show');
  menuToggle.classList.toggle('active');
}

// ---------- GPA Calculator with Letter Grades ----------
const gradePoints = {
  S: 10,
  A: 9,
  B: 8,
  C: 7,
  D: 6,
  E: 5,
  F: 0
};

const creditOptions = [1, 1.5, 2, 3, 4, 5, 20];
const grades = Object.keys(gradePoints);

function initializeGPACalculator() {
  const gpaBody = document.getElementById("gpaBody");
  const addBtn = document.getElementById("addSubjectBtn");
  const gpaForm = document.getElementById("gpaForm");

  if (!gpaBody || !addBtn || !gpaForm) return;

  let subjectCount = 0;

  // Function to create a new row
  function createSubjectRow(index) {
    const row = document.createElement("tr");

    // Subject number
    const subjectCell = document.createElement("td");
    subjectCell.textContent = `Subject ${index}`;
    row.appendChild(subjectCell);

    // Grade select
    const gradeCell = document.createElement("td");
    const gradeSelect = document.createElement("select");
    gradeSelect.name = `grade_${index}`;
    gradeSelect.className = "form-select";
    gradeSelect.innerHTML = `<option value="">-- Select Grade --</option>` +
      grades.map(g => `<option value="${g}">${g} (${gradePoints[g]})</option>`).join("");
    gradeCell.appendChild(gradeSelect);
    row.appendChild(gradeCell);

    // Credit select
    const creditCell = document.createElement("td");
    const creditSelect = document.createElement("select");
    creditSelect.name = `credit_${index}`;
    creditSelect.className = "form-select";
    creditSelect.innerHTML = `<option value="">-- Select Credits --</option>` +
      creditOptions.map(c => `<option value="${c}">${c}</option>`).join("");
    creditCell.appendChild(creditSelect);
    row.appendChild(creditCell);

    gpaBody.appendChild(row);
  }

  // Add initial 5 rows
  for (let i = 1; i <= 5; i++) {
    subjectCount++;
    createSubjectRow(subjectCount);
  }

  // Add new subject on button click
  addBtn.addEventListener("click", () => {
    subjectCount++;
    createSubjectRow(subjectCount);
  });

  // GPA calculation
  gpaForm.addEventListener("submit", function (e) {
    e.preventDefault();
    let totalPoints = 0;
    let totalCredits = 0;
    let validSubjects = 0;

    for (let i = 1; i <= subjectCount; i++) {
      const gradeEl = document.querySelector(`[name="grade_${i}"]`);
      const creditEl = document.querySelector(`[name="credit_${i}"]`);

      if (gradeEl && creditEl) {
        const grade = gradeEl.value;
        const credit = parseFloat(creditEl.value);

        if (grade && !isNaN(credit)) {
          totalPoints += gradePoints[grade] * credit;
          totalCredits += credit;
          validSubjects++;
        }
      }
    }

    const resultEl = document.getElementById("gpaResult");
    const valueEl = document.getElementById("gpaValue");
    const hintEl = document.getElementById("gpaHint");

    if (totalCredits === 0) {
      valueEl.textContent = "0.00";
      hintEl.textContent = "Please select at least one subject's grade and credit.";
    } else {
      const gpa = totalPoints / totalCredits;
      valueEl.textContent = gpa.toFixed(2);
      hintEl.textContent = `Based on ${validSubjects} subject(s) with ${totalCredits} total credits.`;
    }
    
    resultEl.classList.add("show");
  });
}

// ---------- CGPA Calculator (Matrix-based) ----------
let credits = [1, 1.5, 2, 3, 4, 5, 6, 20]; // Initial default credits

function initializeCGPACalculator() {
  const tableBody = document.getElementById("tableBody");
  const cgpaForm = document.getElementById("cgpaForm");
  const addCreditBtn = document.getElementById("addCustomCredit");

  if (!tableBody || !cgpaForm) return;

  // Function to create a credit row
  function createCreditRow(credit) {
    const row = document.createElement("tr");
    row.setAttribute("data-credit", credit);

    const creditCell = document.createElement("td");
    creditCell.textContent = credit;
    creditCell.className = "credit-cell";
    row.appendChild(creditCell);

    grades.forEach(grade => {
      const cell = document.createElement("td");
      const input = document.createElement("input");
      input.type = "number";
      input.min = "0";
      input.name = `c${credit}_g${grade}`;
      input.classList.add("matrix-input");
      input.placeholder = "0";
      cell.appendChild(input);
      row.appendChild(cell);
    });

    return row;
  }

  // Render default rows
  credits.forEach(credit => {
    const row = createCreditRow(credit);
    tableBody.appendChild(row);
  });

  // CGPA Calculation Logic
  cgpaForm.addEventListener("submit", function (e) {
    e.preventDefault();

    let totalCredits = 0;
    let totalPoints = 0;

    credits.forEach(credit => {
      grades.forEach(grade => {
        const inputName = `c${credit}_g${grade}`;
        const inputElement = document.querySelector(`[name="${inputName}"]`);
        const count = parseInt(inputElement?.value) || 0;

        totalPoints += count * credit * gradePoints[grade];
        totalCredits += count * credit;
      });
    });

    const resultDiv = document.getElementById("result");

    if (totalCredits === 0) {
      resultDiv.textContent = "⚠️ Please enter at least one subject.";
      resultDiv.className = "cgpa-result-display error";
    } else {
      const cgpa = totalPoints / totalCredits;
      resultDiv.textContent = `✅ Your CGPA is: ${cgpa.toFixed(2)}`;
      resultDiv.className = "cgpa-result-display success";
    }
  });

  // Add custom credit logic
  if (addCreditBtn) {
    addCreditBtn.addEventListener("click", () => {
      const creditInput = document.getElementById("customCredit");
      const creditValue = parseFloat(creditInput.value);

      if (!creditValue || creditValue <= 0) {
        alert("Please enter a valid custom credit greater than 0.");
        return;
      }

      if (credits.includes(creditValue)) {
        alert(`Credit ${creditValue} already exists.`);
        return;
      }

      credits.push(creditValue);
      credits.sort((a, b) => a - b);

      // Clear table and re-render
      tableBody.innerHTML = "";
      credits.forEach(credit => {
        const row = createCreditRow(credit);
        tableBody.appendChild(row);
      });

      creditInput.value = "";
    });
  }
}

// ---------- Attendance UI (correct planning math) ----------
function calculateAttendanceUI() {
  const T = Number.parseInt(document.getElementById("totalClasses").value)
  const A = Number.parseInt(document.getElementById("attendedClasses").value)
  const P = Number.parseFloat(document.getElementById("requiredPercentage").value)

  if (!T || T <= 0 || isNaN(A) || A < 0 || A > T || !P || P <= 0 || P > 100) {
    alert("Enter valid numbers: Total>0, 0≤Attended≤Total, 0<P≤100.")
    return
  }

  const currentPct = (A / T) * 100

  let hint
  if (currentPct >= P) {
    // Max additional bunks x such that A/(T+x) >= P
    const xRaw = (A * 100) / P - T
    const x = Math.max(0, Math.floor(xRaw))
    hint = `You can miss up to ${x} more class(es) and still stay at ≥ ${P}%.`
  } else {
    // Needed consecutive classes y so that (A+y)/(T+y) >= P
    const numerator = P * T - 100 * A
    const denom = 100 - P
    const y = Math.max(0, Math.ceil(numerator / denom))
    hint = `Attend at least ${y} class(es) in a row to reach ${P}%.`
  }

  showResult("attendanceResult", "attValue", "attHint", `${currentPct.toFixed(1)}%`, hint)
}

// ---------- Helper ----------
function showResult(blockId, valueId, hintId, valueText, hintText) {
  const block = document.getElementById(blockId)
  const value = document.getElementById(valueId)
  const hint = document.getElementById(hintId)
  value.textContent = valueText
  hint.textContent = hintText
  block.classList.add("show")
}