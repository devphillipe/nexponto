export const ABSENCE_DOCUMENT_BUCKET = "absence-documents";
export const MAX_DOCUMENT_SIZE = 10 * 1024 * 1024;
export const DOCUMENT_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function acceptsAbsenceDocument(reason: string) {
  return reason === "atestado";
}

export function validateAbsenceDocument(file: { type: string; size: number }) {
  if (!DOCUMENT_TYPES.includes(file.type)) throw new Error("Selecione uma foto JPG, PNG ou WebP.");
  if (file.size > MAX_DOCUMENT_SIZE) throw new Error("A foto deve ter no máximo 10 MB.");
  if (file.size === 0) throw new Error("A foto está vazia. Selecione outro arquivo.");
}
