import { getAllConflicts } from "@/lib/conflict-checker";

export async function GET() {
    try {
        const conflicts = await getAllConflicts();
        return Response.json(conflicts);
    } catch (error) {
        return Response.json(
            { error: error instanceof Error ? error.message : 'Неизвестная ошибка' },
            { status: 500 }
        );
    }
}
