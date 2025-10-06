const router = require("express").Router();
const {createEvent} = require("../controllers/eventController");

router.post("/createEvent",createEvent)

module.exports = router 

