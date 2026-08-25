require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");

const dns = require("dns");
dns.setServers(["8.8.8.8"]);

const app = express();

app.use(cors());
app.use(express.json());

const User = require("./models/User");
const Result = require("./models/Result");

mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.log("MongoDB error:", err));

/* SIGNUP */
app.post("/signup", async (req, res) => {

    console.log("\n/signup hit");
    console.log("BODY:", req.body);

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.password, salt);

        req.body.password = hashedPassword;

        const user = new User(req.body);
        await user.save();

        res.send("Signup successful");

    } catch (err) {
        console.log(err);
        res.send("Error in signup");
    }

});


/* LOGIN */
app.post("/login", async (req, res) => {

    console.log("\n/login hit");
    console.log("BODY:", req.body);

    try {
        const { userId, password } = req.body;

        const user = await User.findOne({ userId });

        if (user && await bcrypt.compare(password, user.password)) {

            res.json({
                message: "Login success",
                role: user.role
            });

        } else {
            res.json({
                message: "Wrong ID or Password"
            });
        }

    } catch (err) {
        console.log(err);
        res.send("Error in login");
    }

});


/* ADD + UPDATE */
app.post("/addResult", async (req, res) => {

    console.log("\n/addResult hit");
    console.log("BODY:", req.body);

    try {

        let d = req.body;

        // total calculation
        let total =
            Number(d.bengali) +
            Number(d.english) +
            Number(d.math) +
            Number(d.history) +
            Number(d.geography) +
            Number(d.biology) +
            Number(d.physics);

        // pass/fail
        let status = "Pass";

        if (
            d.bengali < 33 ||
            d.english < 33 ||
            d.math < 33 ||
            d.history < 33 ||
            d.geography < 33 ||
            d.biology < 33 ||
            d.physics < 33
        ) {
            status = "Fail";
        }

        // clean object
        let newData = {
            name: d.name,
            regno: d.regno,

            bengali: d.bengali,
            english: d.english,
            math: d.math,
            history: d.history,
            geography: d.geography,
            biology: d.biology,
            physics: d.physics,

            total: total,
            status: status
        };

        // update or insert
        await Result.findOneAndUpdate(
            { regno: d.regno },
            newData,
            { upsert: true, returnDocument: "after" }
        );

        res.send("Result Saved Successfully");

    } catch (err) {
        console.log("Result error:", err);
        res.status(500).send("Error saving result");
    }

});


/* GET ALL RESULTS */
app.get("/results", async (req, res) => {

    console.log("\n/results hit");

    try {
        let data = await Result.find();
        res.json(data);

    } catch (err) {
        console.log(err);
        res.status(500).send("Error getting results");
    }

});


app.listen(5000, () => {
    console.log("Server running on port 5000");
});


