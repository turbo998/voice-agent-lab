function runScenario(id) {
  return pageModel.runCase(id);
}

function calculateCost(values) {
  let detail = document.getElementById("budget-detail");
  if (!detail) {
    detail = document.createElement("pre");
    detail.id = "budget-detail";
    detail.setAttribute("aria-live", "polite");
    document.getElementById("budget").after(detail);
  }
  detail.textContent = "";
  const result = pageModel.budget(values);
  detail.textContent = JSON.stringify(result, null, 2);
  return result.total;
}
