/**
 * Converts an array of flat objects into a CSV string.
 * Handles commas, quotes, and newlines in values via standard CSV escaping.
 *
 * @param {object[]} rows - array of plain objects (same shape assumed)
 * @param {{key: string, label: string}[]} columns - column definitions, in order
 * @returns {string} CSV text (with header row)
 */
export const toCSV = (rows, columns) => {
  const escapeCell = (value) => {
    if (value === null || value === undefined) return '';
    const str = String(value);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = columns.map(c => escapeCell(c.label)).join(',');
  const body = rows.map(row =>
    columns.map(c => escapeCell(typeof c.key === 'function' ? c.key(row) : row[c.key])).join(',')
  ).join('\n');

  return `${header}\n${body}`;
};

/**
 * Sends a CSV string as a downloadable file response.
 */
export const sendCSV = (res, filename, csvString) => {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.status(200).send(csvString);
};
