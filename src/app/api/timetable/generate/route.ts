import { generateTimetable, getTimetableStats } from "@/lib/timetable-generator";

export async function POST() {
    try {
        const result = await generateTimetable();
        const stats = await getTimetableStats();

        return Response.json({
            ...result,
            stats
        });
    } catch (error) {
        return Response.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Неизвестная ошибка',
                slots: [],
                conflicts: [],
                warnings: []
            },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const stats = await getTimetableStats();
        return Response.json({ stats });
    } catch (error) {
        return Response.json(
            { error: error instanceof Error ? error.message : 'Неизвестная ошибка' },
            { status: 500 }
        );
    }
}
