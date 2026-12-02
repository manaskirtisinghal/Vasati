const express = require("express");
const router = express.Router({ mergeParams: true }); //mergeParams taki id bhi review mein aaye->Preserve the req.params from parent route
const wrapAsync=require("../utils/wrapAsync.js");
const ExpressError=require("../utils/ExpressError.js");
const Review=require("../models/review.js");
const Listing=require("../models/listing.js");
const { validateReview,isLoggedIn, isReviewAuthor } = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");


//Reviews
//Post Route
router.post("/"
    ,isLoggedIn
    ,validateReview
    ,wrapAsync(reviewController.createReview));

///Delete Review Routes:If we delete a review
router.delete(
    "/:reviewId",
    isLoggedIn,
    isReviewAuthor,
    wrapAsync(reviewController.destroyReview));

module.exports=router;
