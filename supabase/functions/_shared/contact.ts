export type ContactFields = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

export type ContactSubmission = ContactFields & {
  requestId: string;
  companyWebsite: string;
};

export type ContactValidation =
  | { ok: true; value: ContactFields }
  | { ok: false; message: string };

export function validateContactFields(input: unknown): ContactValidation {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, message: "Проверьте данные заявки." };
  }

  const record = input as Record<string, unknown>;
  const fields = ["name", "email", "message"] as const;
  if (fields.some((field) => typeof record[field] !== "string") ||
      (record.phone !== undefined && typeof record.phone !== "string")) {
    return { ok: false, message: "Заполните имя, email и сообщение." };
  }

  const value: ContactFields = {
    name: (record.name as string).trim(),
    email: (record.email as string).trim().toLowerCase(),
    phone: ((record.phone as string | undefined) ?? "").trim(),
    message: (record.message as string).trim(),
  };

  if (!value.name || value.name.length > 100 || Array.from(value.name).some((character) => character.charCodeAt(0) < 32)) {
    return { ok: false, message: "Укажите имя длиной до 100 символов." };
  }
  if (value.email.length > 255 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value.email)) {
    return { ok: false, message: "Укажите корректный email." };
  }
  if (!value.message || value.message.length > 1000 || value.message.includes("\0")) {
    return { ok: false, message: "Напишите сообщение длиной до 1000 символов." };
  }
  const phoneDigits = value.phone.replace(/\D/g, "");
  if (value.phone && (value.phone.length > 20 || !/^[+\d\s()-]+$/.test(value.phone) ||
      phoneDigits.length < 7 || phoneDigits.length > 15)) {
    return { ok: false, message: "Проверьте номер телефона или оставьте поле пустым." };
  }

  return { ok: true, value };
}

export function isRequestId(value: unknown): value is string {
  return typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}
