import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

type Student = {
  name: string;
  class: number;
  rollNumber: number;
};

type SearchResponse = {
  query: string;
  count: number;
  results: Student[];
};

const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined) ?? "http://localhost:4000";

function highlightMatch(text: string, query: string) {
  const q = query.trim();
  if (q.length < 1) return text;

  const lowerText = text.toLowerCase();
  const lowerQuery = q.toLowerCase();
  const idx = lowerText.indexOf(lowerQuery);
  if (idx === -1) return text;

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + q.length);
  const after = text.slice(idx + q.length);

  return (
    <>
      {before}
      <mark>{match}</mark>
      {after}
    </>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Student | null>(null);
  const [open, setOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  const trimmed = query.trim();
  const canSearch = trimmed.length >= 3;

  const helperText = useMemo(() => {
    if (!trimmed) return "Type a student name to search.";
    if (!canSearch) return "Keep typing… search starts after 3 characters.";
    return "Showing up to 5 matches.";
  }, [trimmed, canSearch]);

  useEffect(() => {
    setError(null);
    if (!canSearch) {
      abortRef.current?.abort();
      abortRef.current = null;
      setLoading(false);
      setResults([]);
      return;
    }

    const handle = window.setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        setLoading(true);
        const url = new URL("/api/students/search", API_BASE);
        url.searchParams.set("q", trimmed);

        const res = await fetch(url.toString(), { signal: controller.signal });
        if (!res.ok) throw new Error("Bad response");
        const data = (await res.json()) as SearchResponse;
        setResults(Array.isArray(data.results) ? data.results : []);
        setOpen(true);
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return;
        setError("Search failed. Is the backend running on port 4000?");
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => window.clearTimeout(handle);
  }, [API_BASE, canSearch, trimmed]);

  function onSelect(s: Student) {
    setSelected(s);
    setQuery(s.name);
    setOpen(false);
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1 className="title">Student Search</h1>
          <p className="subtitle">Lazy-loaded search + dropdown results</p>
        </div>
        <div className="badge">React SPA + REST API</div>
      </header>

      <main className="grid">
        <section className="card">
          <h2 className="cardTitle">Search</h2>

          <div className="searchWrap">
            <label className="label" htmlFor="student-search">
              Student name
            </label>
            <input
              id="student-search"
              className="input"
              value={query}
              placeholder='Try "Singh" or "Kaur"'
              onChange={(e) => {
                setQuery(e.target.value);
                setSelected(null);
              }}
              onFocus={() => {
                if (results.length > 0) setOpen(true);
              }}
              onBlur={() => {
                window.setTimeout(() => setOpen(false), 120);
              }}
              autoComplete="off"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={open && results.length > 0}
              aria-controls="student-results"
            />

            <div className="metaRow" aria-live="polite">
              <span className="helper">{helperText}</span>
              <span className="status">
                {loading ? "Searching…" : error ? "Error" : canSearch ? `${results.length} found` : ""}
              </span>
            </div>

            {open && results.length > 0 && (
              <ul className="dropdown" id="student-results" role="listbox">
                {results.map((s) => (
                  <li key={s.rollNumber}>
                    <button
                      type="button"
                      className="option"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => onSelect(s)}
                      role="option"
                    >
                      <div className="optionName">{highlightMatch(s.name, trimmed)}</div>
                      <div className="optionMeta">
                        Class {s.class} · Roll {s.rollNumber}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {error && <div className="error">{error}</div>}
        </section>

        <section className="card">
          <h2 className="cardTitle">Selected student</h2>

          {!selected ? (
            <div className="empty">
              Select a student from the dropdown to view details.
            </div>
          ) : (
            <dl className="details">
              <div>
                <dt>Name</dt>
                <dd>{selected.name}</dd>
              </div>
              <div>
                <dt>Class</dt>
                <dd>{selected.class}</dd>
              </div>
              <div>
                <dt>Roll Number</dt>
                <dd>{selected.rollNumber}</dd>
              </div>
            </dl>
          )}
        </section>
      </main>

      <footer className="footer">
        Backend endpoint: <code className="code">GET /api/students/search?q=...</code>
      </footer>
    </div>
  );
}
