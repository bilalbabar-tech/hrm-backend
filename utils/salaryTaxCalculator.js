
const TAX_SLABS = {
    "2026-2027": [
        { limit: 600000, fixedTax: 0, rate: 0 },
        { limit: 1200000, fixedTax: 0, rate: 0.01 },
        { limit: 2200000, fixedTax: 6000, rate: 0.11 },
        { limit: 3200000, fixedTax: 116000, rate: 0.20 },
        { limit: 4100000, fixedTax: 316000, rate: 0.25 },
        { limit: 5600000, fixedTax: 541000, rate: 0.29 },
        { limit: 7000000, fixedTax: 976000, rate: 0.32 },
        { limit: Infinity, fixedTax: 1424000, rate: 0.35 },
    ],
};

const MONTH_NAMES = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
];

const roundAmount = (amount) =>
    Math.round((amount + Number.EPSILON) * 100) / 100;

/**
 * Get financial year (July - June)
 */
const getFinancialYear = (date) => {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth();

    const startYear = month >= 6 ? year : year - 1;
    const endYear = startYear + 1;

    return {
        startYear,
        endYear,
        label: `${startYear}-${endYear}`,
        startDate: new Date(Date.UTC(startYear, 6, 1)),
        endDate: new Date(Date.UTC(endYear, 6, 1)),
    };
};

/**
 * Calculate annual tax according to applicable slab.
 */
export const calculateAnnualTax = (annualIncome, slabs) => {
    const income = Math.max(0, Number(annualIncome));

    if (!Number.isFinite(income)) {
        throw new Error("Invalid annual taxable income.");
    }

    const slab = slabs.find((item) => income <= item.limit);

    if (!slab) {
        throw new Error("Applicable tax slab not found.");
    }

    const slabIndex = slabs.indexOf(slab);

    const previousLimit =
        slabIndex > 0 ? slabs[slabIndex - 1].limit : 0;

    return roundAmount(
        slab.fixedTax + (income - previousLimit) * slab.rate
    );
};

/**
 * Calculate employee salary tax for a financial year.
 *
 * previousTaxDeductions format:
 * [
 *   { month: "2026-07", taxDeducted: 500 },
 *   { month: "2026-08", taxDeducted: 500 }
 * ]
 */
