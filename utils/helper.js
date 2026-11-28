export function getInitials(fullName) {
  return fullName
    .trim()
    .split(" ")
    .filter(Boolean)
    .map(word => word[0].toUpperCase())
    .join("");
}

function stringToColor(str) {
  let hash = 0;

  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  let color = "#";

  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xff;
    color += value.toString(16).padStart(2, "0");
  }

  return color;
}

export function calculateIncrementedSalary(salary, percentage) {
  const incrementAmount = (salary * percentage) / 100;
  const updatedSalary = salary + incrementAmount;
  return {
    previousSalary: salary,
    incrementPercentage: percentage,
    incrementAmount,
    updatedSalary: Math.round(updatedSalary),
  };
};

export function getQuarterEffectiveDate(quarter, year) {
  const quarterDates = {
    1: [year, 3, 1],
    2: [year, 6, 1],
    3: [year, 9, 1],
    4: [year + 1, 0, 1],
  };

  const dateParts = quarterDates[quarter];

  if (!dateParts) {
    throw new Error("Invalid quarter. Use 1, 2, 3, or 4.");
  }

  const [effectiveYear, month, day] = dateParts;

  // Karachi timezone: UTC+5
  return new Date(Date.UTC(effectiveYear, month, day) - (5 * 60 * 60 * 1000));
}

export function generateEmployeeCode(code, number) {
  return `${code}-${String(number).slice(-4)}`;
};