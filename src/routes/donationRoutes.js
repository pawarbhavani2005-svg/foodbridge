const express = require("express");
const {
  claimDonation,
  createDonation,
  listMine,
  searchDonations,
  updateDonationStatus
} = require("../controllers/donationController");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();

router.use(authenticate);
router.get("/mine", listMine);
router.get("/", searchDonations);
router.post("/", requireRole("donor"), createDonation);
router.post("/:id/claim", requireRole("ngo"), claimDonation);
router.patch("/:id/status", updateDonationStatus);

module.exports = router;
