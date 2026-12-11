export function generateTicketNumber(sequenceNum: number): string {
  const year = new Date().getFullYear();
  const padded = String(sequenceNum).padStart(3, '0');
  return `NEX-${year}-${padded}`;
}
