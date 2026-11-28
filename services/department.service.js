import Department from "../models/department.model.js"
import ErrorResponse from "../utils/errorResponse.js";

export const add = async (data, session) => {
    const departmentFind = await Department.findOne({name: data?.name});
    if(departmentFind){
        throw new ErrorResponse("This department already exist.", 419);
    }

    const department = new Department(data);
    await department.save({ session });
    return department
};

export const getDepartment = async (data, session) => {
    const departments = await Department.find();

    return departments
};

export const getDepartmentByStation = async (stationId, session) => {
    const departments = await Department.find({ station: stationId });
    return departments
};