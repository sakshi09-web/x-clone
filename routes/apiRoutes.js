const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/appcontroller");

router.post("/auth/signup", ctrl.signup);
router.post("/auth/login", ctrl.login);
router.put("/users/onboarding", ctrl.onboarding);
router.get("/users/:handle", ctrl.getProfile);
router.post("/users/:id/follow", ctrl.toggleFollow);

router.get("/posts/feed", ctrl.getFeed);
router.post("/posts", ctrl.createPost);
router.delete("/posts/:id", ctrl.deletePost);
router.post("/posts/:id/reply", ctrl.replyPost);
router.post("/posts/:id/:action", ctrl.interactPost);

router.get("/search", ctrl.search);
router.get("/notifications", ctrl.getNotifications);

module.exports = router;
