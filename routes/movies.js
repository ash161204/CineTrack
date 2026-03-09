const admin = require('../middleware/admin');
const auth = require('../middleware/auth');
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const dbDebugger = require('debug')('app:db');
const { Movie , validateMovie: validate } = require('../models/movie');
const { Genre } = require('../models/genre');

router.get('/', async (req,res) => {

    try {
        const movies = await Movie.find().sort('name');
        res.send(movies);
    }

    catch(err){
        dbDebugger("Error", err.message);
    }
});

router.get('/:id', async (req,res) => {

    try{
        const movies = await Movie.findById(req.params.id);

        if(!movies) return res.status(404).send("The movie is not available");

        res.send(movies);
    }
    catch(err){
        dbDebugger("Error", err.message);
    }
});

router.post('/', auth , async (req,res) => {

    const { error } = validate(req.body);
    if(error) return res.status(400).send(error.details[0].message);

    const genre = await Genre.findById(req.body.genreId);
    if(!genre) return res.status(400).send("Invalid genre");

    try {
    let movie = new Movie
    ({ 
        title: req.body.title,
        genre: {
            _id: genre._id,
            name: genre.name
        },
        numberInStock: req.body.numberInStock,
        dailyRentalRate: req.body.dailyRentalRate
         });
    
    movie = await movie.save();
    res.send(movie);
  }
  catch (err) {
    dbDebugger(err.message);
    res.status(500).send('Internal server error');
  };
});


router.put('/:id', auth , async (req,res) => {

    const { error } = validate(req.body);
    if(error) return res.status(400).send(error.details[0].message);

    const genre = await Genre.findById(req.body.genreId);
    if(!genre) return res.status(400).send("Invalid genre");

    try{
         const movie = await Movie.findByIdAndUpdate(req.params.id,{
            title: req.body.title,
            genre: {
                genreId: genre._id,
                name: genre.name
            },
            numberInStock: req.body.numberInStock,
            dailyRentalRate: req.body.dailyRentalRate
        },{ new: true});

        if(!movie) return res.status(404).send("The movie is not available");

        res.send(movie);
    }

    catch(err){
        dbDebugger("Error", err.message);
    }
    
});

router.delete('/:id', [auth, admin] , async (req,res) => {

    try {

        const movie = await Movie.findByIdAndDelete(req.params.id);
    
        if(!movie) return res.status(404).send("The genre is not available");
    
        res.send(movie);
    }
    catch(err){
        dbDebugger("Error", err.message);
    }

});


module.exports = router;