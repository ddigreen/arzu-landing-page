import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Send, Phone, Mail, MapPin } from "lucide-react";
import { contact } from "@/config/contact";
import { ui, useLocale } from "@/lib/locale";
import { ContactRequestError, sendContactRequest } from "@/lib/contact-request";
import { validateContactFields } from "../../supabase/functions/_shared/contact.ts";

const formCopy = {
  ru: {
    eyebrow: "Связаться с нами",
    heading: "Обратная связь",
    description: "Есть вопросы о продукции или хотите стать партнёром? Заполните форму, и мы свяжемся с вами.",
    website: "Сайт компании",
    name: "Имя",
    namePlaceholder: "Ваше имя",
    email: "Email",
    phone: "Телефон",
    message: "Сообщение",
    messagePlaceholder: "Опишите ваш вопрос или предложение...",
    sending: "Отправка...",
    submit: "Отправить заявку",
    withoutJavaScript: "Для отправки формы включите JavaScript или позвоните нам: ",
    address: "Адрес",
    wholesale: "Для оптовых покупателей",
    wholesaleDescription: "Специальные условия для дистрибьюторов, сетей и HoReCa. Свяжитесь с нами для получения прайс-листа.",
    error: "Ошибка",
    accepted: "Заявка принята",
    acceptedDescription: "Ответим по указанному email или телефону.",
    acceptedStatus: "Заявка принята. Ответим по указанному email или телефону.",
    notSent: "Заявка не отправлена",
    sendFailed: "Не удалось отправить заявку. Данные сохранены — попробуйте ещё раз или свяжитесь с нами по телефону.",
    rateLimited: "Слишком много заявок. Данные сохранены — повторите позже или позвоните нам.",
    validationFailed: "Проверьте данные заявки.",
    draftReady: "Ассортимент добавлен в сообщение. Проверьте заявку и укажите ваши контакты.",
    draftPending: "Новый черновик готов. Вы уже редактировали сообщение — выберите, как добавить ассортимент.",
    draftAppend: "Добавить к сообщению", draftReplace: "Заменить сообщение", draftCancel: "Оставить мой текст",
    draftTooLong: "Сообщение длиннее 1000 символов. Сократите текст перед добавлением ассортимента.",
  },
  kk: {
    eyebrow: "Бізбен байланысыңыз",
    heading: "Кері байланыс",
    description: "Өнімдер туралы сұрағыңыз бар ма, әлде серіктес болғыңыз келе ме? Нысанды толтырыңыз, біз сізбен хабарласамыз.",
    website: "Компанияның сайты",
    name: "Аты-жөніңіз",
    namePlaceholder: "Аты-жөніңізді жазыңыз",
    email: "Электрондық пошта",
    phone: "Телефон",
    message: "Хабарлама",
    messagePlaceholder: "Сұрағыңызды немесе ұсынысыңызды жазыңыз...",
    sending: "Жіберілуде...",
    submit: "Өтінім жіберу",
    withoutJavaScript: "Нысанды жіберу үшін JavaScript қосыңыз немесе бізге қоңырау шалыңыз: ",
    address: "Мекенжай",
    wholesale: "Көтерме сатып алушыларға",
    wholesaleDescription: "Дистрибьюторларға, сауда желілеріне және қонақүй-мейрамхана бизнесіне арналған арнайы шарттар. Бағалар тізімін алу үшін бізбен байланысыңыз.",
    error: "Қате",
    accepted: "Өтінім қабылданды",
    acceptedDescription: "Көрсетілген электрондық пошта немесе телефон арқылы жауап береміз.",
    acceptedStatus: "Өтінім қабылданды. Көрсетілген электрондық пошта немесе телефон арқылы жауап береміз.",
    notSent: "Өтінім жіберілмеді",
    sendFailed: "Өтінімді жіберу мүмкін болмады. Енгізілген деректер сақталды — қайта көріңіз немесе бізге қоңырау шалыңыз.",
    rateLimited: "Өтінім тым көп жіберілді. Енгізілген деректер сақталды — кейінірек қайталаңыз немесе бізге қоңырау шалыңыз.",
    validationFailed: "Өтінімдегі деректерді тексеріңіз.",
    draftReady: "Ассортимент хабарламаға қосылды. Өтінімді тексеріп, байланыс деректерін жазыңыз.",
    draftPending: "Жаңа хабарлама дайын. Мәтінді өңдеген екенсіз — ассортиментті қалай қосу керегін таңдаңыз.",
    draftAppend: "Хабарламаға қосу", draftReplace: "Хабарламаны ауыстыру", draftCancel: "Мәтінімді қалдыру",
    draftTooLong: "Хабарлама 1000 таңбадан асты. Ассортиментті қоспас бұрын мәтінді қысқартыңыз.",
  },
} as const;

