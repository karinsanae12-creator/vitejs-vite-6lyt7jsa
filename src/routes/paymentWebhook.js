// هذا الكود يعمل فقط إذا كان لديك خادم Node.js/Express
import express from "express";
const router = express.Router();

router.post("/cmi", (req, res) => {
  console.log("CMI Webhook received:", req.body);
  // هنا ستقومين بتحديث قاعدة البيانات برمجياً
  res.status(200).send("OK");
});

export default router;