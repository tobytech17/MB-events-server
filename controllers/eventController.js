const EVENT = require("../models/Event");
const USER = require("../models/User");
const cloudinary = require("cloudinary").v2;
const fs = require("fs");

const createEvent = async (req, res) => {
    console.log("Incoming create event request");
    const {date, title,timeStart,timeEnd,location,online,description,category,tags,free,regularEnabled,regular, vip,vipEnabled,hostedBy} = req.body
    console.log(req.body);
    try {
        if (!title || !date || !timeStart || !timeEnd || !description || !category || !tags || !hostedBy) {
           return res.status(400).json({message :  "Missing required fields"}) 
        }
        //if event is not online, location is required
        if ( online === false && !location) {
            return res.status(400).json({ message : "Location is required"})
        }
        //if event is not free, check pricing
        if (!free) {
           if (regularEnabled && (regular === undefined || regular < 0)) {
            return res.status(400).json({ message : "Regular price is required"})
           }
           if (vipEnabled && (vip === undefined || vip < 0)) {
            return res.status(400).json({message : "Vip price is required"})
           }
        }

        //upload photo to cloudinary
        let photoUrl = ""
        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {folder : "events"});
            photoUrl = result.secure.url;
            fs.unlinkSync(req.file.path)         
        }else{
            return res.status(400).json({ message : "Event Photo is required"})
        }
        //;Create Event
        const newEvent = new EVENT({
            photo : photoUrl,
            title,
            date,
            timeStart,
            timeEnd,
            location,
            online,
            description,
            category,
            tags,
            free,
            regular,
            regularEnabled,
            vip,
            vipEnabled,
            hostedBy
        })
        await newEvent.save()
    } catch (error) {
        console.error("Error creating an event",  error)
        res.status(500).json({ message : "server error"})
    }
}

module.exports = {createEvent}