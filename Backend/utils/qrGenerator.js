const QRCode = require("qrcode");

// Generate QR code for worker's Health ID
const generateQRCode = async (healthId) => {
  try {
    const qrCodeData = await QRCode.toDataURL(healthId); // generates Base64 PNG
    return qrCodeData;
  } catch (error) {
    console.error("QR Code generation failed:", error);
    throw new Error("QR Code generation failed");
  }
};

module.exports = generateQRCode;
