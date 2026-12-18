import { useCallback, useEffect, useRef, useState } from "react";
import { UploadIcon } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import dayjs from "dayjs";
export default function AddUser() {
  const [username, setUsername] = useState("");
  const [gender, setGender] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [hometown, setHometown] = useState("");
  const [countryId, setCountryId] = useState("");
  const [countries, setCountries] = useState([]);
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef(null);

  const loadUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/users");
      if (!res.ok) {
        setStatus({ type: "error", message: "Failed to load users." });
        return;
      }
      setUsers(await res.json());
    } catch {
      setStatus({
        type: "error",
        message: "Could not reach the server. Is the backend running?",
      });
    }
  }, []);

  const loadCountries = useCallback(async () => {
    try {
      const res = await fetch("/api/countries");
      if (res.ok) {
        setCountries(await res.json());
      }
    } catch {
      // Country list is optional; the form still works without it.
    }
  }, []);

  useEffect(() => {
    loadUsers();
    loadCountries();
  }, [loadUsers, loadCountries]);

  async function handleBatchImport(event) {
    const file = event.target.files?.[0];
    // Reset so selecting the same file again still triggers a change.
    event.target.value = "";
    if (!file) return;

    let items;
    try {
      const parsed = JSON.parse(await file.text());
      items = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      setStatus({
        type: "error",
        message: "Import failed: file must be valid JSON (an array of users).",
      });
      return;
    }

    if (items.length === 0) {
      setStatus({ type: "error", message: "Import failed: no users found." });
      return;
    }

    setImporting(true);
    setStatus(null);
    let imported = 0;
    const failures = [];

    for (const [index, item] of items.entries()) {
      const username = typeof item?.username === "string" ? item.username.trim() : "";
      if (!username) {
        failures.push(`#${index + 1}: missing username`);
        continue;
      }
      try {
        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username,
            gender: item.gender || null,
            birth_month: item.birth_month || null,
            hometown: item.hometown?.toString().trim() || null,
            country_id: item.country_id != null ? Number(item.country_id) : null,
          }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          failures.push(`${username}: ${data.error || "failed"}`);
        } else {
          imported += 1;
        }
      } catch {
        failures.push(`${username}: network error`);
      }
    }

    setImporting(false);
    await loadUsers();

    if (failures.length > 0) {
      const preview = failures.slice(0, 3).join("; ");
      const more = failures.length > 3 ? ` (+${failures.length - 3} more)` : "";
      setStatus({
        type: "error",
        message: `Imported ${imported} of ${items.length} users. ${preview}${more}`,
      });
    } else {
      setStatus({ type: "success", message: `Imported ${imported} users.` });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = username.trim();
    if (!trimmed) {
      setStatus({ type: "error", message: "Username is required." });
      return;
    }

    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: trimmed,
          gender: gender || null,
          birth_month: birthMonth ? `${dayjs(birthMonth).year()}-${dayjs(birthMonth).month() + 1}` : null,
          hometown: hometown.trim() || null,
          country_id: countryId ? Number(countryId) : null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus({
          type: "error",
          message: data.error || "Failed to add user.",
        });
        return;
      }
      setStatus({ type: "success", message: `Added user "${data.username}".` });
      setUsername("");
      setGender("");
      setBirthMonth("");
      setHometown("");
      setCountryId("");
      await loadUsers();
    } catch {
      setStatus({
        type: "error",
        message: "Could not reach the server. Is the backend running?",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Add User</h1>
      <p className="mt-2 text-muted-foreground">
        Create a new user in the database.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-lg border bg-card p-6 text-card-foreground shadow-xs"
      >
        <label htmlFor="username" className="text-sm font-medium">
          Username
        </label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="e.g. alice"
          className="mt-1.5 block w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-hidden focus:ring-2 focus:ring-ring"
        />

        <label htmlFor="gender" className="mt-4 block text-sm font-medium">
          Gender
        </label>
        <select
          id="gender"
          value={gender}
          onChange={(event) => setGender(event.target.value)}
          className="mt-1.5 block w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-hidden focus:ring-2 focus:ring-ring"
        >
          <option value="">Not specified</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>

        <label htmlFor="birth-month" className="mt-4 block text-sm font-medium">
          Birth month
        </label>
        {/* <input
          id="birth-month"
          type="month"
          value={birthMonth}
          onChange={(event) => setBirthMonth(event.target.value)}
          className="mt-1.5 block w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-hidden focus:ring-2 focus:ring-ring"
        /> */}
        <DatePicker
          value={birthMonth}
          onChange={setBirthMonth}
          placeholder="Pick a date"
        />

        <label htmlFor="hometown" className="mt-4 block text-sm font-medium">
          Hometown
        </label>
        <input
          id="hometown"
          type="text"
          value={hometown}
          onChange={(event) => setHometown(event.target.value)}
          placeholder="e.g. Hangzhou"
          className="mt-1.5 block w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-hidden focus:ring-2 focus:ring-ring"
        />

        <label htmlFor="country" className="mt-4 block text-sm font-medium">
          Country
        </label>
        <select
          id="country"
          value={countryId}
          onChange={(event) => setCountryId(event.target.value)}
          className="mt-1.5 block w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-hidden focus:ring-2 focus:ring-ring"
        >
          <option value="">No country</option>
          {countries.map((country) => (
            <option key={country.id} value={country.id}>
              {country.name}
            </option>
          ))}
        </select>

        {status && (
          <p
            className={`mt-4 text-sm ${
              status.type === "success" ? "text-primary" : "text-destructive"
            }`}
            role="status"
          >
            {status.message}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-10 items-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {submitting ? "Adding…" : "Add User"}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={handleBatchImport}
          />
          <button
            type="button"
            disabled={importing}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-10 items-center gap-2 rounded-md border px-6 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
          >
            <UploadIcon className="size-4" />
            {importing ? "Importing…" : "Batch Import Users"}
          </button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Batch import accepts a JSON file containing an array of user objects
          (e.g.{" "}
          <code className="rounded bg-muted px-1 py-0.5">
            {'[{"username": "alice", "gender": "female"}]'}
          </code>
          ).
        </p>
      </form>

      <div className="mt-8">
        <h2 className="text-lg font-semibold">Users</h2>
        {users.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No users yet.</p>
        ) : (
          <ul className="mt-4 divide-y rounded-lg border bg-card text-card-foreground shadow-xs">
            {users.map((user) => (
              <li
                key={user.id}
                className="flex items-center justify-between px-4 py-3"
              >
                <span className="text-sm font-medium">
                  {user.username}
                  {user.gender && (
                    <span className="ml-2 text-xs capitalize text-muted-foreground">
                      {user.gender}
                    </span>
                  )}
                  {user.birth_month && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      {user.birth_month}
                    </span>
                  )}
                  {user.hometown && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      {user.hometown}
                    </span>
                  )}
                  {user.country && (
                    <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      {user.country.name}
                    </span>
                  )}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(user.created_at).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
