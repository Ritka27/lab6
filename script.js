document.addEventListener('DOMContentLoaded', async () => {
    // 1. Отзывы (прокрутка + рандом)
    const reviewsLink = document.getElementById('reviews-link');
    const reviewsSection = document.getElementById('reviews-section');
    const reviewsContainer = document.getElementById('reviews-container');

    if (reviewsLink && reviewsSection && reviewsContainer) {
        reviewsLink.addEventListener('click', async (event) => {
            event.preventDefault();
            reviewsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            reviewsContainer.innerHTML = '<p>Загрузка отзывов...</p>';

            const numReviews = 5;
            const allReviews = [];

            try {
                const productsResponse = await fetch('https://dummyjson.com/products?limit=10');
                if (!productsResponse.ok) throw new Error('Ошибка загрузки продуктов');
                
                const productsData = await productsResponse.json();
                productsData.products.forEach(product => {
                    if (product.reviews && product.reviews.length > 0) {
                        allReviews.push(...product.reviews);
                    }
                });

                if (allReviews.length === 0) throw new Error('Нет отзывов в данных');

                const shuffled = [...allReviews].sort(() => 0.5 - Math.random());
                const randomReviews = shuffled.slice(0, numReviews);

                reviewsContainer.innerHTML = randomReviews
                    .map((review, index) => `
                        <div class="review-item">
                            <p><strong>${review.reviewerName}</strong> (${review.date.split('T')[0]})</p>
                            <p>"${review.comment}"</p>
                            <p>Рейтинг: ${review.rating}/5 *</p>  <!-- * вместо ⭐ -->
                        </div>
                    `)
                    .join('');

            } catch (error) {
                console.error('Ошибка при загрузке отзывов:', error);
                reviewsContainer.innerHTML = '<p>Отзывы временно недоступны. Попробуйте позже.</p>';
            }
        });
    }

    // 2. Поиск отзывов (один блок, с логами и задержкой)
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');

    if (searchForm) {
        searchForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const query = searchInput.value.trim().toLowerCase();
            console.log('🔍 Запрос для поиска:', query);

            if (!query) {
                console.log('❌ Запрос пустой — выходим');
                searchResults.innerHTML = '<p class="text-center text-gray-500 col-span-full">Введите имя для поиска!</p>';
                return;
            }

            searchResults.innerHTML = '<p class="text-center text-gray-500 col-span-full">Загрузка...</p>';
            console.log('📡 Отправляем fetch к API...');

            const startTime = Date.now(); // Для задержки

            try {
                const response = await fetch('https://dummyjson.com/products?limit=30');
                if (!response.ok) throw new Error('Ошибка API');

                const data = await response.json();
                console.log('✅ API ответ получен:', { productsCount: data.products.length, total: data.total });

                const allReviews = [];
                data.products.forEach(product => {
                    if (product.reviews && product.reviews.length > 0) {
                        allReviews.push(...product.reviews);
                    }
                });

                console.log('📚 Все отзывы собраны (кол-во):', allReviews.length);
                console.log('👥 Примеры имён в отзывах:', [...new Set(allReviews.map(r => r.reviewerName))].slice(0, 5));

                const filteredReviews = allReviews.filter(review => 
                    review.reviewerName.toLowerCase().includes(query)
                );

                console.log('🔎 Фильтр по "' + query + '": найдено', filteredReviews.length, 'отзывов');

                // Задержка минимум 2 секунды
                const elapsed = Date.now() - startTime;
                const minDelay = 2000;
                if (elapsed < minDelay) {
                    await new Promise(resolve => setTimeout(resolve, minDelay - elapsed));
                }

                if (filteredReviews.length === 0) {
                    console.log('😞 Нет совпадений. Показываем сообщение об ошибке.');
                    searchResults.innerHTML = `<p class="text-center text-gray-500 col-span-full">Отзывы от пользователей с именем "${searchInput.value}" не найдены. Попробуйте "Eleanor" или "Clara" для теста! (см. консоль для всех имён)</p>`;
                    return;
                }

                const html = filteredReviews
                    .slice(0, 10)
                    .map((review, index) => `
                        <div class="bg-white rounded-lg shadow-md p-4 border border-gray-200">
                            <h3 class="text-lg font-bold mb-1">${review.reviewerName}</h3>
                            <p class="text-gray-600 mb-2">"${review.comment}"</p>
                            <p class="text-yellow-500 mb-1">Рейтинг: ${review.rating}/5 *</p>  <!-- * вместо ⭐ -->
                            <small class="text-gray-400">Дата: ${review.date.split('T')[0]}</small>
                        </div>
                    `)
                    .join('');

                searchResults.innerHTML = html;
                console.log('🎉 Результаты рендерены. Пример HTML:', html.substring(0, 200) + '...');

            } catch (error) {
                console.error('💥 Ошибка поиска:', error);
                searchResults.innerHTML = '<p class="text-center text-red-500 col-span-full">Ошибка загрузки. Проверьте соединение.</p>';
            }
        });
    }

    // 3. Галерея: Фильтры (один блок)
    const filterButtons = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const category = button.getAttribute('data-category');

            galleryItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                
                if (category === 'all' || category === itemCategory) {
                    item.classList.remove('hidden');
                } else {
                    item.classList.add('hidden');
                }
            });
        });
    });

    // 4. Модалка для фото (один блок)
    const modal = document.getElementById('imageModal');
    const modalImg = document.getElementById('modalImg');
    const closeBtn = document.querySelector('.close');

    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            modalImg.src = item.src;
            modal.classList.remove('hidden');
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.add('hidden');
        });
    }

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
            modal.classList.add('hidden');
        }
    });

    // 5. Аккордеон (один блок)
    const accordionTitles = document.querySelectorAll('.accordion-title');

    accordionTitles.forEach(title => {
        title.addEventListener('click', () => {
            const item = title.parentElement;
            const isActive = item.classList.contains('active');

            document.querySelectorAll('.accordion-item').forEach(otherItem => {
                otherItem.classList.remove('active');
            });

            if (!isActive) {
                item.classList.add('active');
            }
        });
    });

    // 6. Кнопка "Наверх" (функция перед вызовами)
    const backToTopButton = document.createElement('button');
    backToTopButton.textContent = 'Наверх ↑';
    backToTopButton.id = 'back-to-top';
    backToTopButton.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #007bff;
        color: white;
        border: none;
        border-radius: 50%;
        width: 50px;
        height: 50px;
        font-size: 18px;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.3s ease, visibility 0.3s ease;
        z-index: 1000;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    `;

    document.body.appendChild(backToTopButton);

    // Функция определена перед вызовами
    function toggleBackToTop() {
        if (window.pageYOffset > 100) {
            backToTopButton.style.opacity = '1';
            backToTopButton.style.visibility = 'visible';
        } else {
            backToTopButton.style.opacity = '0';
            backToTopButton.style.visibility = 'hidden';
        }
    }

    backToTopButton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    window.addEventListener('scroll', toggleBackToTop);
    toggleBackToTop(); // Initial
});
// Переключатель темы (с localStorage)
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

if (!themeToggle) {
    console.error('Кнопка #theme-toggle не найдена!');
} else {
    // Загрузка темы из localStorage при загрузке страницы
    function loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light'; // По умолчанию светлая
        if (savedTheme === 'dark') {
            body.classList.add('dark'); // Добавляем класс body.dark
            themeToggle.textContent = '☀️'; // Иконка солнца для тёмной темы
        } else {
            body.classList.remove('dark');
            themeToggle.textContent = '🌙'; // Луна для светлой
        }
        console.log('Тема загружена из localStorage:', savedTheme); // Отладка
    }

    // Переключение темы
    function toggleTheme() {
        body.classList.toggle('dark'); // Переключаем класс
        const isDark = body.classList.contains('dark');
        localStorage.setItem('theme', isDark ? 'dark' : 'light'); // Сохраняем в localStorage
        themeToggle.textContent = isDark ? '☀️' : '🌙'; // Меняем иконку
        console.log('Тема переключена на:', isDark ? 'dark' : 'light'); // Отладка
    }

    // Запуск
    loadTheme(); // Восстанавливаем тему при загрузке
    themeToggle.addEventListener('click', toggleTheme); // Клик переключает
    console.log('Переключатель темы готов!'); // Отладка
}
// Загрузка рандомных изображений из Picsum API (с рандомом каждый раз)
const loadNewImagesBtn = document.getElementById('load-new-images');
const galleryContainer = document.querySelector('.gallery-container');

if (loadNewImagesBtn && galleryContainer) {
    loadNewImagesBtn.addEventListener('click', async () => {
        loadNewImagesBtn.textContent = 'Загрузка...';
        loadNewImagesBtn.disabled = true;

        try {
            // Генерируем 9 рандомных seed (для уникальности)
            const seeds = [];
            for (let i = 0; i < 9; i++) {
                seeds.push(Math.floor(Math.random() * 1000) + 1); // Рандом ID от 1 до 1000+
            }

            // Fetch для каждого изображения (параллельно, с Promise.all)
            const imagePromises = seeds.map(seed => 
                fetch(`https://picsum.photos/seed/${seed}/400/300`) // Размер 400x300 для галереи
                    .then(res => res.blob()) // Blob для img.src
                    .then(blob => URL.createObjectURL(blob)) // URL для src
                    .catch(err => console.error('Ошибка фото:', err))
            );

            const imageUrls = await Promise.all(imagePromises); // Ждём все
            console.log('Загружено рандомных изображений:', imageUrls.length);

            // Распределяем по категориям (по 3 на python, web, mobile)
            const categories = ['python', 'web', 'mobile'];
            let catIndex = 0;
            const newImages = imageUrls.map((url, index) => {
                const category = categories[catIndex % 3];
                catIndex++;
                return `
                    <img src="${url}" 
                         alt="Рандомный проект на ${category.charAt(0).toUpperCase() + category.slice(1)} ${index + 1}" 
                         class="gallery-item rounded-lg shadow-lg hover:scale-105 transition-transform duration-300 w-full h-48 object-cover cursor-pointer" 
                         data-category="${category}" loading="lazy" 
                         onerror="this.src='https://via.placeholder.com/400x300?text=Image+Error'"> <!-- Fallback на ошибку -->
                `;
            }).join(''); // Строка HTML

            // Заменяем галерею
            galleryContainer.innerHTML = newImages;

            // Перепривязываем модалку к новым фото
            const newGalleryItems = document.querySelectorAll('.gallery-item');
            const modal = document.getElementById('imageModal');
            const modalImg = document.getElementById('modalImg');
            if (modal && modalImg) {
                newGalleryItems.forEach(item => {
                    item.addEventListener('click', () => {
                        modalImg.src = item.src;
                        modal.classList.remove('hidden');
                    });
                });
            }

            // Перепривязываем фильтры к новым фото
            const filterButtons = document.querySelectorAll('.filter-btn');
            filterButtons.forEach(button => {
                button.addEventListener('click', () => {
                    filterButtons.forEach(btn => btn.classList.remove('active'));
                    button.classList.add('active');

                    const category = button.getAttribute('data-category');

                    newGalleryItems.forEach(item => {
                        const itemCategory = item.getAttribute('data-category');
                        
                        if (category === 'all' || category === itemCategory) {
                            item.classList.remove('hidden');
                        } else {
                            item.classList.add('hidden');
                        }
                    });
                });
            });

            console.log('Галерея обновлена рандомными фото! Фильтры и модалка работают.');

        } catch (error) {
            console.error('Ошибка загрузки:', error);
            galleryContainer.innerHTML = '<p class="text-center text-red-500 col-span-full">Ошибка загрузки. Попробуйте позже.</p>';
        } finally {
            loadNewImagesBtn.textContent = 'Загрузить новые изображения';
            loadNewImagesBtn.disabled = false;
        }
    });
}