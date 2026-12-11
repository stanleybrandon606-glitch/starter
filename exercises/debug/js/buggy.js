// Bill Splitter – Part 9 Debug Clinic

const tips = [0, 10, 15, 20];
let selectedTip = 0;

const tipBox = document.querySelector("#tips");
const billInput = document.querySelector("#bill");
const peopleInput = document.querySelector("#people");
const result = document.querySelector("#result");

// Create one button per tip
for (let i = 0; i < tips.length; i++) {
  const button = document.createElement("button");

  button.type = "button";
  button.className = "tip-btn";
  button.dataset.tip = tips[i];
  button.textContent = `${tips[i]}%`;

  tipBox.append(button);
}

// Remember which tip was clicked
tipBox.addEventListener("click", (event) => {
  const button = event.target.closest(".tip-btn");

  if (!button) return;

  selectedTip = Number(button.dataset.tip);

  for (const b of tipBox.querySelectorAll(".tip-btn")) {
    b.classList.toggle("selected", b === button);
  }
});

// Round to whole shillings
const round = (x) => Math.round(x);

const formatKsh = (amount) => `KSh ${amount.toLocaleString("en-KE")}`;

// Calculate the bill
document.querySelector("#split-form").addEventListener("submit", (event) => {
  event.preventDefault();

  const bill = Number(billInput.value);
  const people = Number(peopleInput.value);

  if (!people || people < 1) {
    result.textContent = "Please enter at least 1 person.";
    return;
  }

  const total = bill + (bill * selectedTip) / 100;
  const each = round(total / people);

  result.textContent = `Total with ${selectedTip}% tip: ${formatKsh(total)} – each person pays ${formatKsh(each)}`;
});
