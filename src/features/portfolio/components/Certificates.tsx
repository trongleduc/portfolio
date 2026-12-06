"use client";

import { useState, type ChangeEvent } from "react";
import { Award, CalendarDays, Download, ExternalLink, FileText, Hash, Image as ImageIcon, Paperclip, X } from "lucide-react";
import { useAppContext } from "@/utils/providers";
import { supabase } from "@/lib/supabase";
import { pick, uploadToStorage } from "@/lib/format";
import type { Certificate } from "@/types/portfolio";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { SectionFrame, AddButton, EmptyWell, HATCH_PATTERN } from "@/components/ui/blueprint";
import { AdminForm, FormSection, Field, UploadButton, AdminActions, SaveCancel } from "@/components/ui/admin-form";
import { Overlay } from "@/components/ui/overlay";
import { Img } from "@/components/ui/img";
import { cn } from "@/lib/utils";

/*
 * Certificates: each one is a sheet of paper on the grid (a thumbnail of the uploaded
 * image, or a drawn certificate with a seal for PDFs and missing files). Opening a card
 * shows the file in a viewer: PDFs in an iframe, images full size. Admins add, edit,
 * hide and delete certificates and upload the PDF / image to Supabase Storage.
 */

const isPdf = (url?: string) => !!url && /\.pdf($|\?)/i.test(url);