export const calculateEmployeeSalaryTax = ({
    currentSalary,
    salaryHistory = [],
    previousTaxDeductions = [],
    referenceDate = new Date(),
}) => {
    const salary = Number(currentSalary);

    if (!Number.isFinite(salary) || salary < 0) {
        throw new Error("Valid employee current salary is required.");
    }

    if (!Array.isArray(salaryHistory)) {
        throw new Error("Salary history must be an array.");
    }

    if (!Array.isArray(previousTaxDeductions)) {
        throw new Error("Previous tax deductions must be an array.");
    }

    const date = new Date(referenceDate);

    if (Number.isNaN(date.getTime())) {
        throw new Error("Invalid reference date.");
    }

    const financialYear = getFinancialYear(date);

    const slabs = TAX_SLABS[financialYear.label];

    if (!slabs) {
        throw new Error(
            `Tax slabs are not configured for FY ${financialYear.label}.`
        );
    }

    const currentMonthIndex = date.getUTCMonth();
    const currentYear = date.getUTCFullYear();

    const currentMonthKey =
        `${currentYear}-${String(currentMonthIndex + 1).padStart(2, "0")}`;

    // Only consider salary changes within this financial year.
    const changes = salaryHistory
        .filter((record) => {
            if (!record.effectiveDate) return false;

            const effectiveDate = new Date(record.effectiveDate);

            return (
                !Number.isNaN(effectiveDate.getTime()) &&
                effectiveDate >= financialYear.startDate &&
                effectiveDate < financialYear.endDate
            );
        })
        .sort(
            (a, b) =>
                new Date(a.effectiveDate) - new Date(b.effectiveDate)
        );

    // Validate salary history.
    changes.forEach((change) => {
        if (
            !Number.isFinite(Number(change.previousSalary)) ||
            Number(change.previousSalary) < 0 ||
            !Number.isFinite(Number(change.newSalary)) ||
            Number(change.newSalary) < 0
        ) {
            throw new Error("Invalid salary history record.");
        }
    });

    // One salary revision per effective month.
    const effectiveMonths = new Set();

    changes.forEach((change) => {
        const effectiveDate = new Date(change.effectiveDate);

        const key =
            `${effectiveDate.getUTCFullYear()}-${effectiveDate.getUTCMonth()}`;

        if (effectiveMonths.has(key)) {
            throw new Error(
                "Multiple salary changes in the same month require manual review."
            );
        }

        effectiveMonths.add(key);
    });

    // First salary revision tells us the starting salary
    // before the first revision in this financial year.
    let monthlySalary = changes.length
        ? Number(changes[0].previousSalary)
        : salary;

    let changeIndex = 0;

    const monthlyBreakdown = [];

    // Reconstruct all 12 months.
    for (let i = 0; i < 12; i++) {
        const monthDate = new Date(
            Date.UTC(financialYear.startYear, 6 + i, 1)
        );

        while (changeIndex < changes.length) {
            const change = changes[changeIndex];
            const effectiveDate = new Date(change.effectiveDate);

            if (
                effectiveDate.getUTCFullYear() !== monthDate.getUTCFullYear() ||
                effectiveDate.getUTCMonth() !== monthDate.getUTCMonth()
            ) {
                break;
            }

            monthlySalary = Number(change.newSalary);
            changeIndex++;
        }

        monthlyBreakdown.push({
            month: MONTH_NAMES[monthDate.getUTCMonth()],
            monthNumber: monthDate.getUTCMonth() + 1,
            year: monthDate.getUTCFullYear(),
            monthKey:
                `${monthDate.getUTCFullYear()}-${String(
                    monthDate.getUTCMonth() + 1
                ).padStart(2, "0")}`,
            grossSalary: roundAmount(monthlySalary),
        });
    }

    // Calculate projected annual salary.
    const annualGrossSalary = roundAmount(
        monthlyBreakdown.reduce(
            (total, item) => total + item.grossSalary,
            0
        )
    );

    // Only salary income is considered in this version.
    const annualTax = calculateAnnualTax(
        annualGrossSalary,
        slabs
    );

    // Previous actual deductions.
    // Current month is excluded because we are calculating
    // the tax deduction for the current payroll.
    const previousDeductions = previousTaxDeductions.filter(
        (record) => record.month < currentMonthKey
    );

    // Validate deduction records.
    previousDeductions.forEach((record) => {
        if (
            !/^\d{4}-(0[1-9]|1[0-2])$/.test(record.month) ||
            !Number.isFinite(Number(record.taxDeducted)) ||
            Number(record.taxDeducted) < 0
        ) {
            throw new Error("Invalid previous tax deduction record.");
        }

        if (
            record.month < `${financialYear.startYear}-07` ||
            record.month >= `${financialYear.endYear}-07`
        ) {
            throw new Error(
                "Previous tax deduction is outside the current financial year."
            );
        }
    });

    const previousTaxPaid = roundAmount(
        previousDeductions.reduce(
            (total, record) => total + Number(record.taxDeducted),
            0
        )
    );

    // Current month onwards, including current month.
    const remainingMonths = monthlyBreakdown.filter(
        (item) => item.monthKey >= currentMonthKey
    ).length;

    const remainingTax = roundAmount(
        Math.max(0, annualTax - previousTaxPaid)
    );

    const excessTaxCredit = roundAmount(
        Math.max(0, previousTaxPaid - annualTax)
    );

    // Distribute remaining tax across remaining payroll months.
    const monthlyTax = remainingMonths > 0
        ? roundAmount(remainingTax / remainingMonths)
        : 0;

    const currentMonth = monthlyBreakdown.find(
        (item) => item.monthKey === currentMonthKey
    );

    // Previous months' tax deduction details.
    const currentMonthTax = monthlyTax;

    return {
        financialYear: financialYear.label,

        annualGrossSalary,
        annualTax,

        currentMonth: currentMonth
            ? {
                month: currentMonth.month,
                year: currentMonth.year,
                grossSalary: currentMonth.grossSalary,
                tax: currentMonthTax,
                netSalary: roundAmount(
                    currentMonth.grossSalary - currentMonthTax
                ),
            }
            : null,

        previousTaxPaid,
        remainingTax,
        remainingMonths,
        monthlyTax,

        excessTaxCredit,

        monthlyBreakdown,

        calculationDetails: {
            annualTax,
            previousTaxPaid,
            remainingTax,
            remainingMonths,
            currentMonthTax,
        },
    };
};


const result = calculateEmployeeSalaryTax({
    currentSalary: 150000,
    salaryHistory: [
        {
            effectiveDate: "2026-09-01",
            previousSalary: 100000,
            newSalary: 120000,
        },
        {
            effectiveDate: "2026-12-01",
            previousSalary: 120000,
            newSalary: 150000,
        },
    ],
    previousTaxDeductions: [
        { month: "2026-07", taxDeducted: 500 },
        { month: "2026-08", taxDeducted: 500 },
        { month: "2026-09", taxDeducted: 2700 },
        { month: "2026-10", taxDeducted: 2700 },
        { month: "2026-11", taxDeducted: 2700 },
    ],
    referenceDate: new Date("2026-12-02T12:00:00Z"),
});

console.log(result);
