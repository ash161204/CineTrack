const request = require("supertest");
const { Genre } = require("../../../models/genre");
const { User } = require("../../../models/user");
const mongoose = require("mongoose");

let server;

describe("/api/genres", () => {
  beforeEach(() => {
    server = require("../../../index");
  });

  afterEach(async () => {
    await Genre.deleteMany({});
    await server.close();
  });

  describe("GET /", () => {
    it("should return all genres", async () => {
      await Genre.insertMany([{ name: "genre1" }, { name: "genre2" }]);

      const res = await request(server).get("/api/genres");

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(2);
      expect(res.body.some((g) => g.name === "genre1")).toBeTruthy();
      expect(res.body.some((g) => g.name === "genre2")).toBeTruthy();
    });
  });

  describe("GET /:id", () => {
    it("should return the genre of the given id", async () => {
      const genre = new Genre({ name: "genre" });
      await genre.save();

      const res = await request(server).get(`/api/genres/${genre._id}`);

      expect(res.status).toBe(200);
      expect(res.body._id).toBe(genre._id.toHexString());
      expect(res.body).toHaveProperty("name", genre.name);
    });

    it("should return the status 404 if the given id is not available", async () => {
      const res = await request(server).get(
        `/api/genres/${new mongoose.Types.ObjectId()}`
      );

      expect(res.status).toBe(404);
    });
  });

  describe("POST /", () => {
    // define the happy path , and then in each test, we change
    // one parameter that clearly alings woth the name of the
    // test

    let token;
    let payload = { name: "genre" };

    const exec = async () => {
      return await request(server)
        .post("/api/genres")
        .set("x-auth-token", token)
        .send(payload);
    };

    beforeEach(() => {
      token = new User().generateAuthToken();
    });

    it("should return 401 if client is not logged in", async () => {
      token = "";

      const res = await exec();

      expect(res.status).toBe(401);
    });

    it("should return status 400 as the  genre is less than 5 characters", async () => {
      payload = { name: "1234" };

      const res = await exec();

      expect(res.status).toBe(400);
    });

    it("should return status 400 as the  genre is greater than 50 characters", async () => {
      payload = { name: new Array(52).join("0") };

      const res = await request(server)
        .post("/api/genres")
        .set("x-auth-token", token)
        .send(payload);

      expect(res.status).toBe(400);
    });

    it("should save the genre if it is valid", async () => {
      await exec();

      const genre = await Genre.find({ name: "genre" });
      expect(genre).toBeTruthy();
    });

    it("should return the genre if it is valid", async () => {
      payload = { name: "genre" };

      const res = await exec();

      expect(res.body).toHaveProperty("name", "genre");
      expect(res.body).toHaveProperty("_id");
    });
  });

  describe("PUT /:id", () => {
    let token;
    let newName;
    let genre;
    let id;

    const exec = async () => {
      return request(server)
        .put("/api/genres/" + id)
        .set("x-auth-token", token)
        .send({ name: newName });
    };

    beforeEach(async () => {
      genre = new Genre({ name: "genre" });
      await genre.save();

      token = new User().generateAuthToken();
      id = genre._id;
      newName = "newName";
    });

    it("should return 401 if client is not logged in", async () => {
      token = "";

      const res = await exec();

      expect(res.status).toBe(401);
    });

    it("should return status 400 as the  genre is less than 5 characters", async () => {
      newName = "1234";

      const res = await exec();

      expect(res.status).toBe(400);
    });

    it("should return status 400 as the  genre is greater than 50 characters", async () => {
      newName = new Array(52).join("0");

      const res = await exec();

      expect(res.status).toBe(400);
    });

    it("should return 404 if id is invalid", async () => {
      id = 1;

      const res = await exec();

      expect(res.status).toBe(404);
    });

    it("should return status 404 if the  genre is not available", async () => {
      id = new mongoose.Types.ObjectId();

      const res = await exec();

      expect(res.status).toBe(404);
    });

    it("should update the genre if it is valid", async () => {
      const res = await exec();

      const updatedGenre = await Genre.findById(genre._id);

      expect(res.status).toBe(200);
      expect(updatedGenre.name).toBe(newName);
    });

    it("should return the updated genre if valid", async () => {
      const res = await exec();

      expect(res.body).toHaveProperty("name", newName);
      expect(res.body).toHaveProperty("_id", genre._id.toHexString());
    });
  });

  describe("DELETE /:id", () => {
    let token;
    let genre;
    let id;

    const exec = async () => {
      return request(server)
        .delete("/api/genres/" + id)
        .set("x-auth-token", token)
        .send();
    };

    beforeEach(async () => {
      genre = new Genre({ name: "genre" });
      await genre.save();

      token = new User({ isAdmin: true }).generateAuthToken();
      id = genre._id;
    });

    it("should return 401 if client is not logged in", async () => {
      token = "";

      const res = await exec();

      expect(res.status).toBe(401);
    });

    it("should return 403 if client is not admin", async () => {
      token = new User({ isAdmin: false }).generateAuthToken();

      const res = await exec();

      expect(res.status).toBe(403);
    });

    it("should return 404 if id is invalid", async () => {
      id = 1;
      const res = await exec();

      expect(res.status).toBe(404);
    });

    it("should return status 404 if the  genre is not available", async () => {
      id = new mongoose.Types.ObjectId();

      const res = await exec();

      expect(res.status).toBe(404);
    });

    it("should delete the genre if valid", async () => {
      await exec();
      const res = await Genre.findById(id);
      expect(res).toBeNull();
    });

    it("should return the deleted genre if valid", async () => {
      const res = await exec();
      expect(res.body).toHaveProperty("name", genre.name);
      expect(res.body).toHaveProperty("_id", genre._id.toHexString());
    });
  });
});
