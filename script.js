document.getElementById("calcForm").addEventListener("submit", function (e) {
  e.preventDefault();
  let selects = document.querySelectorAll("select");
  let grades = [];
  selects.forEach((s) => grades.push(parseInt(s.value)));
  let aggregate = grades.reduce((a, b) => a + b);

  let schools = { Legon: 24, KNUST: 24, UCC: 28, UEW: 32 };
  let eligible = "";
  for (let s in schools) {
    eligible += `<b>${s}:</b> ${
      aggregate <= schools[s] ? "✅ Eligible" : "❌ Not Eligible"
    }<br>`;
  }

  let eligibleSchools = Object.values(schools).some(
    (cutoff) => aggregate <= cutoff
  );

  let courses = [];
  if (eligibleSchools) {
    if (aggregate <= 12) courses = ["Medicine", "Pharmacy", "Engineering"];
    else if (aggregate <= 18) courses = ["Nursing", "Accounting", "Business"];
    else if (aggregate <= 24) courses = ["Economics", "Sociology", "Education"];
    else courses = ["General Arts", "Social Studies", "Agric"];
  } else {
    courses = [
      "You are currently not eligible for public universities. Try re-sitting or private universities.",
    ];
  }

  document.getElementById("resultBox").innerHTML =
    "<b>Your Aggregate:</b> " + aggregate;
  document.getElementById("schoolBox").innerHTML =
    "<b>University Eligibility:</b><br>" + eligible;
  document.getElementById("courseBox").innerHTML =
    "<b>Suggested Courses:</b><br>" + courses.join(", ");
});

function share() {
  let siteLink = window.location.href;
  let result = document.getElementById("resultBox").innerText;

  let text = result + "\nCheck yours here 👉 " + siteLink;
  window.open("https://wa.me/?text=" + encodeURIComponent(text));
}
