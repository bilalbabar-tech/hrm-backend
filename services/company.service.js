import Company from "../models/company.model.js"
import ErrorResponse from "../utils/errorResponse.js";

export const add = async (data, session) => {
    const companyFind = await Company.findOne({name: data?.name});
    if(companyFind){
        throw new ErrorResponse("This company already exist.", 419);
    }

    const company = new Company(data);
    await company.save({ session });
    return company
};

export const getCompanies = async (data, session) => {
    const companies = await Company.find();

    return companies
};