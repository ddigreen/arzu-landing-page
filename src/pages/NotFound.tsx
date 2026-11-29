import { localPath, useLocale } from "@/lib/locale";

const NotFound = () => {
  const locale = useLocale();

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">{locale === "kk" ? "Бет табылмады" : "Страница не найдена"}</p>
        <a href={localPath(locale)} className="text-primary underline hover:text-primary/90">
          {locale === "kk" ? "Басты бетке оралу" : "Вернуться на главную"}
        </a>
      </div>
    </div>
  );
};

export default NotFound;
