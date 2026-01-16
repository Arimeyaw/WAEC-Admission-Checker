// ----- Grade points -----
const gradePoints = {
  A1: 1,
  B2: 2,
  B3: 3,
  C4: 4,
  C5: 5,
  C6: 6,
  D7: 7,
  E8: 8,
  F9: 9,
};

// ----- Electives by SHS -----
const electivesBySHS = {
  "General Science": ["Biology", "Chemistry", "Physics", "Elective Maths"],
  Business: ["Economics", "Accounting", "Business Management"],
  "General Arts": ["Government", "Geography", "Literature", "Economics"],
  Agric: ["Agricultural Science", "Biology", "Economics"],
  "Home Economics": ["Food & Nutrition", "Textiles", "Home Management"],
  "Visual Arts": ["Visual Arts", "Design", "Textiles"],
  Technical: [
    "Technical Drawing",
    "Building & Construction",
    "Wood Work",
    "Metal Work",
    "Electronics",
    "Auto Mechanics",
  ],
};

// ----- DOM Elements -----
const shsSelect = document.getElementById("shsProgram");
const uniTypeSelect = document.getElementById("uniType");
const electivesContainer = document.getElementById("electivesContainer");
const addElectiveBtn = document.getElementById("addElectiveBtn");
const messageDiv = document.getElementById("message");
const resultDiv = document.getElementById("result");
const checkBtn = document.getElementById("checkBtn");
const whatsappLink = document.getElementById("whatsappLink");
const copyBtn = document.getElementById("copyBtn");

// ----- Functions -----

function createElectiveRow() {
  const shs = shsSelect.value;
  if (!shs) {
    messageDiv.textContent = "⚠️ Select SHS Programme first!";
    return;
  }
  const electives = electivesBySHS[shs] || [];

  const row = document.createElement("div");
  row.className = "elecRow";

  // Subject select
  const subSelect = document.createElement("select");
  subSelect.className = "esub";
  subSelect.innerHTML = `<option value="">Elective Subject</option>`;
  electives.forEach((e) => {
    const opt = document.createElement("option");
    opt.value = e;
    opt.textContent = e;
    subSelect.appendChild(opt);
  });

  // Grade select
  const gradeSelect = document.createElement("select");
  gradeSelect.className = "egrade";
  gradeSelect.innerHTML = `<option value="">Select Grade</option>
    <option value="A1">A1</option><option value="B2">B2</option><option value="B3">B3</option>
    <option value="C4">C4</option><option value="C5">C5</option><option value="C6">C6</option>
    <option value="D7">D7</option><option value="E8">E8</option><option value="F9">F9</option>`;

  // Remove button
  const removeBtn = document.createElement("span");
  removeBtn.className = "removeElective";
  removeBtn.innerHTML = "&#10005;";
  removeBtn.title = "Remove Elective";
  removeBtn.style.cursor = "pointer";
  removeBtn.addEventListener("click", () => row.remove());

  row.appendChild(subSelect);
  row.appendChild(gradeSelect);
  row.appendChild(removeBtn);
  electivesContainer.appendChild(row);
}

// Add initial elective row
addElectiveBtn.addEventListener("click", createElectiveRow);
shsSelect.addEventListener("change", () => {
  electivesContainer.innerHTML = "";
  messageDiv.textContent = "";
  resultDiv.innerHTML = "";
  checkBtn.disabled = false;
  checkBtn.style.opacity = 1;
  createElectiveRow();
});

