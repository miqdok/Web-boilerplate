import {
  ArcElement,
  Chart as ChartJS,
  Legend,
  PieController,
  Title,
  Tooltip,
} from "chart.js";
import { getDistributionData } from "../utils/aggregateData.js";
import { getFilteredTeachers } from "./state.js";

ChartJS.register(PieController, ArcElement, Tooltip, Legend, Title);

let currentChart = null;
let currentChartType = "course";

export function getCurrentChart() {
  return currentChart;
}

function updateChartDetails(groupedData) {
  const detailsContainer = document.getElementById("chart-details");
  if (!detailsContainer) return;

  const total = Object.values(groupedData).reduce(
    (sum, count) => sum + count,
    0,
  );

  if (Object.keys(groupedData).length === 0) {
    detailsContainer.innerHTML = "<p>No data available</p>";
    return;
  }

  const sortedEntries = Object.entries(groupedData).sort((a, b) => b[1] - a[1]);

  detailsContainer.innerHTML = sortedEntries
    .map(([category, count]) => {
      const percentage = total > 0 ? ((count / total) * 100).toFixed(1) : 0;
      return `
      <div class="legend-item">
        <div class="legend-label">${category}:</div>
        <div class="legend-value">${count} (${percentage}%)</div>
      </div>
    `;
    })
    .join("");
}

export function updateChart(teachers = []) {
  const canvas = document.getElementById("distribution-chart");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  if (currentChart) {
    currentChart.destroy();
    currentChart = null;
  }

  if (teachers.length === 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "16px Arial";
    ctx.fillStyle = "#888";
    ctx.textAlign = "center";
    ctx.fillText("No data available", canvas.width / 2, canvas.height / 2);
    updateChartDetails({});
    return;
  }

  const chartData = getDistributionData(teachers, currentChartType);

  currentChart = new ChartJS(ctx, {
    type: "pie",
    data: chartData,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: `Distribution of Teachers by ${
            currentChartType.charAt(0).toUpperCase() + currentChartType.slice(1)
          }`,
          font: {
            size: 16,
            weight: "bold",
          },
          padding: 20,
        },
        legend: {
          position: "bottom",
          labels: {
            padding: 15,
            usePointStyle: true,
            font: {
              size: 12,
            },
          },
        },
        tooltip: {
          callbacks: {
            label(context) {
              const label = context.label || "";
              const value = context.parsed || 0;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = ((value / total) * 100).toFixed(1);
              return `${label}: ${value} (${percentage}%)`;
            },
          },
        },
      },
    },
  });

  const groupedData = {};
  teachers.forEach((teacher) => {
    const category = teacher[currentChartType] || "Unknown";
    groupedData[category] = (groupedData[category] || 0) + 1;
  });
  updateChartDetails(groupedData);
}

function setupChartTypeSwitching() {
  const chartTabButtons = document.querySelectorAll(".statistics__chart-tab");

  chartTabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const chartType = button.dataset.chart;

      chartTabButtons.forEach((btn) =>
        btn.classList.remove("statistics__chart-tab--active"),
      );
      button.classList.add("statistics__chart-tab--active");

      currentChartType = chartType;
      updateChart(getFilteredTeachers());
    });
  });
}

export function initCharts() {
  setupChartTypeSwitching();
}

export function getCurrentChartType() {
  return currentChartType;
}
