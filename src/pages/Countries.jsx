import { useCallback, useEffect, useRef, useState } from "react";
import * as Switch from "@radix-ui/react-switch";

const CONTINENTS = [
  "Africa",
  "Antarctica",
  "Asia",
  "Europe",
  "North America",
  "Oceania",
  "South America",
];

export default function Countries() {
  const [countries, setCountries] = useState([]);
  const [name, setName] = useState("");
  const [continent, setContinent] = useState("Asia");
  const [isDeveloped, setIsDeveloped] = useState(false);
  const [flagFile, setFlagFile] = useState(null);
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const loadCountries = useCallback(async () => {
    try {
      const res = await fetch("/api/countries");
      if (!res.ok) {
        setStatus({ type: "error", message: "Failed to load countries." });
        return;
      }
      setCountries(await res.json());
    } catch {
      setStatus({
        type: "error",
        message: "Could not reach the server. Is the backend running?",
      });
    }
  }, []);

  useEffect(() => {
    loadCountries();
  }, [loadCountries]);

  function resetForm() {
    setName("");
    setContinent("Asia");
    setIsDeveloped(false);
    setFlagFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setStatus({ type: "error", message: "Country name is required." });
      return;
    }

    const formData = new FormData();
    formData.append("name", trimmed);
    formData.append("continent", continent);
    formData.append("is_developed", String(isDeveloped));
    if (flagFile) {
      formData.append("flag", flagFile);
    }

    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/countries", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.error || "Failed to add country.",
        });
        return;
      }
      setStatus({ type: "success", message: `Added country "${data.name}".` });
      resetForm();
      await loadCountries();
    } catch {
      setStatus({
        type: "error",
        message: "Could not reach the server. Is the backend running?",
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    setStatus(null);
    try {
      const res = await fetch(`/api/countries/${id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 204) {
        setStatus({ type: "error", message: "Failed to delete country." });
        return;
      }
      await loadCountries();
    } catch {
      setStatus({
        type: "error",
        message: "Could not reach the server. Is the backend running?",
      });
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Countries</h1>
      <p className="mt-2 text-muted-foreground">
        Add and manage countries in the database.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-4 rounded-lg border bg-card p-6 text-card-foreground shadow-xs"
      >
        <div>
          <label htmlFor="name" className="text-sm font-medium">
            Name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. China"
            className="mt-1.5 block w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-hidden focus:ring-2 focus:ring-ring"
          />
        </div>

        <div>
          <label htmlFor="continent" className="text-sm font-medium">
            Continent
          </label>
          <select
            id="continent"
            value={continent}
            onChange={(event) => setContinent(event.target.value)}
            className="mt-1.5 block w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-hidden focus:ring-2 focus:ring-ring"
          >
            {CONTINENTS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <label htmlFor="is-developed" className="text-sm font-medium">
              Developed country
            </label>
            <p className="text-sm text-muted-foreground">
              Is this a developed country?
            </p>
          </div>
          <Switch.Root
            id="is-developed"
            checked={isDeveloped}
            onCheckedChange={setIsDeveloped}
            className="relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent bg-muted transition-colors data-[state=checked]:bg-primary"
          >
            <Switch.Thumb className="block h-5 w-5 translate-x-0 rounded-full bg-background shadow-xs ring-0 transition-transform data-[state=checked]:translate-x-5" />
          </Switch.Root>
        </div>

        <div>
          <label htmlFor="flag" className="text-sm font-medium">
            Flag
          </label>
          <input
            id="flag"
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(event) => setFlagFile(event.target.files?.[0] ?? null)}
            className="mt-1.5 block w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-hidden focus:ring-2 focus:ring-ring file:mr-3 file:rounded file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-sm file:font-medium"
          />
        </div>

        {status && (
          <p
            className={`text-sm ${
              status.type === "success" ? "text-primary" : "text-destructive"
            }`}
            role="status"
          >
            {status.message}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-10 items-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {submitting ? "Adding…" : "Add Country"}
        </button>
      </form>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">All countries</h2>
        {countries.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            No countries yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y rounded-lg border bg-card text-card-foreground shadow-xs">
            {countries.map((country) => (
              <li
                key={country.id}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  {country.flag_url ? (
                    <img
                      src={country.flag_url}
                      alt={`${country.name} flag`}
                      className="h-6 w-9 rounded-sm border object-cover"
                    />
                  ) : (
                    <span className="flex h-6 w-9 items-center justify-center rounded-sm border text-xs text-muted-foreground">
                      —
                    </span>
                  )}
                  <div>
                    <p className="text-sm font-medium">{country.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {country.continent}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {country.is_developed && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      Developed
                    </span>
                  )}
                  <button
                    onClick={() => handleDelete(country.id)}
                    className="inline-flex h-8 items-center rounded-md border border-destructive px-3 text-xs font-medium text-destructive transition-colors hover:bg-destructive hover:text-destructive-foreground"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
