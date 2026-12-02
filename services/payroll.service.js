import { calculateSalaryTax, getSupportedTaxYears } from "pk-tax";
import ErrorResponse from "../utils/errorResponse.js";

export const calculateTax = async (data) => {
    const { salary, taxYear } = data;

    if (
        salary === undefined ||
        !Number.isFinite(Number(salary)) ||
        Number(salary) <= 0
    ) {
        throw new ErrorResponse(
            "Please provide a valid monthly salary.",
            400
        );
    }

    if (!getSupportedTaxYears().includes(taxYear)) {
        throw new ErrorResponse(
            "Unsupported tax year.",
            400
        );
    }

    const result = calculateSalaryTax({
        monthlySalary: Number(salary),
        taxYear,
    });

    return {
        taxYear: result.taxYear,
        annualSalary: result.grossIncome,
        annualTax: result.annualTax,
        monthlyTax: result.monthlyTax,
        annualNetSalary: result.annualNetIncome,
        netMonthlySalary: result.monthlyNetIncome,
        effectiveTaxRate: result.effectiveTaxRate * 100,
        marginalTaxRate: result.marginalTaxRate * 100,
        slab: result.slab,
    };
};