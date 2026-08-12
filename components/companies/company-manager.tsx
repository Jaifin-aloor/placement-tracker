"use client";

import { FormEvent, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import type { Company } from "@/types/company";

type CompanyFormValues = {
  name: string;
  industry: string;
  website: string;
  notes: string;
};

const emptyForm: CompanyFormValues = {
  name: "",
  industry: "",
  website: "",
  notes: "",
};

function toPayload(values: CompanyFormValues) {
  return {
    name: values.name,
    industry: values.industry || undefined,
    website: values.website || undefined,
    notes: values.notes || undefined,
  };
}

export function CompanyManager() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [form, setForm] = useState<CompanyFormValues>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function fetchCompanies(searchTerm = "") {
    const params = new URLSearchParams();

    if (searchTerm.trim()) {
      params.set("search", searchTerm.trim());
    }

    const response = await fetch(`/api/companies?${params.toString()}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load companies.");
    }

    return data.data as Company[];
  }

  async function loadCompanies(searchTerm = "") {
    setLoading(true);
    setError("");

    try {
      setCompanies(await fetchCompanies(searchTerm));
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    void fetchCompanies()
      .then((data) => {
        if (active) {
          setCompanies(data);
          setLoading(false);
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Something went wrong. Please try again.",
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function updateForm(field: keyof CompanyFormValues, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function startEditing(company: Company) {
    setEditingId(company.id);
    setForm({
      name: company.name,
      industry: company.industry ?? "",
      website: company.website ?? "",
      notes: company.notes ?? "",
    });
    setError("");
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(
        editingId ? `/api/companies/${editingId}` : "/api/companies",
        {
          method: editingId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(toPayload(form)),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to save company.");
        return;
      }

      cancelEditing();
      await loadCompanies(search);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setError("");

    try {
      const response = await fetch(`/api/companies/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.message || "Unable to delete company.");
        return;
      }

      if (editingId === id) {
        cancelEditing();
      }

      await loadCompanies(search);
    } catch {
      setError("Something went wrong. Please try again.");
    }
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void loadCompanies(search);
  }

  return (
    <div className="space-y-8">
      <form className="space-y-4 rounded-lg border p-4" onSubmit={handleSubmit}>
        <h2 className="text-lg font-semibold">
          {editingId ? "Edit company" : "Add company"}
        </h2>

        <div>
          <label htmlFor="company-name">Name</label>
          <input
            id="company-name"
            value={form.name}
            onChange={(event) => updateForm("name", event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="company-industry">Industry</label>
          <input
            id="company-industry"
            value={form.industry}
            onChange={(event) => updateForm("industry", event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="company-website">Website</label>
          <input
            id="company-website"
            type="url"
            value={form.website}
            onChange={(event) => updateForm("website", event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="company-notes">Notes</label>
          <textarea
            id="company-notes"
            value={form.notes}
            onChange={(event) => updateForm("notes", event.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={submitting}>
            {submitting
              ? "Saving..."
              : editingId
                ? "Save changes"
                : "Create company"}
          </Button>

          {editingId && (
            <Button type="button" variant="outline" onClick={cancelEditing}>
              Cancel
            </Button>
          )}
        </div>
      </form>

      <form className="flex gap-2" onSubmit={handleSearch}>
        <label className="sr-only" htmlFor="company-search">
          Search companies
        </label>
        <input
          id="company-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search companies"
        />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      {error && <p role="alert">{error}</p>}

      {loading ? (
        <p>Loading companies...</p>
      ) : companies.length === 0 ? (
        <p>No companies found.</p>
      ) : (
        <ul className="space-y-3">
          {companies.map((company) => (
            <li className="rounded-lg border p-4" key={company.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-semibold">{company.name}</h2>
                  {company.industry && <p>{company.industry}</p>}
                  {company.website && (
                    <a href={company.website} rel="noreferrer" target="_blank">
                      {company.website}
                    </a>
                  )}
                  {company.notes && <p>{company.notes}</p>}
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => startEditing(company)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => handleDelete(company.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
