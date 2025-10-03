import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LogoutButton } from "@/components/LogoutButton";

export function Header() {
    return (
        <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/70 dark:border-gray-800 dark:bg-gray-900/70">
            <div className="mx-auto max-w-6xl px-6 py-4 relative">
                {/* Логотип слева */}
                <Link href="/" className="font-bold text-sm absolute left-6 top-1/2 transform -translate-y-1/2">
                    Управление расписанием
                </Link>

                {/* Навигация по центру */}
                <nav className="flex items-center justify-center gap-4 text-sm">
                    <Link href="/classes" className="text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-white">
                        Классы
                    </Link>
                    <Link href="/teachers" className="text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-white">
                        Преподаватели
                    </Link>
                    <Link href="/rooms" className="text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-white">
                        Кабинеты
                    </Link>
                    <Link href="/subjects" className="text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-white">
                        Предметы
                    </Link>
                    <Link href="/norms" className="text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-white">
                        Нормативы
                    </Link>
                    <Link href="/constraints" className="text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-white">
                        Ограничения
                    </Link>
                    <Link href="/timetable" className="text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-white">
                        Расписание
                    </Link>
                    <Link href="/export" className="text-gray-600 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-white">
                        Экспорт
                    </Link>
                </nav>

                {/* Кнопки справа */}
                <div className="flex items-center gap-2 absolute right-6 top-1/2 transform -translate-y-1/2">
                    <ThemeToggle />
                    <LogoutButton />
                </div>
            </div>
        </header>
    );
}


