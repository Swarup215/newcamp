
function generateRollNumbers(start: number, end: number, prefix: string): string[] {
  const numbers: string[] = [];
  for (let i = start; i <= end; i++) {
    numbers.push(`${prefix}${String(i).padStart(3, '0')}`);
  }
  return numbers;
}

const rollNumbers1 = generateRollNumbers(1, 320, '245524733');
const rollNumbers2 = generateRollNumbers(1, 129, '245524748');

export const allowedRollNumbers: string[] = [...rollNumbers1, ...rollNumbers2];
