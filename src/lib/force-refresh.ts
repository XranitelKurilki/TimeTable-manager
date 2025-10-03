// Утилита для принудительного обновления стилей
export function forceRefreshStyles() {
    // Принудительно обновляем все стили
    const styleSheets = document.styleSheets;
    for (let i = 0; i < styleSheets.length; i++) {
        try {
            const styleSheet = styleSheets[i];
            if (styleSheet.href) {
                // Создаем новый элемент link для принудительного обновления
                const newLink = document.createElement('link');
                newLink.rel = 'stylesheet';
                newLink.href = styleSheet.href + '?v=' + Date.now();
                document.head.appendChild(newLink);

                // Удаляем старый элемент
                setTimeout(() => {
                    if (styleSheet.ownerNode) {
                        styleSheet.ownerNode.remove();
                    }
                }, 100);
            }
        } catch (e) {
            // Игнорируем ошибки CORS
        }
    }
}

// Утилита для принудительного применения темы
export function forceApplyTheme(theme: string) {
    // Удаляем все классы темы
    document.documentElement.classList.remove('light', 'dark');

    // Добавляем новый класс темы
    document.documentElement.classList.add(theme);

    // Принудительно обновляем стили
    forceRefreshStyles();
}

// Утилита для проверки и исправления стилей
export function checkAndFixStyles() {
    // Проверяем, применены ли правильные стили
    const body = document.body;
    const hasLightTheme = body.classList.contains('bg-gray-50') ||
        getComputedStyle(body).backgroundColor.includes('248, 250, 252');
    const hasDarkTheme = body.classList.contains('dark:bg-gray-900') ||
        getComputedStyle(body).backgroundColor.includes('17, 24, 39');

    if (!hasLightTheme && !hasDarkTheme) {
        // Принудительно применяем стили
        const currentTheme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
        forceApplyTheme(currentTheme);
    }
}
