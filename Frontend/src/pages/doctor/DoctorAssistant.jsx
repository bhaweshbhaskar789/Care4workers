import React from "react";
import API from "../../services/api";

export default function DoctorAssistant({ currentHealthId }) {
  const [message, setMessage] = React.useState("");
  const [responses, setResponses] = React.useState([]);
  const [manualId, setManualId] = React.useState("");

  React.useEffect(() => {
    const id = currentHealthId || manualId;
    if (!id) return;
    (async () => {
      try {
        const res = await API.get(`/health/${id}/health`);
        setResponses(res.data.assistantChats || []);
      } catch (e) {
        // ignore
      }
    })();
  }, [currentHealthId, manualId]);

  const send = async () => {
    const id = currentHealthId || manualId;
    if (!id || !message) return;
    try {
      const res = await API.post(`/health/${id}/chat`, { message });
      const history = res.data.history || [];
      setResponses(history);
      setMessage("");
    } catch (e) {
      alert("Assistant failed");
    }
  };

  return (
    <div className="bg-white rounded shadow p-4">
      <div className="text-sm text-gray-500 mb-2">AI Assistant</div>
      {!currentHealthId && (
        <div className="mb-2 flex items-center gap-2">
          <input value={manualId} onChange={(e)=>setManualId(e.target.value)} placeholder="Enter Health ID" className="p-2 border rounded" />
        </div>
      )}
      <div className="h-64 overflow-auto border rounded p-3 bg-gray-50">
        {responses.map((m, i) => (
          <div key={i} className={`mb-2 ${m.role === "ai" ? "text-green-700" : "text-gray-800"}`}>
            <span className="font-semibold mr-2">{m.role === "ai" ? "AI:" : "You:"}</span>
            <span className="whitespace-pre-wrap">{m.text}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Ask about patient..." className="flex-1 p-2 border rounded" />
        <button onClick={send} className="bg-indigo-600 text-white px-3 py-1 rounded">Send</button>
      </div>
    </div>
  );
}


