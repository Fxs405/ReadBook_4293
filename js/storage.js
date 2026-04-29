const Storage = {
    KEYS: {
        BOOKS: 'reader_books',
        HISTORY: 'reader_history',
        SETTINGS: 'reader_settings',
        FOLDERS: 'reader_folders',
        READING_TIME: 'reader_reading_time',
        DAILY_STATS: 'reader_daily_stats',
        BOOK_STATS: 'reader_book_stats',
        ANNOTATIONS: 'reader_annotations',
        THOUGHTS: 'reader_thoughts',
        REVIEWS: 'reader_reviews',
        BOOKMARKS: 'reader_bookmarks',
        READING_SESSION: 'reader_reading_session'
    },

    get(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Storage get error:', e);
            return null;
        }
    },

    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Storage set error:', e);
            return false;
        }
    },

    remove(key) {
        localStorage.removeItem(key);
    },

    getBooks() {
        return this.get(this.KEYS.BOOKS) || [];
    },

    getBooksSorted(sortBy = 'name') {
        const books = this.getBooks();
        const sorted = [...books];
        
        switch (sortBy) {
            case 'recent':
                sorted.sort((a, b) => {
                    const aTime = a.lastReadAt || a.addedAt || 0;
                    const bTime = b.lastReadAt || b.addedAt || 0;
                    return bTime - aTime;
                });
                break;
            case 'progress':
                sorted.sort((a, b) => {
                    const aProgress = a.progress || 0;
                    const bProgress = b.progress || 0;
                    return bProgress - aProgress;
                });
                break;
            case 'name':
            default:
                sorted.sort((a, b) => {
                    return (a.title || '').localeCompare(b.title || '', 'zh-CN');
                });
                break;
        }
        
        return sorted;
    },

    getBooksByStatus(status) {
        const books = this.getBooks();
        
        switch (status) {
            case 'reading':
                return books.filter(book => {
                    const progress = book.progress || 0;
                    return progress > 0 && progress < 100;
                });
            case 'unread':
                return books.filter(book => {
                    const progress = book.progress || 0;
                    return progress === 0;
                });
            case 'finished':
                return books.filter(book => {
                    const progress = book.progress || 0;
                    return progress >= 100;
                });
            case 'all':
            default:
                return books;
        }
    },

    getBooksByFolderAndStatus(folderId, status, sortBy) {
        let books = this.getBooksSorted(sortBy);
        
        if (folderId && folderId !== 'all') {
            books = books.filter(book => book.folderId === folderId);
        }
        
        if (status && status !== 'all') {
            switch (status) {
                case 'reading':
                    books = books.filter(book => {
                        const progress = book.progress || 0;
                        return progress > 0 && progress < 100;
                    });
                    break;
                case 'unread':
                    books = books.filter(book => {
                        const progress = book.progress || 0;
                        return progress === 0;
                    });
                    break;
                case 'finished':
                    books = books.filter(book => {
                        const progress = book.progress || 0;
                        return progress >= 100;
                    });
                    break;
            }
        }
        
        return books;
    },

    addBook(book) {
        const books = this.getBooks();
        const existingIndex = books.findIndex(b => b.id === book.id);
        
        if (existingIndex >= 0) {
            books[existingIndex] = { ...books[existingIndex], ...book };
        } else {
            books.unshift(book);
        }
        
        this.set(this.KEYS.BOOKS, books);
        return books;
    },

    removeBook(bookId) {
        const books = this.getBooks();
        const filtered = books.filter(b => b.id !== bookId);
        this.set(this.KEYS.BOOKS, filtered);
        
        this.removeAnnotationsByBook(bookId);
        
        return filtered;
    },

    getBook(bookId) {
        const books = this.getBooks();
        return books.find(b => b.id === bookId);
    },

    updateBook(bookId, updates) {
        const books = this.getBooks();
        const bookIndex = books.findIndex(b => b.id === bookId);
        
        if (bookIndex >= 0) {
            books[bookIndex] = { ...books[bookIndex], ...updates };
            this.set(this.KEYS.BOOKS, books);
            
            const history = this.getHistory();
            const historyItem = history.find(h => h.id === bookId);
            if (historyItem) {
                if (updates.title) {
                    historyItem.title = updates.title;
                }
                this.set(this.KEYS.HISTORY, history);
            }
        }
        
        return books;
    },

    updateBookProgress(bookId, progress, currentChapter = 0, currentPage = 0, scrollTop = 0) {
        const books = this.getBooks();
        const book = books.find(b => b.id === bookId);
        
        if (book) {
            book.progress = progress;
            book.currentChapter = currentChapter;
            book.currentPage = currentPage;
            book.scrollTop = scrollTop;
            book.lastReadAt = Date.now();
            this.set(this.KEYS.BOOKS, books);
        }
        
        return books;
    },

    getHistory() {
        return this.get(this.KEYS.HISTORY) || [];
    },

    addHistory(book) {
        const history = this.getHistory();
        const filtered = history.filter(h => h.id !== book.id);
        const newHistory = [
            {
                id: book.id,
                title: book.title,
                progress: book.progress || 0,
                currentChapter: book.currentChapter || 0,
                readAt: Date.now()
            },
            ...filtered
        ].slice(0, 100);
        
        this.set(this.KEYS.HISTORY, newHistory);
        return newHistory;
    },
    
    updateHistoryProgress(book) {
        const history = this.getHistory();
        const item = history.find(h => h.id === book.id);
        if (item) {
            item.progress = book.progress || 0;
            item.currentChapter = book.currentChapter || 0;
            item.readAt = Date.now();
            this.set(this.KEYS.HISTORY, history);
        }
        return history;
    },

    clearHistory() {
        this.remove(this.KEYS.HISTORY);
    },

    getSettings() {
        const defaultSettings = {
            fontSize: 16,
            lineHeight: 1.8,
            pageMode: 'scroll',
            autoPlaySpeed: 1500,
            theme: 'light',
            tapZones: {
                enabled: false,
                prevZoneWidth: 25,
                nextZoneWidth: 25,
                showIndicator: false
            }
        };
        
        const saved = this.get(this.KEYS.SETTINGS);
        if (!saved) {
            return { ...defaultSettings };
        }
        
        const merged = { ...defaultSettings, ...saved };
        
        if (saved.tapZones) {
            merged.tapZones = {
                ...defaultSettings.tapZones,
                ...saved.tapZones
            };
        }
        
        return merged;
    },

    saveSettings(settings) {
        const current = this.getSettings();
        
        if (settings.tapZones && current.tapZones) {
            settings.tapZones = {
                ...current.tapZones,
                ...settings.tapZones
            };
        }
        
        const merged = { ...current, ...settings };
        this.set(this.KEYS.SETTINGS, merged);
        return merged;
    },

    getFolders() {
        return this.get(this.KEYS.FOLDERS) || [];
    },

    addFolder(folder) {
        const folders = this.getFolders();
        const newFolder = {
            id: `folder_${Date.now()}`,
            name: folder.name,
            books: [],
            createdAt: Date.now()
        };
        folders.push(newFolder);
        this.set(this.KEYS.FOLDERS, folders);
        return newFolder;
    },

    updateFolder(folderId, updates) {
        const folders = this.getFolders();
        const folderIndex = folders.findIndex(f => f.id === folderId);
        if (folderIndex >= 0) {
            folders[folderIndex] = { ...folders[folderIndex], ...updates };
            this.set(this.KEYS.FOLDERS, folders);
        }
        return folders;
    },

    removeFolder(folderId) {
        const folders = this.getFolders();
        const folder = folders.find(f => f.id === folderId);
        if (folder) {
            const books = this.getBooks();
            folder.books.forEach(bookId => {
                const bookIndex = books.findIndex(b => b.folderId === folderId);
                if (bookIndex >= 0) {
                    delete books[bookIndex].folderId;
                }
            });
            this.set(this.KEYS.BOOKS, books);
        }
        const filtered = folders.filter(f => f.id !== folderId);
        this.set(this.KEYS.FOLDERS, filtered);
        return filtered;
    },

    addBookToFolder(bookId, folderId) {
        const folders = this.getFolders();
        const books = this.getBooks();
        
        books.forEach(book => {
            if (book.id === bookId) {
                if (book.folderId) {
                    const oldFolder = folders.find(f => f.id === book.folderId);
                    if (oldFolder) {
                        oldFolder.books = oldFolder.books.filter(id => id !== bookId);
                    }
                }
                book.folderId = folderId;
            }
        });
        
        if (folderId) {
            const targetFolder = folders.find(f => f.id === folderId);
            if (targetFolder && !targetFolder.books.includes(bookId)) {
                targetFolder.books.push(bookId);
            }
        }
        
        this.set(this.KEYS.FOLDERS, folders);
        this.set(this.KEYS.BOOKS, books);
        return { folders, books };
    },

    removeBookFromFolder(bookId, folderId) {
        const folders = this.getFolders();
        const books = this.getBooks();
        
        const folder = folders.find(f => f.id === folderId);
        if (folder) {
            folder.books = folder.books.filter(id => id !== bookId);
        }
        
        const book = books.find(b => b.id === bookId);
        if (book) {
            delete book.folderId;
        }
        
        this.set(this.KEYS.FOLDERS, folders);
        this.set(this.KEYS.BOOKS, books);
        return { folders, books };
    },

    getReadingTime(bookId) {
        const readingTime = this.get(this.KEYS.READING_TIME) || {};
        return readingTime[bookId] || 0;
    },

    updateReadingTime(bookId, duration) {
        const readingTime = this.get(this.KEYS.READING_TIME) || {};
        if (!readingTime[bookId]) {
            readingTime[bookId] = 0;
        }
        readingTime[bookId] += duration;
        this.set(this.KEYS.READING_TIME, readingTime);
        return readingTime[bookId];
    },

    getAllReadingTime() {
        return this.get(this.KEYS.READING_TIME) || {};
    },
    
    getDateKey(timestamp) {
        const date = new Date(timestamp);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    },
    
    getMonthKey(timestamp) {
        const date = new Date(timestamp);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    },
    
    getYearKey(timestamp) {
        const date = new Date(timestamp);
        return `${date.getFullYear()}`;
    },
    
    addDailyReadingTime(bookId, duration, timestamp) {
        const dailyStats = this.get(this.KEYS.DAILY_STATS) || {};
        const dateKey = this.getDateKey(timestamp);
        
        if (!dailyStats[dateKey]) {
            dailyStats[dateKey] = {
                total: 0,
                books: {}
            };
        }
        
        dailyStats[dateKey].total += duration;
        
        if (!dailyStats[dateKey].books[bookId]) {
            dailyStats[dateKey].books[bookId] = 0;
        }
        dailyStats[dateKey].books[bookId] += duration;
        
        this.set(this.KEYS.DAILY_STATS, dailyStats);
        return dailyStats;
    },
    
    getDailyStats(dateKey) {
        const dailyStats = this.get(this.KEYS.DAILY_STATS) || {};
        return dailyStats[dateKey] || { total: 0, books: {} };
    },
    
    getMonthlyStats(monthKey) {
        const dailyStats = this.get(this.KEYS.DAILY_STATS) || {};
        let total = 0;
        const books = {};
        
        Object.keys(dailyStats).forEach(dateKey => {
            if (dateKey.startsWith(monthKey)) {
                total += dailyStats[dateKey].total;
                Object.keys(dailyStats[dateKey].books).forEach(bookId => {
                    if (!books[bookId]) {
                        books[bookId] = 0;
                    }
                    books[bookId] += dailyStats[dateKey].books[bookId];
                });
            }
        });
        
        return { total, books };
    },
    
    getYearlyStats(yearKey) {
        const dailyStats = this.get(this.KEYS.DAILY_STATS) || {};
        let total = 0;
        const books = {};
        
        Object.keys(dailyStats).forEach(dateKey => {
            if (dateKey.startsWith(yearKey)) {
                total += dailyStats[dateKey].total;
                Object.keys(dailyStats[dateKey].books).forEach(bookId => {
                    if (!books[bookId]) {
                        books[bookId] = 0;
                    }
                    books[bookId] += dailyStats[dateKey].books[bookId];
                });
            }
        });
        
        return { total, books };
    },
    
    getBookStats(bookId) {
        const dailyStats = this.get(this.KEYS.DAILY_STATS) || {};
        const stats = {
            total: this.getReadingTime(bookId),
            daily: {},
            monthly: {},
            yearly: {}
        };
        
        Object.keys(dailyStats).forEach(dateKey => {
            if (dailyStats[dateKey].books[bookId]) {
                stats.daily[dateKey] = dailyStats[dateKey].books[bookId];
                
                const monthKey = dateKey.substring(0, 7);
                if (!stats.monthly[monthKey]) {
                    stats.monthly[monthKey] = 0;
                }
                stats.monthly[monthKey] += dailyStats[dateKey].books[bookId];
                
                const yearKey = dateKey.substring(0, 4);
                if (!stats.yearly[yearKey]) {
                    stats.yearly[yearKey] = 0;
                }
                stats.yearly[yearKey] += dailyStats[dateKey].books[bookId];
            }
        });
        
        return stats;
    },
    
    getAllTimeStats() {
        const dailyStats = this.get(this.KEYS.DAILY_STATS) || {};
        const books = this.getAllReadingTime();
        const bookStats = {};
        
        Object.keys(books).forEach(bookId => {
            bookStats[bookId] = {
                total: books[bookId],
                daily: {},
                monthly: {}
            };
        });
        
        Object.keys(dailyStats).forEach(dateKey => {
            Object.keys(dailyStats[dateKey].books).forEach(bookId => {
                if (bookStats[bookId]) {
                    bookStats[bookId].daily[dateKey] = dailyStats[dateKey].books[bookId];
                    
                    const monthKey = dateKey.substring(0, 7);
                    if (!bookStats[bookId].monthly[monthKey]) {
                        bookStats[bookId].monthly[monthKey] = 0;
                    }
                    bookStats[bookId].monthly[monthKey] += dailyStats[dateKey].books[bookId];
                }
            });
        });
        
        return {
            daily: dailyStats,
            books: bookStats
        };
    },

    getAnnotations() {
        return this.get(this.KEYS.ANNOTATIONS) || {};
    },

    getAnnotationsByBook(bookId) {
        const annotations = this.getAnnotations();
        return annotations[bookId] || [];
    },

    addAnnotation(bookId, annotation) {
        const annotations = this.getAnnotations();
        if (!annotations[bookId]) {
            annotations[bookId] = [];
        }
        const newAnnotation = {
            id: `annotation_${Date.now()}`,
            ...annotation,
            createdAt: Date.now()
        };
        annotations[bookId].push(newAnnotation);
        this.set(this.KEYS.ANNOTATIONS, annotations);
        return newAnnotation;
    },

    removeAnnotation(bookId, annotationId) {
        const annotations = this.getAnnotations();
        if (annotations[bookId]) {
            annotations[bookId] = annotations[bookId].filter(a => a.id !== annotationId);
            this.set(this.KEYS.ANNOTATIONS, annotations);
        }
    },

    removeAnnotationsByBook(bookId) {
        const annotations = this.getAnnotations();
        delete annotations[bookId];
        this.set(this.KEYS.ANNOTATIONS, annotations);
    },

    clearAllAnnotations() {
        this.remove(this.KEYS.ANNOTATIONS);
    },

    getThoughts() {
        return this.get(this.KEYS.THOUGHTS) || {};
    },

    getThoughtsByBook(bookId) {
        const thoughts = this.getThoughts();
        return thoughts[bookId] || [];
    },

    getThought(bookId, thoughtId) {
        const bookThoughts = this.getThoughtsByBook(bookId);
        return bookThoughts.find(t => t.id === thoughtId);
    },

    addThought(bookId, thought) {
        const thoughts = this.getThoughts();
        if (!thoughts[bookId]) {
            thoughts[bookId] = [];
        }
        
        const newThought = {
            id: `thought_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            bookId: bookId,
            ...thought,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
        
        thoughts[bookId].push(newThought);
        this.set(this.KEYS.THOUGHTS, thoughts);
        return newThought;
    },

    updateThought(bookId, thoughtId, updates) {
        const thoughts = this.getThoughts();
        if (!thoughts[bookId]) return null;
        
        const thoughtIndex = thoughts[bookId].findIndex(t => t.id === thoughtId);
        if (thoughtIndex === -1) return null;
        
        thoughts[bookId][thoughtIndex] = {
            ...thoughts[bookId][thoughtIndex],
            ...updates,
            updatedAt: Date.now()
        };
        
        this.set(this.KEYS.THOUGHTS, thoughts);
        return thoughts[bookId][thoughtIndex];
    },

    removeThought(bookId, thoughtId) {
        const thoughts = this.getThoughts();
        if (!thoughts[bookId]) return;
        
        thoughts[bookId] = thoughts[bookId].filter(t => t.id !== thoughtId);
        
        if (thoughts[bookId].length === 0) {
            delete thoughts[bookId];
        }
        
        this.set(this.KEYS.THOUGHTS, thoughts);
    },

    removeThoughtsByBook(bookId) {
        const thoughts = this.getThoughts();
        delete thoughts[bookId];
        this.set(this.KEYS.THOUGHTS, thoughts);
    },

    getAllThoughtsSorted(sortBy = 'newest') {
        const thoughts = this.getThoughts();
        const allThoughts = [];
        
        Object.keys(thoughts).forEach(bookId => {
            thoughts[bookId].forEach(thought => {
                allThoughts.push(thought);
            });
        });
        
        switch (sortBy) {
            case 'newest':
                allThoughts.sort((a, b) => b.createdAt - a.createdAt);
                break;
            case 'oldest':
                allThoughts.sort((a, b) => a.createdAt - b.createdAt);
                break;
            case 'book':
                allThoughts.sort((a, b) => {
                    const bookA = this.getBook(a.bookId);
                    const bookB = this.getBook(b.bookId);
                    const titleA = bookA ? bookA.title : '';
                    const titleB = bookB ? bookB.title : '';
                    return titleA.localeCompare(titleB, 'zh-CN');
                });
                break;
        }
        
        return allThoughts;
    },

    getThoughtsByBookSorted(bookId, sortBy = 'newest') {
        const bookThoughts = this.getThoughtsByBook(bookId);
        const sorted = [...bookThoughts];
        
        switch (sortBy) {
            case 'newest':
                sorted.sort((a, b) => b.createdAt - a.createdAt);
                break;
            case 'oldest':
                sorted.sort((a, b) => a.createdAt - b.createdAt);
                break;
            case 'chapter':
                sorted.sort((a, b) => (a.chapterIndex || 0) - (b.chapterIndex || 0));
                break;
        }
        
        return sorted;
    },

    getBooksWithThoughts() {
        const thoughts = this.getThoughts();
        const bookIds = Object.keys(thoughts).filter(bookId => thoughts[bookId].length > 0);
        const books = [];
        
        bookIds.forEach(bookId => {
            const book = this.getBook(bookId);
            if (book) {
                books.push({
                    ...book,
                    thoughtCount: thoughts[bookId].length
                });
            }
        });
        
        return books;
    },

    getReviews() {
        return this.get(this.KEYS.REVIEWS) || {};
    },

    getReviewsByBook(bookId) {
        const reviews = this.getReviews();
        return reviews[bookId] || [];
    },

    getReview(bookId, reviewId) {
        const bookReviews = this.getReviewsByBook(bookId);
        return bookReviews.find(r => r.id === reviewId);
    },

    addReview(bookId, review) {
        const reviews = this.getReviews();
        if (!reviews[bookId]) {
            reviews[bookId] = [];
        }

        const newReview = {
            id: `review_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            bookId: bookId,
            ...review,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        reviews[bookId].push(newReview);
        this.set(this.KEYS.REVIEWS, reviews);
        return newReview;
    },

    updateReview(bookId, reviewId, updates) {
        const reviews = this.getReviews();
        if (!reviews[bookId]) return null;

        const reviewIndex = reviews[bookId].findIndex(r => r.id === reviewId);
        if (reviewIndex === -1) return null;

        reviews[bookId][reviewIndex] = {
            ...reviews[bookId][reviewIndex],
            ...updates,
            updatedAt: Date.now()
        };

        this.set(this.KEYS.REVIEWS, reviews);
        return reviews[bookId][reviewIndex];
    },

    removeReview(bookId, reviewId) {
        const reviews = this.getReviews();
        if (!reviews[bookId]) return;

        reviews[bookId] = reviews[bookId].filter(r => r.id !== reviewId);

        if (reviews[bookId].length === 0) {
            delete reviews[bookId];
        }

        this.set(this.KEYS.REVIEWS, reviews);
    },

    removeReviewsByBook(bookId) {
        const reviews = this.getReviews();
        delete reviews[bookId];
        this.set(this.KEYS.REVIEWS, reviews);
    },

    getAllReviewsSorted(sortBy = 'newest') {
        const reviews = this.getReviews();
        const allReviews = [];

        Object.keys(reviews).forEach(bookId => {
            reviews[bookId].forEach(review => {
                allReviews.push(review);
            });
        });

        switch (sortBy) {
            case 'newest':
                allReviews.sort((a, b) => b.createdAt - a.createdAt);
                break;
            case 'oldest':
                allReviews.sort((a, b) => a.createdAt - b.createdAt);
                break;
            case 'rating':
                allReviews.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
        }

        return allReviews;
    },

    getBooksWithReviews() {
        const reviews = this.getReviews();
        const bookIds = Object.keys(reviews).filter(bookId => reviews[bookId].length > 0);
        const books = [];

        bookIds.forEach(bookId => {
            const book = this.getBook(bookId);
            if (book) {
                const bookReviews = reviews[bookId];
                const avgRating = bookReviews.length > 0 
                    ? bookReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / bookReviews.length 
                    : 0;
                books.push({
                    ...book,
                    reviewCount: bookReviews.length,
                    avgRating: avgRating
                });
            }
        });

        return books;
    },

    getBookmarks() {
        return this.get(this.KEYS.BOOKMARKS) || {};
    },

    getBookmarksByBook(bookId) {
        const bookmarks = this.getBookmarks();
        return bookmarks[bookId] || [];
    },

    getBookmark(bookId, bookmarkId) {
        const bookBookmarks = this.getBookmarksByBook(bookId);
        return bookBookmarks.find(b => b.id === bookmarkId);
    },

    addBookmark(bookId, bookmark) {
        const bookmarks = this.getBookmarks();
        if (!bookmarks[bookId]) {
            bookmarks[bookId] = [];
        }

        const newBookmark = {
            id: `bookmark_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            bookId: bookId,
            ...bookmark,
            createdAt: Date.now(),
            updatedAt: Date.now()
        };

        bookmarks[bookId].push(newBookmark);
        this.set(this.KEYS.BOOKMARKS, bookmarks);
        return newBookmark;
    },

    updateBookmark(bookId, bookmarkId, updates) {
        const bookmarks = this.getBookmarks();
        if (!bookmarks[bookId]) return null;

        const bookmarkIndex = bookmarks[bookId].findIndex(b => b.id === bookmarkId);
        if (bookmarkIndex === -1) return null;

        bookmarks[bookId][bookmarkIndex] = {
            ...bookmarks[bookId][bookmarkIndex],
            ...updates,
            updatedAt: Date.now()
        };

        this.set(this.KEYS.BOOKMARKS, bookmarks);
        return bookmarks[bookId][bookmarkIndex];
    },

    removeBookmark(bookId, bookmarkId) {
        const bookmarks = this.getBookmarks();
        if (!bookmarks[bookId]) return;

        bookmarks[bookId] = bookmarks[bookId].filter(b => b.id !== bookmarkId);

        if (bookmarks[bookId].length === 0) {
            delete bookmarks[bookId];
        }

        this.set(this.KEYS.BOOKMARKS, bookmarks);
    },

    removeBookmarksByBook(bookId) {
        const bookmarks = this.getBookmarks();
        delete bookmarks[bookId];
        this.set(this.KEYS.BOOKMARKS, bookmarks);
    },

    getAllBookmarksSorted(sortBy = 'newest') {
        const bookmarks = this.getBookmarks();
        const allBookmarks = [];

        Object.keys(bookmarks).forEach(bookId => {
            bookmarks[bookId].forEach(bookmark => {
                allBookmarks.push(bookmark);
            });
        });

        switch (sortBy) {
            case 'newest':
                allBookmarks.sort((a, b) => b.createdAt - a.createdAt);
                break;
            case 'oldest':
                allBookmarks.sort((a, b) => a.createdAt - b.createdAt);
                break;
            case 'chapter':
                allBookmarks.sort((a, b) => (a.chapterIndex || 0) - (b.chapterIndex || 0));
                break;
        }

        return allBookmarks;
    },

    getBooksWithBookmarks() {
        const bookmarks = this.getBookmarks();
        const bookIds = Object.keys(bookmarks).filter(bookId => bookmarks[bookId].length > 0);
        const books = [];

        bookIds.forEach(bookId => {
            const book = this.getBook(bookId);
            if (book) {
                books.push({
                    ...book,
                    bookmarkCount: bookmarks[bookId].length
                });
            }
        });

        return books;
    },

    saveReadingSession(session) {
        this.set(this.KEYS.READING_SESSION, session);
    },

    getReadingSession() {
        return this.get(this.KEYS.READING_SESSION) || null;
    },

    clearReadingSession() {
        this.remove(this.KEYS.READING_SESSION);
    }
};
