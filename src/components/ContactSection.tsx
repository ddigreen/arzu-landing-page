import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Send, Phone, Mail, MapPin, LoaderCircle } from "lucide-react";
import { contact } from "@/config/contact";
import { ui, useLocale } from "@/lib/locale";
import { ContactRequestError, contactFields, formatContactPhone, sendContactRequest, type ContactField } from "@/lib/contact-request";
import { leadFieldsSchema, LEAD_MESSAGE_LIMIT, normalizeLeadPhone } from "../../shared/lead.ts";

const formCopy = {
  ru: {
    eyebrow: "Связаться с нами", heading: "Обратная связь",
    description: "Есть вопросы о продукции или хотите стать партнёром? Заполните форму, и мы свяжемся с вами.",
    whatsappGreeting: "Здравствуйте! Хочу узнать о продукции ARZU.",
    whatsappAction: "Написать в WhatsApp", callAction: "Позвонить нам", website: "Сайт компании",
    name: "Имя", namePlaceholder: "Ваше имя", email: "Email · необязательно", phone: "Телефон",
    phoneHint: "Номер в формате +7 (___) ___-__-__", topic: "Тема · необязательно", chooseTopic: "Выберите тему",
    topics: { retail: "Розница", wholesale: "Опт", other: "Другое" },
    message: "Сообщение · необязательно", messagePlaceholder: "Опишите ваш вопрос или предложение...",
    sending: "Отправка...", submit: "Отправить заявку",
    withoutJavaScript: "Для отправки формы включите JavaScript или позвоните нам: ", address: "Адрес",
    wholesale: "Для оптовых покупателей",
    wholesaleDescription: "Специальные условия для дистрибьюторов, сетей и HoReCa. Свяжитесь с нами для получения прайс-листа.",
    error: "Проверьте данные", accepted: "Заявка принята", acceptedDescription: "Ответим по указанному телефону или email.",
    acceptedStatus: "Заявка принята. Ответим по указанному телефону или email.", notSent: "Заявка не отправлена",
    sendFailed: "Не удалось отправить заявку. Введённые данные остались в форме. Попробуйте ещё раз, напишите в WhatsApp или позвоните нам.",
    validationFailed: "Проверьте отмеченные поля.",
    validation: { name: "Укажите имя: от 2 до 80 символов.", phone: "Укажите корректный номер телефона с +7 или 8 и 10 цифрами после кода.", email: "Укажите корректный email или оставьте поле пустым.", topic: "Выберите тему из списка или оставьте поле пустым.", message: "Сообщение должно быть не длиннее 2000 символов.", page: "Не удалось определить страницу. Обновите страницу и попробуйте ещё раз." },
    draftReady: "Ассортимент добавлен в сообщение. Проверьте заявку и укажите ваши контакты.",
    draftPending: "Новый черновик готов. Вы уже редактировали сообщение — выберите, как добавить ассортимент.",
    draftAppend: "Добавить к сообщению", draftReplace: "Заменить сообщение", draftCancel: "Оставить мой текст",
    draftTooLong: "Сообщение длиннее 2000 символов. Сократите текст перед добавлением ассортимента.",
  },
  kk: {
    eyebrow: "Бізбен байланысыңыз", heading: "Кері байланыс",
    description: "Өнімдер туралы сұрағыңыз бар ма, әлде серіктес болғыңыз келе ме? Нысанды толтырыңыз, біз сізбен хабарласамыз.",
    whatsappGreeting: "Сәлеметсіз бе! ARZU өнімдері туралы білгім келеді.",
    whatsappAction: "WhatsApp-та жазу", callAction: "Бізге қоңырау шалу", website: "Компанияның сайты",
    name: "Аты-жөніңіз", namePlaceholder: "Аты-жөніңізді жазыңыз", email: "Электрондық пошта · міндетті емес", phone: "Телефон",
    phoneHint: "Нөмір үлгісі: +7 (___) ___-__-__", topic: "Тақырып · міндетті емес", chooseTopic: "Тақырыпты таңдаңыз",
    topics: { retail: "Бөлшек сауда", wholesale: "Көтерме сауда", other: "Басқа" },
    message: "Хабарлама · міндетті емес", messagePlaceholder: "Сұрағыңызды немесе ұсынысыңызды жазыңыз...",
    sending: "Жіберілуде...", submit: "Өтінім жіберу",
    withoutJavaScript: "Нысанды жіберу үшін JavaScript қосыңыз немесе бізге қоңырау шалыңыз: ", address: "Мекенжай",
    wholesale: "Көтерме сатып алушыларға",
    wholesaleDescription: "Дистрибьюторларға, сауда желілеріне және қонақүй-мейрамхана бизнесіне арналған арнайы шарттар. Бағалар тізімін алу үшін бізбен байланысыңыз.",
    error: "Деректерді тексеріңіз", accepted: "Өтінім қабылданды", acceptedDescription: "Көрсетілген телефон немесе электрондық пошта арқылы жауап береміз.",
    acceptedStatus: "Өтінім қабылданды. Көрсетілген телефон немесе электрондық пошта арқылы жауап береміз.", notSent: "Өтінім жіберілмеді",
    sendFailed: "Өтінімді жіберу мүмкін болмады. Енгізілген деректер нысанда қалды. Қайта көріңіз, WhatsApp-та жазыңыз немесе бізге қоңырау шалыңыз.",
    validationFailed: "Белгіленген өрістерді тексеріңіз.",
    validation: { name: "Аты-жөніңізді жазыңыз: 2–80 таңба.", phone: "+7 немесе 8 кодынан кейін 10 цифры бар дұрыс телефон нөмірін көрсетіңіз.", email: "Дұрыс электрондық поштаны көрсетіңіз немесе өрісті бос қалдырыңыз.", topic: "Тізімнен тақырыпты таңдаңыз немесе өрісті бос қалдырыңыз.", message: "Хабарлама 2000 таңбадан аспауы керек.", page: "Бетті анықтау мүмкін болмады. Бетті жаңартып, қайталап көріңіз." },
    draftReady: "Ассортимент хабарламаға қосылды. Өтінімді тексеріп, байланыс деректерін жазыңыз.",
    draftPending: "Жаңа хабарлама дайын. Мәтінді өңдеген екенсіз — ассортиментті қалай қосу керегін таңдаңыз.",
    draftAppend: "Хабарламаға қосу", draftReplace: "Хабарламаны ауыстыру", draftCancel: "Мәтінімді қалдыру",
    draftTooLong: "Хабарлама 2000 таңбадан асты. Ассортиментті қоспас бұрын мәтінді қысқартыңыз.",
  },
} as const;

