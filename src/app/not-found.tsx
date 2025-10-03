import Link from "next/link";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";

export default function NotFound() {
    return (
        <div className="flex min-h-[60dvh] items-center justify-center">
            <Card className="max-w-md text-center">
                <CardTitle>Страница не найдена</CardTitle>
                <CardDescription className="mb-4">
                    Такой страницы не существует. Проверьте адрес или вернитесь на главную.
                </CardDescription>
                <Link href="/" className="inline-block rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500">
                    На главную
                </Link>
            </Card>
        </div>
    );
}