const kazakhValidationMessages: Record<string, string> = {
  "Проверьте данные заявки.": "Өтінімдегі деректерді тексеріңіз.",
  "Заполните имя, email и сообщение.": "Аты-жөніңізді, электрондық поштаңызды және хабарламаңызды толтырыңыз.",
  "Укажите имя длиной до 100 символов.": "Аты-жөніңізді 100 таңбадан асырмай жазыңыз.",
  "Укажите корректный email.": "Дұрыс электрондық пошта мекенжайын көрсетіңіз.",
  "Напишите сообщение длиной до 1000 символов.": "Хабарламаңызды 1000 таңбадан асырмай жазыңыз.",
  "Проверьте номер телефона или оставьте поле пустым.": "Телефон нөмірін тексеріңіз немесе бұл өрісті бос қалдырыңыз.",
};

export type PreparedContactMessage = { id: number; text: string };

const ContactSection = ({ initialMessage = "", preparedMessage = null }: { initialMessage?: string; preparedMessage?: PreparedContactMessage | null }) => {
  const locale = useLocale();
  const copy = formCopy[locale];
  const { toast } = useToast();
  const [clientReady, setClientReady] = useState(false);
  useEffect(() => setClientReady(true), []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitting = useRef(false);
  const pendingRequest = useRef<{ payload: string; id: string } | null>(null);
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [submissionStatus, setSubmissionStatus] = useState("");
  const [submissionFailed, setSubmissionFailed] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<string | null>(null);
  const messageInput = useRef<HTMLTextAreaElement>(null);
  const draftNotice = useRef<HTMLDivElement>(null);
  const messageEdited = useRef(false);
  const currentMessage = useRef(initialMessage);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: initialMessage,
  });

  const applyPreparedMessage = useCallback((message: string) => {
    setFormData((previous) => ({ ...previous, message }));
    currentMessage.current = message;
    messageEdited.current = false;
    setPendingDraft(null);
    pendingRequest.current = null;
    setSubmissionFailed(false);
  }, []);

  useEffect(() => {
    if (!preparedMessage) return;
    if (preparedMessage.text.length > 1000) {
      setSubmissionFailed(true);
      setSubmissionStatus(copy.draftTooLong);
      return;
    }
    const preserveText = submitting.current || (messageEdited.current && currentMessage.current.trim().length > 0);
    if (preserveText) setPendingDraft(preparedMessage.text);
    else {
      applyPreparedMessage(preparedMessage.text);
      setSubmissionStatus(copy.draftReady);
    }
    const frame = requestAnimationFrame(() => {
      const target = preserveText ? draftNotice.current : messageInput.current;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    });
    return () => cancelAnimationFrame(frame);
  }, [preparedMessage, applyPreparedMessage, copy.draftReady, copy.draftTooLong]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current) return;
    const validation = validateContactFields(formData);
    if (validation.ok === false) {
      const message = locale === "kk"
        ? kazakhValidationMessages[validation.message] ?? copy.validationFailed
        : validation.message;
      setSubmissionStatus(message);
      setSubmissionFailed(true);
      toast({
        title: copy.error,
        description: message,
        variant: "destructive",
      });
      return;
    }
    submitting.current = true;
    setIsSubmitting(true);
    setSubmissionStatus("");
    try {
      const payload = JSON.stringify(validation.value);
      if (!pendingRequest.current || pendingRequest.current.payload !== payload) {
        pendingRequest.current = { payload, id: crypto.randomUUID() };
      }
      const { supabase } = await import("@/integrations/supabase/client");
      await sendContactRequest(validation.value, pendingRequest.current.id, companyWebsite,
        (body, signal) => supabase.functions.invoke("contact-request", { body, signal }));
      setFormData({ name: "", email: "", phone: "", message: "" });
      currentMessage.current = "";
      messageEdited.current = false;
      pendingRequest.current = null;
      setSubmissionFailed(false);
      setSubmissionStatus(copy.acceptedStatus);
      toast({ title: copy.accepted, description: copy.acceptedDescription });
    } catch (error) {
      const message = error instanceof ContactRequestError && error.message.startsWith("Слишком много заявок.")
        ? copy.rateLimited
        : copy.sendFailed;
      setSubmissionFailed(true);
      setSubmissionStatus(message);
      toast({ title: copy.notSent, description: message, variant: "destructive" });
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section-padding">
      <div className="container-wide">
        <div className="text-center mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-widest mb-4 bg-primary/10 px-4 py-1 rounded-full">
            {copy.eyebrow}
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-card mb-6">
            {copy.heading}
          </h2>
          <p className="text-lg text-card/80 max-w-2xl mx-auto">
            {copy.description}
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-12 max-w-6xl mx-auto">
          <div className="lg:col-span-3">
            <form id="contact-form" tabIndex={-1} method="post" onSubmit={handleSubmit} noValidate className="scroll-mt-16 bg-card text-foreground rounded-2xl p-8 shadow-soft space-y-6" aria-busy={isSubmitting}>
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="company-website">{copy.website}</label>
                <input id="company-website" name="companyWebsite" type="text" autoComplete="off" tabIndex={-1}
                  value={companyWebsite} onChange={(e) => setCompanyWebsite(e.target.value)} maxLength={200} />
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">{copy.name} *</Label>
                  <Input
                    id="name"
                    name="name"
                    autoComplete="name"
                    required
                    disabled={isSubmitting}
                    placeholder={copy.namePlaceholder}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    maxLength={100}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{copy.email} *</Label>
                  <Input
                    id="email"
                    name="email"
                    autoComplete="email"
                    required
                    disabled={isSubmitting}
                    type="email"
                    placeholder="email@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    maxLength={255}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{copy.phone}</Label>
                <Input
                  id="phone"
                    name="phone"
                    autoComplete="tel"
                    disabled={isSubmitting}
                  type="tel"
                  placeholder="+7 (___) ___-__-__"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  maxLength={20}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">{copy.message} *</Label>
                {pendingDraft && <div ref={draftNotice} tabIndex={-1} className="rounded-xl border border-primary/40 bg-primary/5 p-4 space-y-3" aria-label={copy.draftPending}>
                  <p className="text-sm leading-relaxed">{copy.draftPending}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" disabled={isSubmitting || `${formData.message}\n\n${pendingDraft}`.length > 1000} className="h-auto min-h-11 whitespace-normal text-left" onClick={() => { applyPreparedMessage(`${formData.message}\n\n${pendingDraft}`); setSubmissionStatus(copy.draftReady); messageInput.current?.focus(); }}>{copy.draftAppend}</Button>
                    <Button type="button" variant="outline" disabled={isSubmitting} className="h-auto min-h-11 whitespace-normal text-left" onClick={() => { applyPreparedMessage(pendingDraft); setSubmissionStatus(copy.draftReady); messageInput.current?.focus(); }}>{copy.draftReplace}</Button>
                    <Button type="button" variant="ghost" disabled={isSubmitting} className="h-auto min-h-11 whitespace-normal text-left" onClick={() => { setPendingDraft(null); messageInput.current?.focus(); }}>{copy.draftCancel}</Button>
                  </div>
                  {`${formData.message}\n\n${pendingDraft}`.length > 1000 && <p className="text-xs text-muted-foreground">{copy.draftTooLong}</p>}
                </div>}
                <Textarea
                  ref={messageInput}
                  id="message"
                  name="message"
                  required
                  disabled={isSubmitting}
                  placeholder={copy.messagePlaceholder}
                  rows={5}
                  value={formData.message}
                  onChange={(e) => { currentMessage.current = e.target.value; messageEdited.current = true; setFormData({ ...formData, message: e.target.value }); }}
                  maxLength={1000}
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-lg py-6"
                disabled={!clientReady || isSubmitting}
              >
                {isSubmitting ? (
                  copy.sending
                ) : (
                  <>
                    <Send className="mr-2 h-5 w-5" />
                    {copy.submit}
                  </>
                )}
              </Button>
              <noscript><p className="text-sm">{copy.withoutJavaScript}<a href={contact.phoneHref} className="underline">{contact.phoneDisplay}</a></p></noscript>
              {submissionStatus && (
                <p role="status" aria-live="polite" className={submissionFailed ? "text-sm text-destructive" : "text-sm text-foreground"}>
                  {submissionStatus}
                </p>
              )}
            </form>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="bg-card rounded-2xl p-8 shadow-soft space-y-6">
              <h3 className="text-xl font-display font-semibold text-foreground">{ui[locale].contacts}</h3>
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Phone className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{copy.phone}</p>
                    <a href={contact.phoneHref} className="text-muted-foreground hover:text-primary transition-colors">
                      {contact.phoneDisplay}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Mail className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{copy.email}</p>
                    <a href={contact.emailHref} className="text-muted-foreground hover:text-primary transition-colors">
                      {contact.email}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{copy.address}</p>
                    <p className="text-muted-foreground">
                      {locale === "kk" ? ui.kk.address : contact.address}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-primary rounded-2xl p-8 text-primary-foreground">
              <h3 className="text-xl font-display font-semibold mb-3">{copy.wholesale}</h3>
              <p className="opacity-90 leading-relaxed">
                {copy.wholesaleDescription}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