/** "2025-06-01" -> "06.2025"; empty stays empty. */
const formatIssued = (d?: string) => (d ? new Date(d).toLocaleDateString("en-GB", { month: "2-digit", year: "numeric" }).replace(/\//g, ".") : "");

const EMPTY: Partial<Certificate> = {
  title: "", title_vi: "",
  issuer: "", issuer_vi: "",
  issue_date: "",
  credential_id: "", credential_url: "",
  file_url: "",
  description: "", description_vi: "",
  is_hidden: false,
};

export function Certificates({ initialCertificates }: { initialCertificates: Certificate[] }) {
  const { isAdmin, language, t } = useAppContext();
  const vi = language === "vi";
  const [items, setItems] = useState(initialCertificates);
  const [form, setForm] = useState<Partial<Certificate> | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [viewing, setViewing] = useState<Certificate | null>(null);

  const visible = isAdmin ? items : items.filter((c) => !c.is_hidden);

  const save = async () => {
    if (!form) return;
    if (!(form.title || "").trim()) return setError("Title is required.");
    setSaving(true);
    setError(null);
    const { id, ...rest } = form;
    const payload = { ...rest, issue_date: rest.issue_date || null, ...(!id && { display_order: items.length }) };
    const res = id ? await supabase.from("certificates").update(payload).eq("id", id).select() : await supabase.from("certificates").insert([payload]).select();
    setSaving(false);
    if (res.error || !res.data?.[0]) return setError(res.error?.message ?? "Save failed.");
    const row = res.data[0] as Certificate;
    setItems((list) => (id ? list.map((c) => (c.id === id ? row : c)) : [...list, row]));
    setForm(null);
  };

  const toggleHide = async (c: Certificate) => {
    const { data } = await supabase.from("certificates").update({ is_hidden: !c.is_hidden }).eq("id", c.id).select();
    if (data?.[0]) setItems((list) => list.map((x) => (x.id === c.id ? (data[0] as Certificate) : x)));
  };

  const remove = async () => {
    if (!confirmId) return;
    const { error: err } = await supabase.from("certificates").delete().eq("id", confirmId);
    if (!err) setItems((list) => list.filter((c) => c.id !== confirmId));
    setConfirmId(null);
  };

  return (
    <SectionFrame
      id="certificates"
      index="05"
      icon={Award}
      kicker={t.nav.certificates}
      title={t.sections.certificatesTitle}
      subtitle={t.sections.certificatesDesc}
      count={visible.length}
      action={isAdmin && <AddButton onClick={() => { setError(null); setForm({ ...EMPTY }); }}>{vi ? "Thêm" : "Add"}</AddButton>}
      overlays={
        <>
          <ConfirmModal isOpen={!!confirmId} title="Delete certificate" message="Remove this certificate?" confirmText="Delete" onConfirm={remove} onCancel={() => setConfirmId(null)} />
          {viewing && <CertificateViewer cert={viewing} onClose={() => setViewing(null)} />}
          {form && <CertificateForm form={form} setForm={setForm} onCancel={() => setForm(null)} onSave={save} saving={saving} error={error} setError={setError} />}
        </>
      }
    >
      {visible.length === 0 ? (
        <EmptyWell>{vi ? "Chưa có chứng chỉ." : "No certificates yet."}</EmptyWell>
      ) : (
        <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4", visible.length > 2 && "lg:grid-cols-3")}>
          {visible.map((c, i) => (
            <CertificateCard
              key={c.id}
              cert={c}
              number={i + 1}
              isAdmin={isAdmin}
              onOpen={() => setViewing(c)}
              onEdit={() => { setError(null); setForm({ ...c }); }}
              onDelete={() => setConfirmId(c.id)}
              onToggleHide={() => toggleHide(c)}
            />
          ))}
        </div>
      )}
    </SectionFrame>
  );
}

function CertificateCard({
  cert,
  number,
  isAdmin,
  onOpen,
  onEdit,
  onDelete,
  onToggleHide,
}: {
  cert: Certificate;
  number: number;
  isAdmin: boolean;
  onOpen: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleHide: () => void;
}) {
  const { language } = useAppContext();
  const vi = language === "vi";
  const title = pick(language, cert.title, cert.title_vi);
  const issuer = pick(language, cert.issuer, cert.issuer_vi);
  const desc = pick(language, cert.description, cert.description_vi);
  const issued = formatIssued(cert.issue_date);
  const hasFile = !!cert.file_url;

  return (
    <article className={cn("panel-raised group/admin relative flex min-w-0 flex-col gap-4 p-4 md:p-5", cert.is_hidden && "opacity-50 grayscale")}>
      {/* The paper: image thumbnail, or a drawn certificate */}
      <div className="well-recessed relative aspect-[1.414] overflow-hidden p-3">
        {hasFile && !isPdf(cert.file_url) ? (
          <Img src={cert.file_url!} alt="" loading="lazy" className="h-full w-full rounded-md object-cover object-top shadow-md transition-transform duration-500 group-hover/admin:scale-[1.03] motion-reduce:transition-none" />
        ) : (
          <PaperSketch title={title} issuer={issuer} />
        )}
        <span className="chip-raised absolute top-3 left-3 px-2 py-0.5 font-mono text-[10px] font-semibold text-muted-foreground">
          {hasFile ? (isPdf(cert.file_url) ? "PDF" : vi ? "Ảnh" : "Image") : vi ? "Chưa có tệp" : "No file yet"}
        </span>
      </div>

      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="kicker">
            {String(number).padStart(2, "0")}
            {issuer && ` · ${issuer}`}
          </span>
          <h3 className="font-display text-lg font-bold leading-snug tracking-tight text-foreground">
            <button
              type="button"
              onClick={onOpen}
              className="text-left after:absolute after:inset-0 after:z-0 after:rounded-[inherit] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-[hsl(var(--brand-accent))]"
            >
              {title}
            </button>
          </h3>
        </div>
        {isAdmin && <AdminActions className="relative z-10" isHidden={cert.is_hidden} onToggleHide={onToggleHide} onEdit={onEdit} onDelete={onDelete} />}
      </div>

      {desc && <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{desc}</p>}

      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11px] text-muted-foreground">
        {issued && (
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3 w-3" /> {issued}
          </span>
        )}
        {cert.credential_id && (
          <span className="inline-flex items-center gap-1.5">
            <Hash className="h-3 w-3" /> {cert.credential_id}
          </span>
        )}
        <span className="ml-auto inline-flex items-center gap-1.5 text-foreground/80">
          <FileText className="h-3 w-3" /> {vi ? "Xem" : "View"}
        </span>
      </div>
    </article>
  );
}

/** Drawn certificate for PDFs and missing files: border, title, seal and signature line. */
function PaperSketch({ title, issuer }: { title: string; issuer: string }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-2 rounded-md border border-border/70 bg-[hsl(var(--card))] px-6 text-center shadow-md" style={{ backgroundImage: HATCH_PATTERN }}>
      <span aria-hidden className="pointer-events-none absolute inset-2 rounded-[4px] border border-dashed border-[hsl(var(--brand-accent)/0.45)]" />
      <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-muted-foreground">Certificate</span>
      <span className="line-clamp-2 font-display text-base font-bold leading-tight text-foreground">{title}</span>
      {issuer && <span className="text-[11px] text-muted-foreground">{issuer}</span>}
      <span aria-hidden className="absolute right-5 bottom-4 flex h-10 w-10 items-center justify-center rounded-full bg-[hsl(var(--brand-accent))] text-[hsl(var(--on-accent))] shadow-[0_0_0_4px_hsl(var(--brand-accent)/0.25)]">
        <Award className="h-5 w-5" />
      </span>
      <span aria-hidden className="absolute bottom-6 left-6 h-px w-16 bg-muted-foreground/40" />
    </div>
  );
}

