const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { savedRedirectURL } = require("../middleware.js");
const userController = require("../controllers/users.js");

router.route("/signup")
.get(userController.renderSignupForm)
.post(wrapAsync(userController.signup));

router.route("/login")
.get(userController.renderLoginForm)
.post(
    savedRedirectURL,
    passport.authenticate("local",{
        failureRedirect: '/login',
        failureFlash:true
    }), 
    userController.login
);


// router.get("/signup",userController.renderSignupForm);

// router.post("/signup", wrapAsync(userController.signup));

// router.get("/login",userController.renderLoginForm);

// router.post("/login",
//     savedRedirectURL,
//     passport.authenticate("local",{
//         failureRedirect: '/login',
//         failureFlash:true
//     }), 
//     userController.login
// );

router.get("/logout",userController.logout);

//Now after one signUp bydeafault login should be their so implement that also

module.exports=router;

// const bcrypt = require("bcrypt");
// const User = require("./models/user");

// async function authenticate(username, password) {

//     // Step 1: Retrieve all users
//     const users = await User.find();

//     // Step 2: Create an array of usernames
//     const usernames = users.map(user => user.username);

//     // Step 3: Check whether username exists
//     if (!usernames.includes(username)) {
//         return "User not found";
//     }

//     // Step 4: Retrieve the particular user
//     const user = users.find(u => u.username === username);

//     // Step 5: Compare entered password with stored hash
//     const isMatch = await bcrypt.compare(
//         password,
//         user.password
//     );

//     // Step 6: Authenticate
//     if (isMatch) {
//         return "Login successful";
//     } else {
//         return "Invalid password";
//     }
// }
//Now if a user clicked new listings and we asked him to log in first then he should be redirected to new listing page not all listings page by default as website should be easy to use