export type PreparedContactMessage = { id: number; text: string };

const ContactSection = ({ initialMessage = "", preparedMessage = null }: { initialMessage?: string; preparedMessage?: PreparedContactMessage | null }) => {
  const locale = useLocale();
  const copy = formCopy[locale];
  const { toast } = useToast();
  const [clientReady, setClientReady] = useState(false);
  const mountedAt = useRef<number | null>(null);
  useEffect(() => { mountedAt.current = performance.now(); setClientReady(true); }, []);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitting = useRef(false);
  const [website, setWebsite] = useState("");
  const [submissionStatus, setSubmissionStatus] = useState("");
  const [submissionFailed, setSubmissionFailed] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactField, boolean>>>({});
  const [pendingDraft, setPendingDraft] = useState<string | null>(null);
  const handledPreparedMessage = useRef<number | null>(null);
  const messageInput = useRef<HTMLTextAreaElement>(null);
  const draftNotice = useRef<HTMLDivElement>(null);
  const messageEdited = useRef(false);
  const currentMessage = useRef(initialMessage);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", topic: "", message: initialMessage });
  const whatsappMessage = [
    copy.whatsappGreeting,
    formData.name.trim() && `${copy.name}: ${formData.name.trim()}`,
    formData.phone.trim() && `${copy.phone}: ${formData.phone.trim()}`,
    formData.email.trim() && `Email: ${formData.email.trim()}`,
    formData.topic && `${copy.topic.split(" ·")[0]}: ${copy.topics[formData.topic as keyof typeof copy.topics]}`,
    formData.message.trim() && `\n${formData.message.trim()}`,
  ].filter(Boolean).join("\n");
  const whatsappHref = `${contact.whatsappHref}?text=${encodeURIComponent(whatsappMessage)}`;

  const applyPreparedMessage = useCallback((message: string) => {
    setFormData((previous) => ({ ...previous, message }));
    currentMessage.current = message;
    messageEdited.current = false;
    setPendingDraft(null);
    setSubmissionFailed(false);
    setFieldErrors((previous) => ({ ...previous, message: false }));
  }, []);

  useEffect(() => {
    if (!preparedMessage || handledPreparedMessage.current === preparedMessage.id) return;
    handledPreparedMessage.current = preparedMessage.id;
    if (preparedMessage.text.length > LEAD_MESSAGE_LIMIT) {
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

  const showFieldErrors = (fields: ContactField[]) => {
    setFieldErrors(Object.fromEntries(fields.map((field) => [field, true])));
    setSubmissionFailed(true);
    const pageError = fields.includes("page");
    setSubmissionStatus(pageError ? copy.validation.page : copy.validationFailed);
    const first = contactFields.find((field) => fields.includes(field) && field !== "page");
    if (first) requestAnimationFrame(() => document.getElementById(first)?.focus());
  };
  const renderFieldError = (field: ContactField) => fieldErrors[field]
    ? <p id={`${field}-error`} className="text-sm text-destructive">{copy.validation[field]}</p>
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting.current || !clientReady || mountedAt.current === null) return;
    const validation = leadFieldsSchema.safeParse({ ...formData, page: window.location.href });
    if (!validation.success) {
      showFieldErrors(contactFields.filter((field) => validation.error.issues.some((issue) => issue.path[0] === field)));
      return;
    }
    submitting.current = true;
    setIsSubmitting(true);
    setFieldErrors({});
    setSubmissionStatus(copy.sending);
    setSubmissionFailed(false);
    try {
      await sendContactRequest({ ...validation.data, website, elapsedMs: Math.max(0, performance.now() - mountedAt.current) });
      setFormData({ name: "", email: "", phone: "", topic: "", message: "" });
      setWebsite("");
      currentMessage.current = "";
      messageEdited.current = false;
      // A new B2B draft may arrive while this request is pending. It was not
      // included in the submitted message, so keep its review notice intact.
      mountedAt.current = performance.now();
      setSubmissionFailed(false);
      setSubmissionStatus(copy.acceptedStatus);
      toast({ title: copy.accepted, description: copy.acceptedDescription });
    } catch (error) {
      if (error instanceof ContactRequestError && error.status === 400 && error.fields.length) {
        showFieldErrors(error.fields);
      } else {
        setSubmissionFailed(true);
        setSubmissionStatus(copy.sendFailed);
        toast({ title: copy.notSent, description: copy.sendFailed, variant: "destructive" });
      }
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section-padding">
      <div className="container-wide">
        <div className="text-center mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-widest mb-4 bg-primary/10 px-4 py-1 rounded-full">{copy.eyebrow}</span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-card mb-6">{copy.heading}</h2>
          <p className="text-lg text-card/80 max-w-2xl mx-auto">{copy.description}</p>
        </div>
        <div className="grid lg:grid-cols-5 gap-12 max-w-6xl mx-auto">
          <div className="lg:col-span-3">
            <form id="contact-form" tabIndex={-1} method="post" onSubmit={handleSubmit} noValidate className="scroll-mt-16 bg-card text-foreground rounded-2xl p-8 shadow-soft space-y-6" aria-busy={isSubmitting} aria-describedby="contact-status">
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="contact-website">{copy.website}</label>
                <input id="contact-website" name="website" type="text" autoComplete="off" tabIndex={-1} aria-hidden="true"
                  value={website} onChange={(e) => setWebsite(e.target.value)} maxLength={200} disabled={isSubmitting} />
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">{copy.name} *</Label>
                  <Input id="name" name="name" autoComplete="name" required disabled={isSubmitting} placeholder={copy.namePlaceholder}
                    value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} minLength={2} maxLength={80}
                    aria-invalid={!!fieldErrors.name} aria-describedby={fieldErrors.name ? "name-error" : undefined} />
                  {renderFieldError("name")}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">{copy.email}</Label>
                  <Input id="email" name="email" autoComplete="email" disabled={isSubmitting} type="email" placeholder="email@example.com"
                    value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} maxLength={254}
                    aria-invalid={!!fieldErrors.email} aria-describedby={fieldErrors.email ? "email-error" : undefined} />
                  {renderFieldError("email")}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">{copy.phone} *</Label>
                <Input id="phone" name="phone" autoComplete="tel" inputMode="tel" required disabled={isSubmitting} type="tel" placeholder="+7 (___) ___-__-__"
                  value={formData.phone} onFocus={() => { if (!formData.phone) setFormData((previous) => ({ ...previous, phone: "+7" })); }}
                  onChange={(e) => setFormData({ ...formData, phone: formatContactPhone(e.target.value, (e.nativeEvent as InputEvent).inputType) })}
                  onBlur={() => setFormData((previous) => ({ ...previous, phone: formatContactPhone(previous.phone) }))}
                  onPaste={(e) => {
                    const pasted = e.clipboardData.getData("text");
                    if (normalizeLeadPhone(pasted) !== null) {
                      e.preventDefault();
                      setFormData((previous) => ({ ...previous, phone: formatContactPhone(pasted) }));
                    }
                  }} maxLength={40}
                  aria-invalid={!!fieldErrors.phone} aria-describedby={fieldErrors.phone ? "phone-hint phone-error" : "phone-hint"} />
                <p id="phone-hint" className="text-xs text-muted-foreground">{copy.phoneHint}</p>
                {renderFieldError("phone")}
              </div>
              <div className="space-y-2">
                <Label htmlFor="topic">{copy.topic}</Label>
                <select id="topic" name="topic" disabled={isSubmitting} value={formData.topic} onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  aria-invalid={!!fieldErrors.topic} aria-describedby={fieldErrors.topic ? "topic-error" : undefined}>
                  <option value="">{copy.chooseTopic}</option>
                  {(["retail", "wholesale", "other"] as const).map((topic) => <option key={topic} value={topic}>{copy.topics[topic]}</option>)}
                </select>
                {renderFieldError("topic")}
              </div>
              <div className="space-y-2">
                <Label htmlFor="message">{copy.message}</Label>
                {pendingDraft && <div ref={draftNotice} tabIndex={-1} className="rounded-xl border border-primary/40 bg-primary/5 p-4 space-y-3" aria-label={copy.draftPending}>
                  <p className="text-sm leading-relaxed">{copy.draftPending}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" disabled={isSubmitting || `${formData.message}\n\n${pendingDraft}`.length > LEAD_MESSAGE_LIMIT} className="h-auto min-h-11 whitespace-normal text-left" onClick={() => { applyPreparedMessage(`${formData.message}\n\n${pendingDraft}`); setSubmissionStatus(copy.draftReady); messageInput.current?.focus(); }}>{copy.draftAppend}</Button>
                    <Button type="button" variant="outline" disabled={isSubmitting} className="h-auto min-h-11 whitespace-normal text-left" onClick={() => { applyPreparedMessage(pendingDraft); setSubmissionStatus(copy.draftReady); messageInput.current?.focus(); }}>{copy.draftReplace}</Button>
                    <Button type="button" variant="ghost" disabled={isSubmitting} className="h-auto min-h-11 whitespace-normal text-left" onClick={() => { setPendingDraft(null); messageInput.current?.focus(); }}>{copy.draftCancel}</Button>
                  </div>
                  {`${formData.message}\n\n${pendingDraft}`.length > LEAD_MESSAGE_LIMIT && <p className="text-xs text-muted-foreground">{copy.draftTooLong}</p>}
                </div>}
                <Textarea ref={messageInput} id="message" name="message" disabled={isSubmitting} placeholder={copy.messagePlaceholder} rows={5}
                  value={formData.message} onChange={(e) => { currentMessage.current = e.target.value; messageEdited.current = true; setFormData({ ...formData, message: e.target.value }); }}
                  maxLength={LEAD_MESSAGE_LIMIT} aria-invalid={!!fieldErrors.message} aria-describedby={fieldErrors.message ? "message-error" : undefined} />
                {renderFieldError("message")}
              </div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-lg py-6" disabled={!clientReady || isSubmitting}>
                {isSubmitting ? <><LoaderCircle className="mr-2 h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />{copy.sending}</> : <><Send className="mr-2 h-5 w-5" aria-hidden="true" />{copy.submit}</>}
              </Button>
              <p id="contact-status" role="status" aria-live="polite" aria-atomic="true" className={submissionFailed ? "text-sm text-destructive" : "text-sm text-foreground"}>{submissionStatus}</p>
              {submissionFailed && <div className="flex flex-wrap items-center gap-3">
                <Button asChild variant="outline" className="h-auto min-h-11 whitespace-normal"><a href={whatsappHref} target="_blank" rel="noopener noreferrer">{copy.whatsappAction}</a></Button>
                <a href={contact.phoneHref} className="text-sm underline underline-offset-4">{copy.callAction}</a>
              </div>}
              <noscript><p className="text-sm">{copy.withoutJavaScript}<a href={contact.phoneHref} className="underline">{contact.phoneDisplay}</a></p></noscript>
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
                    <p className="font-medium text-foreground">{copy.email.split(" ·")[0]}</p>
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
