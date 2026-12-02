const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient= mbxGeocoding({ accessToken: mapToken });

//for all Listings
module.exports.index = async(req,res)=> {
    const op = req.query.search?.trim();
    const filter = op ? {
        $or: [
            { location: { $regex: op, $options: "i" } },
            { country: { $regex: op, $options: "i" } }
        ]
    } : {};
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = 9;
    const totalListings = await Listing.countDocuments(filter);
    const allListings = await Listing.find(filter)
        .skip((page - 1) * limit)
        .limit(limit);
    res.render("listings/index.ejs", {
        allListings,
        page,
        totalPages: Math.ceil(totalListings / limit),
        search: op || ""
    });
}

//new listing
module.exports.renderNewForm = (req,res)=>{
    res.render("./listings/new.ejs");
};

module.exports.showListing = async (req,res)=>{
    let {id}=req.params;
    const listing = await Listing.findById(id)
    .populate({path:"reviews", 
        populate: {
            path: "author",
        },
    })
    .populate("owner");
    if(!listing){
        req.flash("error","Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    const coordinates = listing.geometry?.coordinates;
    //if coordinates missing for old database
    if (!Array.isArray(coordinates) || coordinates.length !== 2 || !coordinates.every(Number.isFinite)) {
        const response = await geocodingClient.forwardGeocode({
            query: `${listing.location}, ${listing.country}`,
            limit: 1,
        }).send();
        if (response.body.features[0]) {
            listing.geometry = response.body.features[0].geometry;
            await listing.save();
        }
    }
    //
    res.render("./listings/show.ejs",{listing});
};

//Create new listing
module.exports.createListing = async (req,res)=>{
    // if(! req.body.listing){
    //     throw new ExpressError(400,"Send valid data for listing");
    // }
    let response = await geocodingClient
    .forwardGeocode({
        query: req.body.listing.location,
        limit: 1,
    })
    .send();

    console.log(response.body.features[0].geometry);

    let url = req.file.path;
    let filename = req.file.filename;
    const newListing = new Listing({
        ...req.body.listing,
        image: { url: req.body.listing.image }
    });
    newListing.owner = req.user._id;
    newListing.image = {url, filename};
    newListing.geometry = response.body.features[0].geometry;
    const savedListing = await newListing.save();
    //console.log(savedListing);
    req.flash("success","New Listing created!");//key->value
    res.redirect("/listings");
};

//Render Edit
module.exports.renderEditForm = async (req,res)=>{
    let {id}=req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error","Listing you requested fro does not exist!");
        res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl.replace("/upload","/upload/h_300,w_250");
    res.render("./listings/edit.ejs",{listing,originalImageUrl});
};

//Udpate Listings
module.exports.updateListing = async (req,res)=>{
    let {id}=req.params;
    // console.log(req.body.listing);
    // console.log({...req.body.listing});
    let listing = await Listing.findByIdAndUpdate(id, req.body.listing);
    if(typeof req.file!=="undefined"){
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }
    //console.log(op);
    req.flash("success","Listing Updated!");
    res.redirect(`/listings/${id}`);
};

//Delete Listings
module.exports.destroyListing = async (req,res)=>{
    let {id}=req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);//Now findByIdAndDelet will always call the post middleware before model in listing.js
    console.log(deletedListing);
    req.flash("success","Listing Deleted!");
    res.redirect("/listings");
};
