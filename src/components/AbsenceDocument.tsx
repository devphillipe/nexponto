import { useEffect, useState } from "react";
import { ImagePlus, Paperclip } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ABSENCE_DOCUMENT_BUCKET, validateAbsenceDocument } from "@/lib/absence-documents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export async function uploadAbsenceDocument(tenantId: string, file: File | null) {
  if (!file) return null;
  validateAbsenceDocument(file);
  const path = `${tenantId}/${crypto.randomUUID()}`;
  const { error } = await supabase.storage
    .from(ABSENCE_DOCUMENT_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw new Error("Não foi possível enviar a foto. Tente novamente.");
  return path;
}

export async function discardAbsenceDocument(path: string | null) {
  if (path) await supabase.storage.from(ABSENCE_DOCUMENT_BUCKET).remove([path]);
}

export function AbsencePhotoField({
  id,
  file,
  onChange,
  disabled,
}: {
  id: string;
  file: File | null;
  onChange: (file: File | null) => void;
  disabled: boolean;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="flex items-center gap-2">
        <ImagePlus className="h-4 w-4" /> Foto do atestado (opcional)
      </Label>
      <Input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={disabled}
        className="h-auto min-h-11 py-2 text-sm"
        onChange={(event) => {
          const selected = event.target.files?.[0] ?? null;
          if (selected) {
            try {
              validateAbsenceDocument(selected);
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "Foto inválida.");
              event.target.value = "";
              onChange(null);
              return;
            }
          }
          onChange(selected);
        }}
      />
      <p className="text-xs text-muted-foreground">JPG, PNG ou WebP · Até 10 MB</p>
      {preview && (
        <img
          src={preview}
          alt="Foto do atestado selecionada"
          className="max-h-40 w-full rounded-lg border border-border object-contain"
        />
      )}
    </div>
  );
}

export function AbsenceDocumentButton({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  async function load() {
    setUrl(null);
    setError(false);
    setLoading(true);
    try {
      const { data, error: signError } = await supabase.storage
        .from(ABSENCE_DOCUMENT_BUCKET)
        .createSignedUrl(path, 300);
      if (signError || !data?.signedUrl) throw new Error();
      setUrl(data.signedUrl);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-11 w-11 shrink-0"
        aria-label="Ver atestado"
        title="Ver atestado"
        onClick={() => {
          setOpen(true);
          void load();
        }}
      >
        <Paperclip className="h-4 w-4" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Atestado Médico</DialogTitle>
            <DialogDescription>Documento anexado ao abono.</DialogDescription>
          </DialogHeader>
          {loading && (
            <p role="status" className="text-sm text-muted-foreground">
              Carregando foto...
            </p>
          )}
          {error ? (
            <div className="space-y-3">
              <p role="alert" className="text-sm text-destructive">
                Não foi possível abrir o atestado.
              </p>
              <Button variant="outline" onClick={() => void load()}>
                Tentar novamente
              </Button>
            </div>
          ) : (
            url && (
              <img
                src={url}
                alt="Atestado médico anexado"
                onError={() => setError(true)}
                className="max-h-[65dvh] w-full object-contain"
              />
            )
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