function CertificateViewer({ cert, onClose }: { cert: Certificate; onClose: () => void }) {
  const { language } = useAppContext();
  const vi = language === "vi";
  const title = pick(language, cert.title, cert.title_vi);
  const issuer = pick(language, cert.issuer, cert.issuer_vi);
  const desc = pick(language, cert.description, cert.description_vi);
  const url = cert.file_url;

  return (
    <Overlay placement="sheet" onClose={onClose} labelledBy="cert-title" zIndex={120}>
      <div className="sheet-panel animate-sheet-in flex h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl font-sans sm:h-[88dvh] sm:max-w-5xl sm:rounded-2xl">
        <header className="flex shrink-0 items-center gap-3 border-b border-border/60 px-4 py-3 sm:px-6 sm:py-4">
          <span className="tile-raised h-10 w-10 shrink-0 text-[hsl(var(--brand-ink))]">
            <Award className="h-4 w-4" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="kicker truncate">{[vi ? "Chứng chỉ" : "Certificate", issuer].filter(Boolean).join(" · ")}</span>
            <h2 id="cert-title" className="truncate font-display text-base font-bold text-foreground sm:text-lg">
              {title}
            </h2>
          </div>
          {url && (
            <a href={url} target="_blank" rel="noreferrer" download className="btn-raised hidden h-10 px-3.5 font-mono text-xs font-semibold sm:inline-flex">
              <Download className="h-3.5 w-3.5" /> {vi ? "Tải về" : "Download"}
            </a>
          )}
          {cert.credential_url && (
            <a href={cert.credential_url} target="_blank" rel="noreferrer" className="btn-raised btn-accent hidden h-10 px-3.5 font-mono text-xs font-semibold sm:inline-flex">
              <ExternalLink className="h-3.5 w-3.5" /> {vi ? "Xác minh" : "Verify"}
            </a>
          )}
          <button type="button" onClick={onClose} className="btn-raised h-10 w-10 shrink-0 rounded-full" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <div className="min-h-0 flex-1 bg-[hsl(var(--background)/0.5)] p-3 sm:p-4">
            {url ? (
              isPdf(url) ? (
                <iframe src={url} title={title} className="h-full w-full rounded-xl border border-border/60 bg-white" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Img src={url} alt={title} className="max-h-full max-w-full rounded-xl object-contain shadow-lg" />
                </div>
              )
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 p-6">
                <div className="aspect-[1.414] w-full max-w-md">
                  <PaperSketch title={title} issuer={issuer} />
                </div>
                <p className="font-mono text-xs text-muted-foreground">{vi ? "Bản scan của chứng chỉ sẽ sớm được tải lên." : "A scan of this certificate will be uploaded soon."}</p>
              </div>
            )}
          </div>
          {(desc || cert.issue_date || cert.credential_id) && (
            <aside className="flex shrink-0 flex-col gap-4 border-t border-border/60 p-5 lg:w-80 lg:border-t-0 lg:border-l">
              {desc && <p className="text-sm leading-relaxed text-muted-foreground">{desc}</p>}
              <dl className="flex flex-col gap-3 font-mono text-xs">
                {cert.issue_date && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">{vi ? "Ngày cấp" : "Issued"}</dt>
                    <dd className="text-foreground">{formatIssued(cert.issue_date)}</dd>
                  </div>
                )}
                {cert.credential_id && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">{vi ? "Mã" : "Credential"}</dt>
                    <dd className="truncate text-foreground">{cert.credential_id}</dd>
                  </div>
                )}
              </dl>
              {(url || cert.credential_url) && (
                <div className="mt-auto flex gap-2 sm:hidden [&>*]:flex-1">
                  {url && (
                    <a href={url} target="_blank" rel="noreferrer" className="btn-raised h-11 px-3 font-mono text-xs font-semibold">
                      <Download className="h-3.5 w-3.5" /> {vi ? "Tải về" : "Download"}
                    </a>
                  )}
                  {cert.credential_url && (
                    <a href={cert.credential_url} target="_blank" rel="noreferrer" className="btn-raised btn-accent h-11 px-3 font-mono text-xs font-semibold">
                      <ExternalLink className="h-3.5 w-3.5" /> {vi ? "Xác minh" : "Verify"}
                    </a>
                  )}
                </div>
              )}
            </aside>
          )}
        </div>
      </div>
    </Overlay>
  );
}

