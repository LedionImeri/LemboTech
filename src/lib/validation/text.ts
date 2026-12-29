import { z } from "zod";

/** What a form gets back from its action, unless the action redirects. */
export type FormResult<Input> = {
  message?: string;
  fieldErrors?: { [Field in keyof Input]?: string[] };
  /** Shown instead of an error. */
  success?: string;
};

/** What a button gets back from its action. */
export type ActionResult = { ok: boolean; message: string };

const INVALID_CHARACTERS = "Teksti përmban shenja të palejuara.";

/** One line of text. Control characters are refused; PostgreSQL cannot store them all. */
export const textLine = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Lejohen më së shumti ${max} karaktere.`)
    .regex(/^\P{Cc}*$/u, INVALID_CHARACTERS);

/** Like `textLine`, but line breaks and tabs are fine. */
export const textBlock = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Lejohen më së shumti ${max} karaktere.`)
    .regex(/^[\P{Cc}\n\r\t]*$/u, INVALID_CHARACTERS);

export const personName = (label: string) => textLine(80).min(1, `Shkruaj ${label}.`);
