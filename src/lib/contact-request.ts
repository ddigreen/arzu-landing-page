import type { ContactFields } from "../../supabase/functions/_shared/contact.ts";

type InvokeResult = { data: unknown; error: unknown };
type InvokeContact = (body: object, signal: AbortSignal) => Promise<InvokeResult>;

export class ContactRequestError extends Error {
  constructor(message = "Не удалось отправить заявку. Данные сохранены — попробуйте ещё раз или свяжитесь с нами по телефону.") {
    super(message);
  }
}

export async function sendContactRequest(
  fields: ContactFields,
  requestId: string,
  companyWebsite: string,
  invoke: InvokeContact,
): Promise<void> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 35_000);
  try {
    const { data, error } = await invoke({ ...fields, requestId, companyWebsite }, controller.signal);
    if (error || !data || typeof data !== "object" ||
        !("accepted" in data) || data.accepted !== true ||
        !("requestId" in data) || data.requestId !== requestId) {
      let rateLimited = false;
      if (error && typeof error === "object" && "context" in error && error.context instanceof Response) {
        rateLimited = error.context.status === 429;
      }
      throw new ContactRequestError(rateLimited
        ? "Слишком много заявок. Данные сохранены — повторите позже или позвоните нам."
        : undefined);
    }
  } catch (error) {
    if (error instanceof ContactRequestError) throw error;
    throw new ContactRequestError();
  } finally {
    clearTimeout(timeout);
  }
}
