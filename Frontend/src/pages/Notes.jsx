import { useEffect, useState } from "react";
import { apiService } from "../utils/api";

function Notes() {
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    apiService
      .progress("guest")
      .then((res) => setNotes(res.data.notes || []))
      .catch(() => setNotes([]));
  }, []);

  return (
    <section className="glass-card rounded-3xl p-5">
      <h2 className="mb-4 text-2xl">Saved Notes / History</h2>
      <div className="space-y-3">
        {notes.length ? (
          notes.map((entry) => (
            <article key={entry.id} className="rounded-2xl border border-white/10 bg-black/20 p-3">
              <p className="text-sm text-white/70">{new Date(entry.at).toLocaleString()}</p>
              <p className="mt-2 whitespace-pre-wrap">{entry.note}</p>
            </article>
          ))
        ) : (
          <p className="text-white/70">No notes saved yet. Save one from chat actions.</p>
        )}
      </div>
    </section>
  );
}

export default Notes;
