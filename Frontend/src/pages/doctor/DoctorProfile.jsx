import React, { useState } from "react";
import API from "../../services/api";

export default function ProfileDoctor({ user, setUser }) {
  const [edit, setEdit] = useState(false);
  const [local, setLocal] = useState(user || {});
  React.useEffect(() => setLocal(user || {}), [user]);

  const save = async () => {
    try {
      const res = await API.put("/worker/profile", local); // backend shared update route; adjust if you have doctor-specific route
      setUser(res.data);
      setEdit(false);
      alert("Profile updated");
    } catch (err) {
      alert("Update failed");
    }
  };

  return (
    <div>
      <h2 className="text-2xl mb-4">Doctor Profile</h2>
      <input
        value={local?.name || ""}
        onChange={(e) => setLocal({ ...local, name: e.target.value })}
        disabled={!edit}
        className="w-full mb-2 p-2 border"
      />
      <input
        value={local?.email || ""}
        disabled
        className="w-full mb-2 p-2 border"
      />
      <button
        onClick={() => (edit ? save() : setEdit(true))}
        className="bg-blue-600 text-white px-4 py-1 rounded"
      >
        {edit ? "Save" : "Edit"}
      </button>
    </div>
  );
}
