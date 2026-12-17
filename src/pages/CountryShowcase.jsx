import { useCallback, useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";

export default function CountryShowcase() {
  const [countries, setCountries] = useState([]);
  const [status, setStatus] = useState(null);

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

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight">Countries</h1>
      <p className="mt-2 text-muted-foreground">
        A showcase of countries from around the world.
      </p>

      {status && (
        <p
          className="mt-4 text-sm text-destructive"
          role="status"
        >
          {status.message}
        </p>
      )}

      {countries.length === 0 && !status ? (
        <p className="mt-8 text-sm text-muted-foreground">
          No countries to display yet.
        </p>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {countries.map((country) => (
            <Card key={country.id} className="overflow-hidden">
              <div className="flex h-64 items-center justify-center border-b bg-muted/50">
                {country.flag_url ? (
                  <img
                    src={country.flag_url}
                    alt={`${country.name} flag`}
                    className="h-full w-full object-fill"
                  />
                ) : (
                  <span className="text-sm text-muted-foreground">
                    No flag
                  </span>
                )}
              </div>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{country.name}</CardTitle>
                  {country.is_developed && (
                    <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                      Developed
                    </span>
                  )}
                </div>
                <CardDescription className="mt-2">
                  {country.continent}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
