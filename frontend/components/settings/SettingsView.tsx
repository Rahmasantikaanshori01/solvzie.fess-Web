"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  getPlatformSettings,
  updatePlatformSettings,
} from "@/lib/services/settings";
import type { PlatformSettings } from "@/lib/types/settings";

interface ValidationErrors {
  appName?: string;
  description?: string;
}

function validateSettings(values: PlatformSettings): ValidationErrors {
  const errors: ValidationErrors = {};
  const trimmedName = values.appName.trim();
  const trimmedDesc = values.description.trim();

  if (trimmedName.length === 0) {
    errors.appName = "Nama aplikasi wajib diisi.";
  } else if (trimmedName.length < 2) {
    errors.appName = "Nama aplikasi minimal 2 karakter.";
  } else if (trimmedName.length > 100) {
    errors.appName = "Nama aplikasi maksimal 100 karakter.";
  }

  if (trimmedDesc.length === 0) {
    errors.description = "Deskripsi aplikasi wajib diisi.";
  } else if (trimmedDesc.length > 255) {
    errors.description = "Deskripsi aplikasi maksimal 255 karakter.";
  }

  return errors;
}

function SettingsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat pengaturan platform"
      className="space-y-6"
    >
      <div className="admin-card p-5 pt-7 sm:p-6 sm:pt-8">
        <div className="mb-4 h-7 w-44 animate-pulse rounded-full bg-purple-100" />
        <div className="admin-card-dashed space-y-4 p-4 sm:p-5">
          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[30%_1fr] sm:gap-5">
            <div className="h-4 w-28 animate-pulse rounded bg-purple-50" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-purple-100" />
          </div>
          <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[30%_1fr] sm:gap-5">
            <div className="h-4 w-24 animate-pulse rounded bg-purple-50" />
            <div className="h-11 w-full animate-pulse rounded-xl bg-purple-100" />
          </div>
        </div>
      </div>

      <div className="admin-card p-5 pt-7 sm:p-6 sm:pt-8">
        <div className="mb-4 h-7 w-36 animate-pulse rounded-full bg-purple-100" />
        <div className="admin-card-dashed flex items-center justify-between p-4 sm:p-5">
          <div className="h-4 w-32 animate-pulse rounded bg-purple-50" />
          <div className="h-7 w-12 animate-pulse rounded-full bg-purple-100" />
        </div>
      </div>

      <div className="flex justify-center">
        <div className="h-12 w-64 animate-pulse rounded-full bg-purple-100" />
      </div>
    </div>
  );
}

