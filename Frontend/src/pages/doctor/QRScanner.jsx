// import React from "react";
// import QrReader from "react-qr-reader";
// import API from "../../services/api";

// export default function QRScannerDoctor({ onData }) {
//   const handleScan = async (data) => {
//     if (data) {
//       // data is healthId or encoded string
//       try {
//         const id = data?.text || data; // depending on lib result
//         const res = await API.get(`/doctor/records/${id}`);
//         // res.data: { worker, records }
//         onData(
//           res.data.records
//             ? { ...res.data.records, worker: res.data.worker }
//             : null
//         );
//       } catch (err) {
//         alert("Failed to fetch worker data");
//       }
//     }
//   };

//   const handleError = (err) => console.error(err);

//   return (
//     <div>
//       <h2 className="text-2xl mb-4">QR Scanner</h2>
//       <div style={{ width: 320 }}>
//         <QrReader
//           onError={handleError}
//           onScan={handleScan}
//           style={{ width: "100%" }}
//         />
//       </div>
//       <p className="mt-2 text-sm text-gray-500">
//         Point camera to worker's QR code
//       </p>
//     </div>
//   );
// }

import React, { useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";

export default function QRScanner({ onScan }) {
  const scannerRef = useRef(null);
  const regionId = "html5qr-reader";

  useEffect(() => {
    const config = { fps: 10, qrbox: { width: 250, height: 250 } };
    const html5Qr = new Html5Qrcode(regionId);

    html5Qr
      .start(
        { facingMode: "environment" },
        config,
        (decodedText) => {
          // pass result to parent or API
          if (onScan) onScan(decodedText);
          // optionally stop after first successful scan:
          html5Qr.stop().catch(() => {});
        },
        (errorMessage) => {
          // ignore scan failures
        }
      )
      .catch((err) => {
        console.error("QR start failed", err);
      });

    scannerRef.current = html5Qr;
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, [onScan]);

  return <div id={regionId} style={{ width: 300, height: 300 }} />;
}
