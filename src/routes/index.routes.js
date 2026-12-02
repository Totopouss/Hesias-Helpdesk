import { Router } from "express";

const router = Router();

router.get("/", (req, res) =>  {
    res.render("home", {nom: "Thomas"});
});

export default router;