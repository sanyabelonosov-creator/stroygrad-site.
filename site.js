/* ==========================================================================
   Задание 5 — Динамика сайта «СтройГрад» (JavaScript)
   - Поиск формы через document.forms
   - Обработчик события submit через .addEventListener()
   - Отмена стандартной перезагрузки страницы через .preventDefault()
   - Получение данных формы через FormData и вывод в console.log()
   - Валидация полей и сообщения пользователю через SweetAlert2 (Swal.fire)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
    // Поиск формы заявки через document.forms
    const orderForm = document.forms["order-form"];

    if (!orderForm) {
        return;
    }

    // Базовые ставки за 1 м² (соответствуют карточкам на странице)
    const BASE_RATES = {
        "Частный дом": 50000,
        "Коттедж": 55000,
        "Коммерческое здание": 48000,
        "Склад / Ангар": 38000
    };

    // Обработка отправки формы
    orderForm.addEventListener("submit", function (event) {
        // Отключаем стандартную перезагрузку страницы браузером
        event.preventDefault();

        // Получаем данные всех полей через FormData
        const formData = new FormData(orderForm);
        const data = {
            object: (formData.get("object") || "").toString().trim(),
            client: (formData.get("client") || "").toString().trim(),
            phone: (formData.get("phone") || "").toString().trim(),
            email: (formData.get("email") || "").toString().trim(),
            type: (formData.get("type") || "").toString().trim(),
            material: (formData.get("material") || "").toString().trim(),
            area: Number(formData.get("area")),
            notes: (formData.get("notes") || "").toString().trim()
        };

        // Выводим полученные данные формы в консоль разработчика
        console.log("Данные формы «СтройГрад»:", data);

        // Валидация введённых данных
        const errors = [];

        if (data.object.length < 3) {
            errors.push("Укажите наименование объекта (не менее 3 символов).");
        }

        if (data.client.length < 2) {
            errors.push("Укажите ФИО заказчика или название организации.");
        }

        const phoneDigits = data.phone.replace(/\D/g, "");
        if (phoneDigits.length < 10) {
            errors.push("Введите корректный контактный телефон (не менее 10 цифр).");
        }

        if (data.email.length > 0) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(data.email)) {
                errors.push("Проверьте правильность адреса электронной почты.");
            }
        }

        if (Number.isNaN(data.area) || data.area <= 0) {
            errors.push("Площадь объекта должна быть положительным числом.");
        } else if (data.area < 15) {
            errors.push("Минимальная площадь объекта для расчёта — 15 м².");
        } else if (data.area > 50000) {
            errors.push("Проверьте площадь объекта (не более 50 000 м²).");
        }

        // Если есть ошибки — показываем SweetAlert2 с ошибкой
        if (errors.length > 0) {
            console.warn("Ошибки валидации формы:", errors);
            Swal.fire({
                icon: "error",
                title: "Проверьте данные формы",
                html: errors.map(function (msg) {
                    return "<p style='margin:6px 0;'>" + msg + "</p>";
                }).join(""),
                confirmButtonText: "Исправить",
                confirmButtonColor: "#f59e0b"
            });
            return;
        }

        // Расчёт ориентировочной сметы
        const rate = BASE_RATES[data.type] || 50000;
        const estimatedCost = data.area * rate;
        const formattedCost = estimatedCost.toLocaleString("ru-RU");

        console.log("Ориентировочная смета (₽):", estimatedCost);

        // Показываем SweetAlert2 об успешном оформлении заявки
        Swal.fire({
            icon: "success",
            title: "Заявка успешно отправлена!",
            html:
                "<p style='margin-bottom:8px;'>Объект: <strong>" + escapeHtml(data.object) + "</strong></p>" +
                "<p style='margin-bottom:8px;'>Заказчик: <strong>" + escapeHtml(data.client) + "</strong></p>" +
                "<p style='margin-bottom:8px;'>Тип: " + escapeHtml(data.type) + " (" + data.area + " м², " + escapeHtml(data.material) + ")</p>" +
                "<p style='margin-bottom:0;'>Ориентировочная смета: <strong>от " + formattedCost + " ₽</strong></p>",
            confirmButtonText: "Отлично",
            confirmButtonColor: "#f59e0b"
        });

        // Очищаем форму после успешной отправки
        orderForm.reset();
    });

    // Защита от вставки HTML при отображении пользовательских данных
    function escapeHtml(text) {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }
});
