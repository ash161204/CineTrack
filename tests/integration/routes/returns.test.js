const request = require("supertest");
const { Rental } = require("../../../models/rental");
const { User } = require("../../../models/user");
const mongoose = require("mongoose");
const moment = require("moment");
const { Movie } = require("../../../models/movie");

describe("/api/returns", () => {
  let server;
  let rental;
  let token;
  let customerId;
  let movieId;
  let movie;

  const exec = async () => {
    return request(server)
      .post("/api/returns")
      .set("x-auth-token", token)
      .send({ customerId, movieId });
  };

  beforeEach(async () => {
    server = require("../../../index");
    token = new User().generateAuthToken();
    movieId = new mongoose.Types.ObjectId();
    customerId = new mongoose.Types.ObjectId();

    movie = new Movie({
      _id: movieId,
      title: "12345",
      dailyRentalRate: 2,
      genre: { name: "12345" },
      numberInStock: 10,
    });

    await movie.save();

    rental = new Rental({
      customer: {
        _id: customerId,
        name: "12345",
        phone: "1234567890",
      },
      movie: {
        _id: movieId,
        title: "12345",
        dailyRentalRate: 2,
      },
    });

    await rental.save();
  });

  afterEach(async () => {
    await Rental.deleteMany({});
    await Movie.deleteMany({});
    await server.close();
  });

  it("should return 401 if client is not logged in", async () => {
    token = "";
    const res = await exec();

    expect(res.status).toBe(401);
  });

  it("should return 400 if customerId is not provided", async () => {
    customerId = "";

    const res = await exec();

    expect(res.status).toBe(400);
  });

  it("should return 400 if movieId is not provided", async () => {
    movieId = "";

    const res = await exec();

    expect(res.status).toBe(400);
  });

  it("should return 404 if no return found for this customer/movie", async () => {
    await Rental.deleteMany({});

    const res = await exec();

    expect(res.status).toBe(404);
  });

  it("should return 400 if return is already processed", async () => {
    rental.dateReturned = new Date();
    await rental.save();

    const res = await exec();

    expect(res.status).toBe(400);
  });

  it("should return 200 if return processed successfully", async () => {
    const res = await exec();

    expect(res.status).toBe(200);
  });

  it("should set the returnDate if return processed successfully", async () => {
    await exec();

    const rentalIndb = await Rental.findById(rental._id);
    const diff = new Date() - rentalIndb.dateReturned;
    expect(diff).toBeLessThan(10 * 1000);
  });

  it("should return the rental fee if return processed successfully", async () => {
    rental.dateOut = moment().add(-7, "days").toDate();
    await rental.save();
    await exec();
    const rentalfees = await Rental.findById(rental._id);
    expect(rentalfees.rentalFee).toBe(14);
  });

  it("should increase the movie stock if return processed successfully", async () => {
    await exec();
    const res = await Movie.findById(movie._id);
    expect(res.numberInStock).toBe(movie.numberInStock + 1);
  });

  it("should return the rental in the body of the response", async () => {
    const res = await exec();

    expect(Object.keys(res.body)).toEqual(expect.arrayContaining(['dateOut','movie','customer','rentalFee','dateReturned']));
  });


});
