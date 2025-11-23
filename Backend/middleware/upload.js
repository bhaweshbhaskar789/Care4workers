const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Dynamic destination function
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let folder = "uploads/";

    // Prefer URL category param if present (via middleware use); fallback to body.type
    const categoryFromUrl = req.params?.category;
    if (categoryFromUrl === "tests" || req.body.type === "report") folder += "reports/";
    else if (categoryFromUrl === "prescriptions" || req.body.type === "prescription") folder += "prescriptions/";
    else if (categoryFromUrl === "vaccinations" || req.body.type === "vaccination") folder += "vaccinations/";
    else if (req.body.type === "profile") folder += "profile_pics/";
    else folder += "others/";

    // Create folder if it doesn’t exist
    fs.mkdirSync(folder, { recursive: true });

    cb(null, folder);
  },
  filename: function (req, file, cb) {
    cb(
      null,
      Date.now() + "-" + file.originalname.replace(/\s+/g, "_")
    );
  },
});

// File filter (only images + PDFs)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb("Error: Only images (jpg, png) or PDFs allowed!");
  }
};

const upload = multer({ storage, fileFilter });

// Create multiple file upload middleware
const uploadMultiple = multer({ 
  storage, 
  fileFilter,
  limits: { 
    fileSize: 10 * 1024 * 1024, // 10MB limit per file
    files: 10 // Maximum 10 files per upload
  }
});

module.exports = { upload, uploadMultiple };
