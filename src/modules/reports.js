import WebDataRocks from "@webdatarocks/webdatarocks";
import "@webdatarocks/webdatarocks/webdatarocks.min.css";
import { preparePivotData } from "../utils/aggregateData.js";

let webdatarocksInstance = null;
let lastTeachersData = [];

export function initReportsForTab() {
  const container = document.getElementById("webdatarocks-container");
  if (!container || lastTeachersData.length === 0) return;

  if (webdatarocksInstance) {
    try {
      webdatarocksInstance.dispose();
    } catch (error) {
      // console.warn('Error disposing previous WebDataRocks instance:', error);
    }
    webdatarocksInstance = null;
  }

  const pivotData = preparePivotData(lastTeachersData);

  try {
    webdatarocksInstance = new WebDataRocks({
      container: "#webdatarocks-container",
      toolbar: true,
      height: 500,
      width: "100%",
      report: {
        dataSource: {
          data: pivotData,
        },
        options: {
          grid: {
            type: "compact",
          },
          showAggregationLabels: false,
        },
        formats: [
          {
            name: "age",
            thousandsSeparator: ",",
            decimalSeparator: ".",
            decimalPlaces: 0,
            maxSymbols: 20,
            currencySymbol: "",
            nullValue: "",
            infinityValue: "Infinity",
            divideByZeroValue: "Infinity",
          },
        ],
        slice: {
          rows: [
            {
              uniqueName: "Country",
            },
          ],
          columns: [
            {
              uniqueName: "Measures",
            },
          ],
          measures: [
            {
              uniqueName: "Full Name",
              aggregation: "count",
              format: "age",
              caption: "Number of Teachers",
            },
          ],
        },
      },
      // reportcomplete() {
      //   console.log('WebDataRocks report completed');
      // },
      // loadingdata() {
      //   console.log('Loading data into WebDataRocks...');
      // },
      // dataerror(error) {
      //   console.error('WebDataRocks data error:', error);
      //   container.innerHTML = '<div style="padding: 20px; text-align: center; color: red;">Error loading report data</div>';
      // },
    });
  } catch (error) {
    // console.error('Error initializing WebDataRocks:', error);
    container.innerHTML =
      '<div style="padding: 20px; text-align: center; color: red;">Failed to initialize reports component</div>';
  }
}

export function createCountryPivotReport() {
  if (!webdatarocksInstance) return;

  webdatarocksInstance.setReport({
    dataSource: {
      data: webdatarocksInstance.getReport().dataSource.data,
    },
    slice: {
      rows: [
        {
          uniqueName: "Country",
        },
      ],
      columns: [
        {
          uniqueName: "Measures",
        },
      ],
      measures: [
        {
          uniqueName: "Full Name",
          aggregation: "count",
          caption: "Number of Teachers",
        },
      ],
    },
  });
}

export function createCoursePivotReport() {
  if (!webdatarocksInstance) return;

  webdatarocksInstance.setReport({
    dataSource: {
      data: webdatarocksInstance.getReport().dataSource.data,
    },
    slice: {
      rows: [
        {
          uniqueName: "Speciality",
        },
      ],
      columns: [
        {
          uniqueName: "Measures",
        },
      ],
      measures: [
        {
          uniqueName: "Full Name",
          aggregation: "count",
          caption: "Number of Teachers",
        },
      ],
    },
  });
}

export function createGenderPivotReport() {
  if (!webdatarocksInstance) return;

  webdatarocksInstance.setReport({
    dataSource: {
      data: webdatarocksInstance.getReport().dataSource.data,
    },
    slice: {
      rows: [
        {
          uniqueName: "Gender",
        },
      ],
      columns: [
        {
          uniqueName: "Measures",
        },
      ],
      measures: [
        {
          uniqueName: "Full Name",
          aggregation: "count",
          caption: "Number of Teachers",
        },
      ],
    },
  });
}

export function createFlatTableView() {
  if (!webdatarocksInstance) return;

  const { data } = webdatarocksInstance.getReport().dataSource;

  webdatarocksInstance.setReport({
    dataSource: {
      data,
    },
    slice: {
      rows: [],
      columns: [
        {
          uniqueName: "Full Name",
        },
        {
          uniqueName: "Speciality",
        },
        {
          uniqueName: "Age",
        },
        {
          uniqueName: "Gender",
        },
        {
          uniqueName: "Country",
        },
        {
          uniqueName: "City",
        },
        {
          uniqueName: "Email",
        },
        {
          uniqueName: "Phone",
        },
      ],
      measures: [],
    },
    options: {
      grid: {
        type: "flat",
        showGrandTotals: false,
      },
      configuratorActive: false,
    },
  });
}

export function setupReportTabs() {
  const reportTabButtons = document.querySelectorAll(".statistics__report-tab");

  reportTabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetReport = button.dataset.report;

      reportTabButtons.forEach((btn) =>
        btn.classList.remove("statistics__report-tab--active"),
      );
      button.classList.add("statistics__report-tab--active");

      switch (targetReport) {
        case "country":
          createCountryPivotReport();
          break;
        case "course":
          createCoursePivotReport();
          break;
        case "gender":
          createGenderPivotReport();
          break;
        case "flat":
          createFlatTableView();
          break;
        default:
          createCountryPivotReport();
      }
    });
  });
}

export function updateReports(teachers) {
  lastTeachersData = teachers;

  if (webdatarocksInstance) {
    try {
      const pivotData = preparePivotData(teachers);
      webdatarocksInstance.setReport({
        ...webdatarocksInstance.getReport(),
        dataSource: {
          data: pivotData,
        },
      });
    } catch (error) {
      // console.warn('Error updating WebDataRocks reports:', error);
    }
  }
}
