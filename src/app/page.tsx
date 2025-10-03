import { getSession } from "@/lib/session";
import Link from "next/link";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";

export default async function Home() {
  const session = await getSession();
  if (!session.user) {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center">
        <Card className="max-w-md text-center">
          <CardTitle>Требуется вход</CardTitle>
          <CardDescription className="mb-4">
            Для доступа к системе необходимо авторизоваться
          </CardDescription>
          <Link href="/login" className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500">
            Перейти к входу
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-gray-100">School Timetable Manager</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/classes">
          <Card className="hover:shadow-md transition-shadow bg-indigo-600 text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400">
            <CardTitle className="text-white dark:text-white">Классы</CardTitle>
            <CardDescription className="text-indigo-100 dark:text-indigo-100">Список и управление классами</CardDescription>
          </Card>
        </Link>
        <Link href="/teachers">
          <Card className="hover:shadow-md transition-shadow bg-indigo-600 text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400">
            <CardTitle className="text-white dark:text-white">Преподаватели</CardTitle>
            <CardDescription className="text-indigo-100 dark:text-indigo-100">Данные преподавателей и предметов</CardDescription>
          </Card>
        </Link>
        <Link href="/rooms">
          <Card className="hover:shadow-md transition-shadow bg-indigo-600 text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400">
            <CardTitle className="text-white dark:text-white">Кабинеты</CardTitle>
            <CardDescription className="text-indigo-100 dark:text-indigo-100">Нагрузка и параметры кабинетов</CardDescription>
          </Card>
        </Link>
        <Link href="/subjects">
          <Card className="hover:shadow-md transition-shadow bg-indigo-600 text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400">
            <CardTitle className="text-white dark:text-white">Предметы</CardTitle>
            <CardDescription className="text-indigo-100 dark:text-indigo-100">Управление предметами</CardDescription>
          </Card>
        </Link>
        <Link href="/norms">
          <Card className="hover:shadow-md transition-shadow bg-indigo-600 text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400">
            <CardTitle className="text-white dark:text-white">Нормативы</CardTitle>
            <CardDescription className="text-indigo-100 dark:text-indigo-100">Часы по предметам для классов</CardDescription>
          </Card>
        </Link>
        <Link href="/constraints">
          <Card className="hover:shadow-md transition-shadow bg-indigo-600 text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400">
            <CardTitle className="text-white dark:text-white">Ограничения</CardTitle>
            <CardDescription className="text-indigo-100 dark:text-indigo-100">Настройка правил расписания</CardDescription>
          </Card>
        </Link>
        <Link href="/timetable">
          <Card className="hover:shadow-md transition-shadow bg-indigo-600 text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400">
            <CardTitle className="text-white dark:text-white">Расписание</CardTitle>
            <CardDescription className="text-indigo-100 dark:text-indigo-100">Редактирование и проверка конфликтов</CardDescription>
          </Card>
        </Link>
        <Link href="/export">
          <Card className="hover:shadow-md transition-shadow bg-indigo-600 text-white hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400">
            <CardTitle className="text-white dark:text-white">Экспорт</CardTitle>
            <CardDescription className="text-indigo-100 dark:text-indigo-100">PDF и Excel выгрузка</CardDescription>
          </Card>
        </Link>
      </div>
    </div>
  );
}
