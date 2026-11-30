import { test } from "node:test";
import assert from "node:assert/strict";
import { acceptsAbsenceDocument, validateAbsenceDocument } from "./absence-documents";

test("somente atestado oferece envio de foto", () => {
  assert.equal(acceptsAbsenceDocument("atestado"), true);
  for (const reason of ["folga", "feriado", "licenca", "falta_justificada", "outro"]) {
    assert.equal(acceptsAbsenceDocument(reason), false);
  }
});
test("aceita fotos e rejeita outros arquivos ou fotos maiores que 10 MB", () => {
  for (const type of ["image/jpeg", "image/png", "image/webp"]) {
    assert.doesNotThrow(() => validateAbsenceDocument({ type, size: 10 * 1024 * 1024 }));
  }
  assert.throws(() => validateAbsenceDocument({ type: "application/pdf", size: 100 }));
  assert.throws(() => validateAbsenceDocument({ type: "image/jpeg", size: 10 * 1024 * 1024 + 1 }));
  assert.throws(() => validateAbsenceDocument({ type: "image/jpeg", size: 0 }));
});