function CertificateForm({
  form,
  setForm,
  onCancel,
  onSave,
  saving,
  error,
  setError,
}: {
  form: Partial<Certificate>;
  setForm: (f: Partial<Certificate>) => void;
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  error: string | null;
  setError: (e: string | null) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const set = (key: keyof Certificate) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value });

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) return setError("File is larger than 15 MB.");
    setUploading(true);
    const url = await uploadToStorage("certificates", file);
    setUploading(false);
    if (!url) return setError("Upload failed.");
    setError(null);
    setForm({ ...form, file_url: url });
  };

  return (
    <AdminForm
      title={form.id ? "Edit certificate" : "Add certificate"}
      icon={Award}
      error={error}
      onClose={onCancel}
      actions={<SaveCancel onCancel={onCancel} onSave={onSave} saving={saving} saveLabel="Save certificate" />}
    >
      <FormSection index="01" title="Certificate (EN)" className="sm:grid-cols-2">
        <Field label="Title (EN) *">
          <input value={form.title || ""} onChange={set("title")} className="field-raised" placeholder="AWS Certified Cloud Practitioner" />
        </Field>
        <Field label="Issuer (EN)">
          <input value={form.issuer || ""} onChange={set("issuer")} className="field-raised" placeholder="FPT University" />
        </Field>
      </FormSection>
      <FormSection index="02" title="Certificate (VI)" className="sm:grid-cols-2">
        <Field label="Title (VI)">
          <input value={form.title_vi || ""} onChange={set("title_vi")} className="field-raised" />
        </Field>
        <Field label="Issuer (VI)">
          <input value={form.issuer_vi || ""} onChange={set("issuer_vi")} className="field-raised" placeholder="Đại học FPT" />
        </Field>
      </FormSection>
      <FormSection index="03" title="Details" className="sm:grid-cols-2">
        <Field label="Issue date">
          <input type="date" value={form.issue_date || ""} onChange={set("issue_date")} className="field-raised" />
        </Field>
        <Field label="Credential ID">
          <input value={form.credential_id || ""} onChange={set("credential_id")} className="field-raised" />
        </Field>
        <Field label="Verification URL" className="sm:col-span-2">
          <input value={form.credential_url || ""} onChange={set("credential_url")} className="field-raised" placeholder="https://…" />
        </Field>
        <Field label="Description (EN)" className="sm:col-span-2">
          <textarea rows={3} value={form.description || ""} onChange={set("description")} className="field-raised resize-y" />
        </Field>
        <Field label="Description (VI)" className="sm:col-span-2">
          <textarea rows={3} value={form.description_vi || ""} onChange={set("description_vi")} className="field-raised resize-y" />
        </Field>
      </FormSection>
      <FormSection index="04" title="File (PDF or image, max 15 MB)">
        <div className="flex flex-wrap items-center gap-3">
          <UploadButton accept="application/pdf,image/*" onChange={upload} uploading={uploading} icon={Paperclip}>
            {form.file_url ? "Replace file" : "Upload file"}
          </UploadButton>
          {form.file_url && (
            <>
              <a href={form.file_url} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-2 font-mono text-xs text-foreground underline-offset-4 hover:underline">
                {isPdf(form.file_url) ? <FileText className="h-4 w-4 shrink-0" /> : <ImageIcon className="h-4 w-4 shrink-0" />}
                <span className="truncate">{form.file_url.split("/").pop()}</span>
              </a>
              <button type="button" onClick={() => setForm({ ...form, file_url: "" })} className="btn-raised btn-danger h-9 w-9" aria-label="Remove file">
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
        {form.file_url && !isPdf(form.file_url) && (
          <Img src={form.file_url} alt="Certificate preview" className="max-h-56 w-auto self-start rounded-lg border border-border object-contain" />
        )}
      </FormSection>
    </AdminForm>
  );
}
