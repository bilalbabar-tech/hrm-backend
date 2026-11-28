import Station from "../models/station.model.js"
import ErrorResponse from "../utils/errorResponse.js";

export const add = async (data, session) => {
    const StationFind = await Station.findOne({name: data?.name});
    if(StationFind){
        throw new ErrorResponse("This station already exist.", 419);
    }

    const station = new Station(data);
    await station.save({ session });
    return station
};

export const getStation = async (data, session) => {
    const stations = await Station.find();
    return stations
};

export const getStationByCompanyId = async (companyId, session) => {
    const stations = await Station.find({ company: companyId});
    return stations
};