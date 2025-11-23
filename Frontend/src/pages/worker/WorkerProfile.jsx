import React, { useState, useEffect } from "react";
import API from "../../services/api";
import { QRCodeCanvas } from "qrcode.react";

export default function ProfileWorker({ user, setUser }) {
  const [editMode, setEditMode] = useState(false);
  const [local, setLocal] = useState(user || {});

  useEffect(() => setLocal(user || {}), [user]);

  const save = async () => {
    try {
      const res = await API.put("/worker/profile", local);
      setUser(res.data);
      setEditMode(false);
      alert("Profile updated");
    } catch (err) {
      alert("Update failed");
    }
  };

  return (
    <div>
      <h2 className="text-2xl mb-4">Profile</h2>
      <div className="grid grid-cols-2 gap-6">
        <div>
          <div className="mb-2">
            <strong>Name:</strong>
          </div>
          <input
            className="w-full border p-2 mb-2"
            value={local?.name || ""}
            onChange={(e) => setLocal({ ...local, name: e.target.value })}
            disabled={!editMode}
          />
          <div className="mb-2">
            <strong>Email:</strong>
          </div>
          <input
            className="w-full border p-2 mb-2"
            value={local?.email || ""}
            disabled
          />
          <div className="mb-2">
            <strong>Phone:</strong>
          </div>
          <input
            className="w-full border p-2 mb-2"
            value={local?.phone || ""}
            onChange={(e) => setLocal({ ...local, phone: e.target.value })}
            disabled={!editMode}
          />
          <div className="mb-2">
            <strong>Aadhar:</strong>
          </div>
          <input
            className="w-full border p-2 mb-2"
            value={local?.aadhar || ""}
            onChange={(e) => setLocal({ ...local, aadhar: e.target.value })}
            disabled={!editMode}
          />
          <div>
            <button
              onClick={() => (editMode ? save() : setEditMode(true))}
              className="bg-blue-600 text-white px-4 py-1 rounded"
            >
              {editMode ? "Save" : "Edit"}
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className="bg-gray-200 p-4 rounded mb-4">
            <QRCodeCanvas value={user?.healthId || "HID-UNKNOWN"} size={150} />
          </div>
          <div>
            Health ID: <strong>{user?.healthId}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
