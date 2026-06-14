const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");

const app = express();

app.use(cors());
app.use(express.json());

// DB
mongoose.connect(
    "mongodb://theechana:theechana30@ac-gz4bnhd-shard-00-00.0txu97z.mongodb.net:27017,ac-gz4bnhd-shard-00-01.0txu97z.mongodb.net:27017,ac-gz4bnhd-shard-00-02.0txu97z.mongodb.net:27017/TravelDatabase?ssl=true&replicaSet=atlas-lulsjh-shard-0&authSource=admin&appName=Travling"
)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

// ================= LISTING =================
const listingSchema = new mongoose.Schema({
    title: String,
    location: String,
    price: Number,
    rating: Number,
    image: String
});

const Listing = mongoose.model("Listing", listingSchema, "listing");

// ================= USER =================
const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String
});

const User = mongoose.model("User", userSchema, "users");

// ================= MESSAGE =================
const messageSchema = new mongoose.Schema({

    name: String,

    phone: String,

    email: String,

    message: String,

    created_at: {
        type: Date,
        default: Date.now
    }

});

const Message = mongoose.model("Message", messageSchema, "messages");

// ================= GET LISTINGS =================
app.get("/listings", async (req, res) => {
    try {
        const data = await Listing.find();
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: "Error" });
    }
});

// ================= ADD LISTING =================
app.post("/add-listing", async (req, res) => {

    try {

        const { title, location, price, rating, image } = req.body;

        await Listing.create({
            title,
            location,
            price,
            rating,
            image
        });

        res.status(201).json({
            message: "Destination Added Successfully"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Add Listing Error"
        });
    }
});

// ================= SIGNUP =================
app.post("/signup", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const exist = await User.findOne({ email });
        if (exist) return res.status(400).json({ message: "User exists" });

        const hash = await bcrypt.hash(password, 10);

        await User.create({ name, email, password: hash });

        res.status(201).json({ message: "Signup success" });

    } catch (err) {
        res.status(500).json({ message: "Signup error" });
    }
});

// ================= LOGIN =================
app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        res.json({
            message: "Login success",
            user: {
                name: user.name,
                email: user.email,
                user_id: user._id
            }
        });

    } catch (err) {
        res.status(500).json({ message: "Login error" });
    }
});

// ================= BOOKING =================
const bookingSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },

    listing_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Listing"
    },

    booked_at: {
        type: Date,
        default: Date.now
    }
});

const Booking = mongoose.model("Booking", bookingSchema, "bookings");

// ================= BOOK NOW =================
app.post("/bookings", async (req, res) => {

    try {

        const { user_id, listing_id } = req.body;

        // user check
        const user = await User.findById(user_id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // listing check
        const listing = await Listing.findById(listing_id);

        if (!listing) {
            return res.status(404).json({
                message: "Listing not found"
            });
        }

        // already booked check
        const exist = await Booking.findOne({
            user_id,
            listing_id
        });

        if (exist) {
            return res.status(400).json({
                message: "Already booked"
            });
        }

        // create booking
        await Booking.create({
            user_id,
            listing_id
        });

        res.status(201).json({
            message: "Booking successful"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Booking error"
        });
    }
});

// ================= SAVE MESSAGE =================
app.post("/messages", async (req, res) => {

    try {

        const { name, phone, email, message } = req.body;

        await Message.create({
            name,
            phone,
            email,
            message
        });

        res.status(201).json({
            message: "Message sent successfully"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Message error"
        });
    }
});

// ================= GET BOOKINGS =================
app.get("/all-bookings", async (req, res) => {

    try {

        const bookings = await Booking.find()
            .populate("user_id")
            .populate("listing_id");

        res.json(bookings);

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Booking fetch error"
        });
    }
});

// ================= GET MESSAGES =================
app.get("/all-messages", async (req, res) => {

    try {

        const messages = await Message.find();

        res.json(messages);

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Message fetch error"
        });
    }
});

// ================= DASHBOARD COUNT =================
app.get("/dashboard-count", async (req, res) => {

    try {

        const userCount = await User.countDocuments();

        const productCount = await Listing.countDocuments();

        res.json({
            userCount,
            productCount
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Dashboard Error"
        });

    }

});
app.get("/", (req, res) => {
    res.send("Travel API Working 🚀");
});
// ================= SERVER =================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
});