import moment from "moment";

export const formatExportDate = (date) =>
  date ? moment(date).format("DD MMM YYYY, hh:mm A") : "-";

// Tables only hold one page, so this calls `fetchPage` until every page is
// loaded. `fetchPage` returns { rows, totalPages }.
export const fetchAllRows = async (fetchPage) => {
  const allRows = [];
  let page = 1;
  let lastPage;

  do {
    const { rows, totalPages } = await fetchPage(page);
    allRows.push(...rows);
    lastPage = totalPages;
    page++;
  } while (page <= lastPage);

  return allRows;
};

const toCsvCell = (value) => {
  let text = String(value ?? "-");
  // Stop Excel from running text like "=1+1" as a formula. Real numbers are
  // safe, and must stay as they are so negative scores still work in Excel.
  if (typeof value !== "number" && /^[=+\-@]./.test(text)) text = `'${text}`;
  // Quotes keep commas inside a value from breaking the columns
  return `"${text.replaceAll('"', '""')}"`;
};

// `columns` maps each column title to a function that gets its value from a row
export const downloadCsv = ({ rows, columns, fileName }) => {
  const headerRow = Object.keys(columns);
  const dataRows = rows.map((row) =>
    Object.values(columns).map((getValue) => getValue(row)),
  );

  const csv = [headerRow, ...dataRows]
    .map((row) => row.map(toCsvCell).join(","))
    .join("\r\n");

  // \uFEFF makes Excel show Hindi and Gujarati text correctly
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${fileName}-${moment().format("YYYY-MM-DD")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};
