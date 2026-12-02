const express = require("express");
const router = express.Router();
const wrapAsync=require("../utils/wrapAsync.js");
const Listing=require("../models/listing.js");
const {isLoggedIn} = require("../middleware.js");
const {isOwner} = require("../middleware.js");
const {validateListing} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer = require('multer');
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });


router.route("/")
.get(wrapAsync(listingController.index))
.post(
    isLoggedIn, 
    validateListing,
    upload.single("listing[image]"),
    wrapAsync(listingController.createListing)
);

router.get("/new",isLoggedIn,listingController.renderNewForm);

router.route("/:id")
.get(wrapAsync(listingController.showListing))
.patch(
    isLoggedIn
    ,isOwner
    ,upload.single("listing[image]") 
    ,validateListing
    ,wrapAsync(listingController.updateListing))
.delete(
    isLoggedIn
    ,isOwner
    ,wrapAsync(listingController.destroyListing)
);

//Index route
//router.get("/",wrapAsync(listingController.index));

//New Listing
// router.get("/new",isLoggedIn,listingController.renderNewForm);
// router.post("/",isLoggedIn, validateListing, 
// wrapAsync(listingController.createListing));

//Show Route
//router.get("/:id",wrapAsync(listingController.showListing));

//Edit
router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(listingController.renderEditForm));

//Update after edit inputted
// router.patch("/:id"
//     ,isLoggedIn
//     ,isOwner
//     ,validateListing, 
//     wrapAsync(listingController.updateListing));

//Delete Listing
// router.delete("/:id"
//     ,isLoggedIn
//     ,isOwner
//     ,wrapAsync(listingController.destroyListing));

module.exports = router;