// ----- Check Eligibility -----
function checkEligibility() {
  messageDiv.textContent = "";
  resultDiv.innerHTML = "";
  let total = 0;
  let passed = [];
  const shs = shsSelect.value;
  const uniType = uniTypeSelect.value;

  if (!shs) {
    messageDiv.textContent = "⚠️ Select SHS Programme";
    return;
  }

  // --- Core subjects ---
  let coreFailed = false;
  document.querySelectorAll(".grade").forEach((g) => {
    const sub = g.dataset.subject;
    const grade = g.value;
    if (!grade || !gradePoints[grade]) coreFailed = true;
    total += gradePoints[grade] || 0;
    if (gradePoints[grade] <= 6) passed.push(sub);
  });
  if (coreFailed) {
    messageDiv.textContent = "⚠️ Complete all core grades";
    return;
  }

  // --- Electives ---
  let eleFailed = false;
  document.querySelectorAll(".elecRow").forEach((row) => {
    const sub = row.querySelector(".esub").value;
    const grade = row.querySelector(".egrade").value;
    if (!sub || !grade) eleFailed = true;
    total += gradePoints[grade] || 0;
    if (gradePoints[grade] <= 6) passed.push(sub);
  });
  if (eleFailed) {
    messageDiv.textContent = "⚠️ Complete all electives";
    return;
  }

  // --- Check universities ---
  let results = [];
  ghanaUniversities.forEach((u) => {
    if (uniType !== "Any" && u.type !== uniType) return;
    u.programs.forEach((p) => {
      if (total > p.cutoff) return;
      if (!p.shs.includes(shs) && !p.shs.includes("Any")) return;
      if (!p.subjects.every((s) => passed.includes(s))) return;

      let eleOK = false;
      if (!p.electives || p.electives.length === 0) eleOK = true;
      else if (p.allElectives)
        eleOK = p.electives.every((e) => passed.includes(e));
      else eleOK = p.electives.some((e) => passed.includes(e));
      if (!eleOK) return;

      results.push({ university: u.name, type: u.type, program: p.name });
    });
  });

  // --- Display ---
  if (results.length === 0) {
    resultDiv.innerHTML = `<b>Your Aggregate:</b> ${total}<br><br>No eligible program found.`;
  } else {
    let html = `<b>Your Aggregate:</b> ${total}<br><br>`;
    results.forEach(
      (r) =>
        (html += `<div class="resultCard"><strong>${r.university} (${r.type})</strong> — ${r.program}</div>`)
    );
    resultDiv.innerHTML = html;
  }

  // --- Share & Copy ---
  const shareText =
    `My WAEC Aggregate: ${total}\nEligible Programs:\n` +
    (results.length
      ? results
          .map((r) => `${r.university} (${r.type}) — ${r.program}`)
          .join("\n")
      : "None");

  whatsappLink.href =
    "https://api.whatsapp.com/send?text=" + encodeURIComponent(shareText);
  copyBtn.onclick = () =>
    navigator.clipboard
      .writeText(shareText)
      .then(() => (messageDiv.textContent = "Result copied!"));

  // // --- Disable Check button ---
  // checkBtn.disabled = true;
  // checkBtn.style.opacity = 0.6;
  // // ------------------- Enable Check Button on Any Change -------------------
  // const checkBtn = document.getElementById("checkBtn");

  // // Re-enable button when any input changes
  // document.getElementById("shsProgram").addEventListener("change", () => {
  //   checkBtn.disabled = false;
  // });
  // document.getElementById("uniType").addEventListener("change", () => {
  //   checkBtn.disabled = false;
  // });

  // document.querySelectorAll(".grade").forEach((g) => {
  //   g.addEventListener("change", () => {
  //     checkBtn.disabled = false;
  //   });
  // });

  // electivesContainer.addEventListener("change", () => {
  //   checkBtn.disabled = false;
  // });

  const downloadPDFBtn = document.getElementById("downloadPDF");

  downloadPDFBtn.addEventListener("click", () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const shs = shsSelect.value || "Not Selected";
    const uniType = uniTypeSelect.value || "Any";
    const aggregateText = resultDiv.innerText || "No result";

    // ----- Logo -----
    //  const logoImg = "data:image/png;base64,PUT_YOUR_BASE64_STRING_HERE"; // Replace with your logo Base64
    //  doc.addImage(logoImg, "PNG", 15, 10, 30, 30); // x, y, width, height

    // ----- Title -----
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(44, 83, 100);
    doc.text("WAEC Admission Checker Result", 55, 25);

    // ----- SHS Programme Box -----
    doc.setFillColor(44, 83, 100);
    doc.setDrawColor(0, 0, 0);
    doc.rect(15, 45, 180, 10, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text(`SHS Programme: ${shs}`, 20, 52);

    // ----- University Type -----
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`University Type Filter: ${uniType}`, 20, 65);

    // ----- Aggregate Box -----
    const aggregateMatch = aggregateText.match(/Your Aggregate:\s*(\d+)/);
    const aggregate = aggregateMatch ? aggregateMatch[1] : "N/A";
    doc.setFillColor(0, 150, 136); // teal
    doc.setTextColor(255, 255, 255);
    doc.rect(15, 70, 180, 10, "F");
    doc.text(`Your Aggregate: ${aggregate}`, 20, 77);

    // ----- Eligibility Results -----
    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);

    let startY = 90;
    const lines = aggregateText
      .split("\n")
      .filter((l) => !l.includes("Your Aggregate"));
    lines.forEach((line, i) => {
      // Alternating background
      if (i % 2 === 0) {
        doc.setFillColor(230, 230, 230); // light gray
        doc.rect(15, startY - 7, 180, 8, "F");
      }
      doc.text(line, 20, startY);
      startY += 10;
    });

    doc.save("WAEC_Eligibility_Result.pdf");
  });
}

// Event listener
checkBtn.addEventListener("click", checkEligibility);