export function SettingsView() {
  const [initialSettings, setInitialSettings] =
    useState<PlatformSettings | null>(null);
  const [form, setForm] = useState<PlatformSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {},
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      setIsLoading(true);
      setLoadError(null);
      setSaveError(null);
      setSaveSuccess(false);
      try {
        const data = await getPlatformSettings(controller.signal);
        if (!controller.signal.aborted) {
          setInitialSettings(data);
          setForm(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setLoadError(
            err instanceof Error
              ? err.message
              : "Gagal memuat pengaturan platform.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void load();
    return () => controller.abort();
  }, [reloadKey]);

  if (isLoading) {
    return <SettingsSkeleton />;
  }

  if (loadError) {
    return (
      <section aria-label="Pengaturan Platform" className="admin-card p-5 sm:p-6">
        <div
          role="alert"
          className="admin-card-dashed flex min-h-[240px] flex-col items-center justify-center px-4 py-10 text-center"
        >
          <p className="font-sans text-lg font-bold text-[var(--color-ink)]">
            Gagal memuat pengaturan platform
          </p>
          <p className="mt-1 max-w-md font-mono text-xs text-[var(--color-danger)] sm:text-sm">
            {loadError}
          </p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-4 inline-flex min-h-[40px] items-center justify-center rounded-full bg-gradient-to-r from-[var(--color-purple)] to-[var(--color-blue)] px-5 py-2 font-sans text-sm font-bold text-[var(--color-white)] shadow-[0_3px_0_rgba(14,74,94,0.35)] hover:opacity-95"
          >
            Coba lagi
          </button>
        </div>
      </section>
    );
  }

  if (!form) {
    return (
      <section aria-label="Pengaturan Platform" className="admin-card p-5 sm:p-6">
        <div className="admin-card-dashed flex min-h-[240px] flex-col items-center justify-center px-4 py-10 text-center">
          <p className="font-sans text-lg font-bold text-[var(--color-teal-dark)]">
            Pengaturan platform belum tersedia
          </p>
          <p className="mt-1 max-w-md font-mono text-xs text-[var(--color-muted)] sm:text-sm">
            Server tidak mengembalikan data pengaturan aplikasi saat ini.
          </p>
        </div>
      </section>
    );
  }

  const isDirty =
    initialSettings !== null &&
    (form.appName !== initialSettings.appName ||
      form.description !== initialSettings.description ||
      form.notificationsEnabled !== initialSettings.notificationsEnabled);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaveError(null);
    setSaveSuccess(false);

    const errors = validateSettings(form);
    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updatePlatformSettings(form);
      setInitialSettings(updated);
      setForm(updated);
      setSaveSuccess(true);
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : "Gagal menyimpan pengaturan platform.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-6">
      {/* General Settings Card */}
      <section className="admin-card relative p-5 pt-7 sm:p-6 sm:pt-8">
        <h2 className="admin-pill-title -mt-10 -rotate-3 bg-[var(--color-magenta)] px-4 py-1 text-sm sm:-mt-11 sm:text-base">
          General Settings
        </h2>

        <div className="admin-card-dashed mt-3 space-y-4 p-4 sm:p-5">
          <div>
            <label
              htmlFor="app-name"
              className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[30%_1fr] sm:gap-5"
            >
              <span className="font-mono text-xs font-bold text-[var(--color-ink)] sm:text-sm">
                Nama Aplikasi
              </span>
              <input
                id="app-name"
                type="text"
                value={form.appName}
                onChange={(e) => {
                  const value = e.target.value;
                  setForm((prev) => (prev ? { ...prev, appName: value } : prev));
                  setValidationErrors((prev) => ({ ...prev, appName: undefined }));
                  setSaveSuccess(false);
                }}
                aria-invalid={Boolean(validationErrors.appName)}
                aria-describedby={
                  validationErrors.appName ? "app-name-error" : undefined
                }
                className={[
                  "min-h-[46px] w-full rounded-xl border bg-[var(--color-white)] px-4 py-2.5 font-mono text-xs text-[var(--color-ink)] transition-colors focus:outline-none sm:text-sm",
                  validationErrors.appName
                    ? "border-[var(--color-danger)] focus:border-[var(--color-danger)]"
                    : "border-[#8FD3F0]/80 focus:border-[var(--color-purple)]",
                ].join(" ")}
              />
            </label>
            {validationErrors.appName && (
              <p
                id="app-name-error"
                role="alert"
                className="mt-1.5 font-mono text-xs text-[var(--color-danger)] sm:pl-[calc(30%+1.25rem)]"
              >
                {validationErrors.appName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="app-description"
              className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[30%_1fr] sm:gap-5"
            >
              <span className="font-mono text-xs font-bold text-[var(--color-ink)] sm:text-sm">
                Deskripsi
              </span>
              <input
                id="app-description"
                type="text"
                value={form.description}
                onChange={(e) => {
                  const value = e.target.value;
                  setForm((prev) =>
                    prev ? { ...prev, description: value } : prev,
                  );
                  setValidationErrors((prev) => ({
                    ...prev,
                    description: undefined,
                  }));
                  setSaveSuccess(false);
                }}
                aria-invalid={Boolean(validationErrors.description)}
                aria-describedby={
                  validationErrors.description
                    ? "app-description-error"
                    : undefined
                }
                className={[
                  "min-h-[46px] w-full rounded-xl border bg-[var(--color-white)] px-4 py-2.5 font-mono text-xs text-[var(--color-ink)] transition-colors focus:outline-none sm:text-sm",
                  validationErrors.description
                    ? "border-[var(--color-danger)] focus:border-[var(--color-danger)]"
                    : "border-[#8FD3F0]/80 focus:border-[var(--color-purple)]",
                ].join(" ")}
              />
            </label>
            {validationErrors.description && (
              <p
                id="app-description-error"
                role="alert"
                className="mt-1.5 font-mono text-xs text-[var(--color-danger)] sm:pl-[calc(30%+1.25rem)]"
              >
                {validationErrors.description}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Notification Card */}
      <section className="admin-card relative p-5 pt-7 sm:p-6 sm:pt-8">
        <h2 className="admin-pill-title -mt-10 -rotate-3 bg-[var(--color-purple)] px-4 py-1 text-sm sm:-mt-11 sm:text-base">
          Notification
        </h2>

        <div className="admin-card-dashed mt-3 flex items-center justify-between gap-4 p-4 sm:p-5">
          <div>
            <span className="font-mono text-xs font-bold text-[var(--color-ink)] sm:text-sm">
              Notifikasi Aktif
            </span>
            <p className="mt-0.5 font-mono text-xs text-[var(--color-muted)]">
              Aktifkan atau nonaktifkan notifikasi sistem untuk admin.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={form.notificationsEnabled}
            aria-label="Notifikasi Aktif"
            onClick={() => {
              setForm((prev) =>
                prev
                  ? {
                      ...prev,
                      notificationsEnabled: !prev.notificationsEnabled,
                    }
                  : prev,
              );
              setSaveSuccess(false);
            }}
            className={[
              "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ring-2 ring-[var(--color-purple)] ring-offset-1",
              form.notificationsEnabled
                ? "bg-[var(--color-purple)]"
                : "bg-[#8FD3F0]",
            ].join(" ")}
          >
            <span
              className={[
                "inline-block h-5 w-5 rounded-full bg-[var(--color-white)] shadow transition-transform",
                form.notificationsEnabled ? "translate-x-5" : "translate-x-0",
              ].join(" ")}
            />
          </button>
        </div>
      </section>

      {/* Save Feedback */}
      {saveError && (
        <div
          role="alert"
          className="mx-auto max-w-xl rounded-2xl border-2 border-[var(--color-danger)] bg-rose-50 px-4 py-3 text-center font-mono text-xs text-[var(--color-danger)] sm:text-sm"
        >
          {saveError}
        </div>
      )}

      {saveSuccess && (
        <div
          role="status"
          className="mx-auto max-w-xl rounded-2xl border-2 border-[var(--color-green)] bg-emerald-50 px-4 py-3 text-center font-mono text-xs font-bold text-[#047857] sm:text-sm"
        >
          Perubahan pengaturan platform berhasil disimpan.
        </div>
      )}

      {isDirty && !saveSuccess && (
        <p className="text-center font-mono text-xs text-[var(--color-yellow)]">
          Ada perubahan yang belum disimpan.
        </p>
      )}

      {/* Save Button */}
      <div className="flex justify-center pt-1">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex min-h-[46px] w-full -rotate-2 items-center justify-center rounded-full border-2 border-[var(--color-white)] bg-[var(--color-green)] px-8 py-2.5 font-sans text-sm font-bold text-[var(--color-teal-dark)] shadow-[0_5px_0_rgba(14,74,94,0.3)] transition-transform hover:-translate-y-0.5 hover:bg-[#10B981] hover:text-[var(--color-white)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[290px] sm:text-base"
        >
          {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </div>
    </form>
  );
}
