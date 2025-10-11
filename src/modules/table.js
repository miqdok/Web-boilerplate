import sortUsers from '../utils/sortUsers.js';

let tableData = [];
let sortColumn = '';
let sortDirection = 'asc';
let currentPage = 1;
const rowsPerPage = 10;

let tableElement = null;
let paginationElement = null;

export function initTable(statisticsTable, statisticsPagination) {
  tableElement = statisticsTable;
  paginationElement = statisticsPagination;
}

function createPageButton(text, onClick, isActive = false) {
  const button = document.createElement('a');
  button.href = '#';
  button.className = `statistics__page ${isActive ? 'statistics__page--active' : ''}`;
  button.textContent = text;
  button.onclick = (e) => {
    e.preventDefault();
    onClick();
  };
  return button;
}

function sortTable() {
  if (!sortColumn) return;

  if (sortColumn === 'full_name') {
    tableData.sort((a, b) => {
      const nameA = `${a.name || ''} ${a.surname || ''}`.trim().toLowerCase();
      const nameB = `${b.name || ''} ${b.surname || ''}`.trim().toLowerCase();
      if (nameA < nameB) {
        return sortDirection === 'asc' ? -1 : 1;
      }
      if (nameA > nameB) {
        return sortDirection === 'asc' ? 1 : -1;
      }
      return 0;
    });
  } else {
    tableData = sortUsers(tableData, sortColumn, sortDirection);
  }
}

function renderTable() {
  if (!tableElement) return;

  const start = (currentPage - 1) * rowsPerPage;
  const end = start + rowsPerPage;
  const pageData = tableData.slice(start, end);

  tableElement.innerHTML = pageData
    .map(
      (teacher) => `
    <tr>
      <td>${teacher.name || 'Unknown'} ${teacher.surname || 'Unknown'}</td>
      <td>${teacher.course || 'Not specified'}</td>
      <td>${teacher.age || 'Unknown'}</td>
      <td>${teacher.gender || 'Unknown'}</td>
      <td>${teacher.country || 'Unknown'}</td>
    </tr>
  `,
    )
    .join('');
}

function renderPagination() {
  if (!paginationElement) return;

  const totalPages = Math.ceil(tableData.length / rowsPerPage);
  paginationElement.innerHTML = '';

  if (currentPage > 1) {
    const prevBtn = createPageButton('‹', () => {
      currentPage -= 1;
      renderTable();
      renderPagination();
    });
    paginationElement.appendChild(prevBtn);
  }

  const createPageClickHandler = (pageIndex) => () => {
    currentPage = pageIndex;
    renderTable();
    renderPagination();
  };

  for (let i = 1; i <= totalPages; i += 1) {
    if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
      const pageBtn = createPageButton(
        i,
        createPageClickHandler(i),
        i === currentPage,
      );
      paginationElement.appendChild(pageBtn);
    } else if (i === currentPage - 3 || i === currentPage + 3) {
      const dots = document.createElement('span');
      dots.className = 'statistics__page statistics__page--dots';
      dots.textContent = '...';
      paginationElement.appendChild(dots);
    }
  }

  if (currentPage < totalPages) {
    const nextBtn = createPageButton('›', () => {
      currentPage += 1;
      renderTable();
      renderPagination();
    });
    paginationElement.appendChild(nextBtn);
  }
}

export function updateTable(teachers) {
  tableData = [...teachers];
  sortTable();
  renderTable();
  renderPagination();
}

export function setupTableSorting() {
  const headers = document.querySelectorAll('.statistics__table th');
  const columns = ['full_name', 'course', 'age', 'gender', 'country'];

  if (headers.length === 0) return;

  headers.forEach((header, index) => {
    // eslint-disable-next-line no-param-reassign
    header.style.cursor = 'pointer';
    // eslint-disable-next-line no-param-reassign
    header.onclick = () => {
      const column = columns[index];
      if (sortColumn === column) {
        sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        sortColumn = column;
        sortDirection = 'asc';
      }

      headers.forEach((h) => {
        // eslint-disable-next-line no-param-reassign
        h.classList.remove('sort-asc', 'sort-desc');
      });
      // eslint-disable-next-line no-param-reassign
      header.classList.add(sortDirection === 'asc' ? 'sort-asc' : 'sort-desc');

      sortTable();
      renderTable();
    };
  });
}
