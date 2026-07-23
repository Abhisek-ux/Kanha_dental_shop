import { describe, it, expect } from 'vitest';
import { toCSV } from '../../src/utils/csvExport.js';

describe('toCSV', () => {
  it('produces a header row from column labels', () => {
    const csv = toCSV([], [{ key: 'name', label: 'Name' }, { key: 'qty', label: 'Quantity' }]);
    expect(csv.split('\n')[0]).toBe('Name,Quantity');
  });

  it('renders simple row values correctly', () => {
    const csv = toCSV([{ name: 'Widget', qty: 5 }], [{ key: 'name', label: 'Name' }, { key: 'qty', label: 'Quantity' }]);
    expect(csv).toBe('Name,Quantity\nWidget,5');
  });

  it('supports a function as a column key for computed values', () => {
    const csv = toCSV([{ price: 100, qty: 3 }], [{ key: (r) => r.price * r.qty, label: 'Total' }]);
    expect(csv).toBe('Total\n300');
  });

  it('escapes values containing commas by quoting them', () => {
    const csv = toCSV([{ name: 'Widget, Deluxe' }], [{ key: 'name', label: 'Name' }]);
    expect(csv).toBe('Name\n"Widget, Deluxe"');
  });

  it('escapes values containing double quotes by doubling them', () => {
    const csv = toCSV([{ name: 'The "Best" Widget' }], [{ key: 'name', label: 'Name' }]);
    expect(csv).toBe('Name\n"The ""Best"" Widget"');
  });

  it('escapes values containing newlines by quoting them', () => {
    const csv = toCSV([{ notes: 'Line one\nLine two' }], [{ key: 'notes', label: 'Notes' }]);
    expect(csv).toBe('Notes\n"Line one\nLine two"');
  });

  it('renders null and undefined values as empty cells, not the literal string "null"', () => {
    const csv = toCSV([{ name: null, qty: undefined }], [{ key: 'name', label: 'Name' }, { key: 'qty', label: 'Qty' }]);
    expect(csv).toBe('Name,Qty\n,');
  });

  it('handles multiple rows', () => {
    const csv = toCSV(
      [{ name: 'A' }, { name: 'B' }],
      [{ key: 'name', label: 'Name' }]
    );
    expect(csv).toBe('Name\nA\nB');
  });
});
