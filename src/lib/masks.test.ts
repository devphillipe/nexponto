import { test } from "node:test";
import assert from "node:assert/strict";
import { dateBrToIso, isValidDateBr } from "./masks";

test("aceita a admissão 11/11/2026 digitada com ou sem máscara", () => {
  assert.equal(isValidDateBr("11112026"), true);
  assert.equal(isValidDateBr("11/11/2026"), true);
});

test("converte a admissão para a data ISO sem alterar o dia escolhido", () => {
  assert.equal(dateBrToIso("11112026"), "2026-11-11");
  assert.equal(dateBrToIso("11/11/2026"), "2026-11-11");
});

test("continua rejeitando datas incompletas ou inexistentes", () => {
  assert.equal(isValidDateBr("1111202"), false);
  assert.equal(isValidDateBr("31022026"), false);
});
