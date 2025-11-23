import React from "react";

export default function NGOProfile({ user }) {
  if (!user) return <div className="p-4">Loading...</div>;
  return (
    <div>
      <h2 className="text-2xl mb-4">NGO Profile</h2>
      <div className="bg-white p-4 rounded shadow">
        <div><strong>Name:</strong> {user.name}</div>
        <div><strong>Email:</strong> {user.email}</div>
        <div><strong>Role:</strong> {user.role}</div>
      </div>
    </div>
  );
}


