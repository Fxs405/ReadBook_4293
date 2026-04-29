const App = {
    currentView: 'bookshelf',
    currentFolder: 'all',
    draggingBookId: null,
    pendingBookId: null,
    pendingReaderId: null,
    sidebarVisible: false,
    sidebarAutoHideTimer: null,
    sidebarAutoHideDelay: 3000,
    currentFilter: 'all',
    currentSort: 'name',
    calendarYear: new Date().getFullYear(),
    calendarMonth: new Date().getMonth(),
    selectedDate: null,
    currentSearchResults: [],
    currentSearchReaderId: 1,
    
    init() {
        Reader.init();
        if (typeof AnnotationManager !== 'undefined' && AnnotationManager.init) {
            AnnotationManager.init();
        }
        this.bindEvents();
        this.loadFolders();
        this.loadBookshelf();
        this.loadHistory();
        this.loadStats('day');
    },
    
    bindEvents() {
        document.getElementById('btn-library').addEventListener('click', () => {
            this.switchView('bookshelf');
        });
        
        document.getElementById('btn-history').addEventListener('click', () => {
            this.switchView('history');
        });
        
        const btnStats = document.getElementById('btn-stats');
        if (btnStats) {
            btnStats.addEventListener('click', () => {
                this.switchView('stats');
            });
        }
        
        const btnThoughts = document.getElementById('btn-thoughts');
        if (btnThoughts) {
            btnThoughts.addEventListener('click', () => {
                this.switchView('thoughts');
            });
        }

        const btnReviews = document.getElementById('btn-reviews');
        if (btnReviews) {
            btnReviews.addEventListener('click', () => {
                this.switchView('reviews');
            });
        }

        const btnBookmarks = document.getElementById('btn-bookmarks');
        if (btnBookmarks) {
            btnBookmarks.addEventListener('click', () => {
                this.switchView('bookmarks');
            });
        }
        
        document.querySelectorAll('.stats-period-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.stats-period-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const period = btn.dataset.period;
                this.loadStats(period);
            });
        });
        
        document.getElementById('btn-settings').addEventListener('click', () => {
            this.showModal('settings-modal');
        });
        
        const thoughtsFilterSelect = document.getElementById('thoughts-filter-select');
        if (thoughtsFilterSelect) {
            thoughtsFilterSelect.addEventListener('change', () => {
                this.loadThoughts();
            });
        }
        
        const thoughtsSortSelect = document.getElementById('thoughts-sort-select');
        if (thoughtsSortSelect) {
            thoughtsSortSelect.addEventListener('change', () => {
                this.loadThoughts();
            });
        }
        
        const btnConfirmThought = document.getElementById('btn-confirm-thought');
        if (btnConfirmThought) {
            btnConfirmThought.addEventListener('click', () => {
                AnnotationManager.saveThought();
            });
        }
        
        const btnCancelThought = document.getElementById('btn-cancel-thought');
        if (btnCancelThought) {
            btnCancelThought.addEventListener('click', () => {
                AnnotationManager.closeThoughtModal();
            });
        }
        
        const btnEditThought = document.getElementById('btn-edit-thought');
        if (btnEditThought) {
            btnEditThought.addEventListener('click', () => {
                this.editCurrentThought();
            });
        }
        
        const btnDeleteThought = document.getElementById('btn-delete-thought');
        if (btnDeleteThought) {
            btnDeleteThought.addEventListener('click', () => {
                this.deleteCurrentThought();
            });
        }
        
        const btnCloseThoughtDetail = document.getElementById('btn-close-thought-detail');
        if (btnCloseThoughtDetail) {
            btnCloseThoughtDetail.addEventListener('click', () => {
                this.hideThoughtDetailModal();
            });
        }
        
        const btnToggleCalendar = document.getElementById('btn-toggle-calendar');
        if (btnToggleCalendar) {
            btnToggleCalendar.addEventListener('click', () => {
                this.toggleCalendar();
            });
        }
        
        const btnCalendarPrev = document.getElementById('btn-calendar-prev');
        if (btnCalendarPrev) {
            btnCalendarPrev.addEventListener('click', () => {
                this.prevMonth();
            });
        }
        
        const btnCalendarNext = document.getElementById('btn-calendar-next');
        if (btnCalendarNext) {
            btnCalendarNext.addEventListener('click', () => {
                this.nextMonth();
            });
        }
        
        const btnClearDateFilter = document.getElementById('btn-clear-date-filter');
        if (btnClearDateFilter) {
            btnClearDateFilter.addEventListener('click', () => {
                this.clearDateFilter();
            });
        }
        
        const btnClearDateFilterInline = document.getElementById('btn-clear-date-filter-inline');
        if (btnClearDateFilterInline) {
            btnClearDateFilterInline.addEventListener('click', () => {
                this.clearDateFilter();
            });
        }
        
        const btnContinueReading = document.getElementById('btn-continue-reading');
        if (btnContinueReading) {
            btnContinueReading.addEventListener('click', () => {
                this.continueLastReading();
            });
        }
        
        document.getElementById('btn-upload').addEventListener('click', () => {
            this.triggerUpload();
        });
        
        document.getElementById('btn-add-folder').addEventListener('click', () => {
            this.showModal('folder-modal');
            document.getElementById('folder-name-input').value = '';
            document.getElementById('folder-name-input').focus();
        });
        
        document.getElementById('btn-confirm-folder').addEventListener('click', () => {
            this.createFolder();
        });
        
        document.getElementById('btn-cancel-folder').addEventListener('click', () => {
            this.hideAllModals();
        });
        
        document.getElementById('folder-name-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.createFolder();
            }
        });
        
        const btnConfirmRename = document.getElementById('btn-confirm-rename');
        if (btnConfirmRename) {
            btnConfirmRename.addEventListener('click', () => {
                this.confirmRenameBook();
            });
        }
        
        const btnCancelRename = document.getElementById('btn-cancel-rename');
        if (btnCancelRename) {
            btnCancelRename.addEventListener('click', () => {
                this.hideAllModals();
            });
        }
        
        const renameInput = document.getElementById('rename-book-input');
        if (renameInput) {
            renameInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    this.confirmRenameBook();
                }
            });
        }
        
        const btnConfirmRenameFolder = document.getElementById('btn-confirm-rename-folder');
        if (btnConfirmRenameFolder) {
            btnConfirmRenameFolder.addEventListener('click', () => {
                this.confirmRenameFolder();
            });
        }
        
        const btnCancelRenameFolder = document.getElementById('btn-cancel-rename-folder');
        if (btnCancelRenameFolder) {
            btnCancelRenameFolder.addEventListener('click', () => {
                this.hideAllModals();
            });
        }
        
        const renameFolderInput = document.getElementById('rename-folder-input');
        if (renameFolderInput) {
            renameFolderInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    this.confirmRenameFolder();
                }
            });
        }
        
        document.getElementById('file-input').addEventListener('change', (e) => {
            this.handleFileUpload(e);
        });
        
        document.getElementById('btn-clear-history').addEventListener('click', () => {
            if (confirm('确定要清空所有阅读记录吗？')) {
                Storage.clearHistory();
                this.loadHistory();
            }
        });
        
        document.querySelectorAll('.reader-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = parseInt(tab.dataset.tab);
                ReaderManager.setActiveReader(tabId);
            });
        });
        
        document.getElementById('dual-mode-toggle').addEventListener('change', (e) => {
            ReaderManager.toggleDualMode(e.target.checked);
        });
        
        document.querySelectorAll('.select-book-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const readerId = parseInt(btn.dataset.reader);
                this.showBookSelectModal(readerId);
            });
        });
        
        document.querySelectorAll('.progress-slider').forEach(slider => {
            slider.addEventListener('input', (e) => {
                const readerId = parseInt(e.target.dataset.reader);
                const progress = parseFloat(e.target.value);
                ReaderManager.goToProgress(readerId, progress);
            });
        });
        
        document.querySelectorAll('.prev-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const readerId = parseInt(btn.dataset.reader);
                ReaderManager.prevPage(readerId);
            });
        });
        
        document.querySelectorAll('.next-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const readerId = parseInt(btn.dataset.reader);
                ReaderManager.nextPage(readerId);
            });
        });
        
        document.querySelectorAll('.play-btn:not(.play-btn-sidebar)').forEach(btn => {
            btn.addEventListener('click', () => {
                const readerId = parseInt(btn.dataset.reader);
                ReaderManager.toggleAutoPlay(readerId);
            });
        });
        
        document.querySelectorAll('.chapters-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const readerId = parseInt(btn.dataset.reader);
                ReaderManager.showChapterModal(readerId);
            });
        });
        
        document.querySelectorAll('.speed-decrease').forEach(btn => {
            btn.addEventListener('click', () => {
                const readerId = parseInt(btn.dataset.reader);
                ReaderManager.updateScrollSpeed(readerId, -1);
            });
        });
        
        document.querySelectorAll('.speed-increase').forEach(btn => {
            btn.addEventListener('click', () => {
                const readerId = parseInt(btn.dataset.reader);
                ReaderManager.updateScrollSpeed(readerId, 1);
            });
        });
        
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                this.hideAllModals();
            });
        });
        
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.hideAllModals();
                }
            });
        });
        
        const getSelectedTargetReaderId = () => {
            const targetRadios = document.querySelectorAll('input[name="settings-target"]');
            let target = 'reader1';
            targetRadios.forEach(radio => {
                if (radio.checked) target = radio.value;
            });
            if (target === 'reader1') return 1;
            if (target === 'reader2') return 2;
            return ReaderManager.activeReaderId;
        };
        
        const getSelectedTargetReader = () => {
            return ReaderManager.getReader(getSelectedTargetReaderId());
        };
        
        document.querySelectorAll('input[name="settings-target"]').forEach(radio => {
            radio.addEventListener('change', () => {
                ReaderManager.updateSettingsUI(getSelectedTargetReaderId());
            });
        });
        
        document.getElementById('btn-font-increase').addEventListener('click', () => {
            const reader = getSelectedTargetReader();
            const newSize = Math.min(reader.settings.fontSize + 2, 32);
            Reader.updateSettings({ fontSize: newSize });
        });
        
        document.getElementById('btn-font-decrease').addEventListener('click', () => {
            const reader = getSelectedTargetReader();
            const newSize = Math.max(reader.settings.fontSize - 2, 12);
            Reader.updateSettings({ fontSize: newSize });
        });
        
        document.getElementById('font-size-slider').addEventListener('input', (e) => {
            Reader.updateSettings({ fontSize: parseInt(e.target.value) });
        });
        
        document.getElementById('line-height-slider').addEventListener('input', (e) => {
            Reader.updateSettings({ lineHeight: parseFloat(e.target.value) });
        });
        
        document.querySelectorAll('input[name="page-mode"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                Reader.updateSettings({ pageMode: e.target.value });
            });
        });
        
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.theme;
                Reader.updateSettings({ theme: theme });
            });
        });
        
        document.getElementById('btn-back-library').addEventListener('click', () => {
            this.goBack();
            this.hideSidebar();
        });
        
        const toggleBtn = document.getElementById('btn-toggle-toolbar');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                this.toggleSidebar();
            });
        }
        
        const overlay = document.getElementById('sidebar-overlay');
        if (overlay) {
            overlay.addEventListener('click', () => {
                this.hideSidebar();
            });
        }
        
        const sidebar = document.getElementById('sidebar-toolbar');
        if (sidebar) {
            sidebar.addEventListener('mouseenter', () => {
                this.clearSidebarAutoHide();
            });
            
            sidebar.addEventListener('mouseleave', () => {
                this.resetSidebarAutoHide();
            });
            
            sidebar.addEventListener('click', (e) => {
                if (e.target.closest('button') || e.target.closest('input')) {
                    this.resetSidebarAutoHide();
                }
            });
        }
        
        const sidebarProgressSlider = document.querySelector('.sidebar-progress-slider[data-reader="1"]');
        if (sidebarProgressSlider) {
            sidebarProgressSlider.addEventListener('input', (e) => {
                const progress = parseFloat(e.target.value);
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    ReaderManager.goToProgress(readerId, progress);
                });
                this.resetSidebarAutoHide();
            });
        }
        
        document.querySelectorAll('.sidebar-control-buttons .prev-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    ReaderManager.prevPage(readerId);
                });
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.sidebar-control-buttons .next-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    ReaderManager.nextPage(readerId);
                });
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.sidebar-control-buttons .play-btn-sidebar').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    ReaderManager.toggleAutoPlay(readerId);
                });
                this.updateSidebarUI();
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.sidebar-control-buttons .chapters-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetReaders = this.getSidebarTargetReaderIds();
                if (targetReaders.length > 0) {
                    ReaderManager.showChapterModal(targetReaders[0]);
                }
                this.resetSidebarAutoHide();
            });
        });
        
        const btnTapZones = document.getElementById('btn-tap-zones');
        if (btnTapZones) {
            btnTapZones.addEventListener('click', () => {
                this.showTapZonesModal();
                this.resetSidebarAutoHide();
            });
        }
        
        document.querySelectorAll('.sidebar-scroll-speed .speed-decrease').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    ReaderManager.updateScrollSpeed(readerId, -1);
                });
                this.updateSidebarUI();
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.sidebar-scroll-speed .speed-increase').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    ReaderManager.updateScrollSpeed(readerId, 1);
                });
                this.updateSidebarUI();
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.font-decrease-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    const reader = ReaderManager.getReader(readerId);
                    const newSize = Math.max(reader.settings.fontSize - 2, 12);
                    ReaderManager.updateSettings(readerId, { fontSize: newSize });
                });
                this.updateSidebarUI();
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.font-increase-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    const reader = ReaderManager.getReader(readerId);
                    const newSize = Math.min(reader.settings.fontSize + 2, 32);
                    ReaderManager.updateSettings(readerId, { fontSize: newSize });
                });
                this.updateSidebarUI();
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.font-size-slider-sidebar').forEach(slider => {
            slider.addEventListener('input', (e) => {
                const newSize = parseInt(e.target.value);
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    ReaderManager.updateSettings(readerId, { fontSize: newSize });
                });
                this.updateSidebarUI();
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.line-height-slider-sidebar').forEach(slider => {
            slider.addEventListener('input', (e) => {
                const newLineHeight = parseFloat(e.target.value);
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    ReaderManager.updateSettings(readerId, { lineHeight: newLineHeight });
                });
                const lineHeightDisplay = document.querySelector('.line-height-display[data-reader="1"]');
                if (lineHeightDisplay) lineHeightDisplay.textContent = newLineHeight;
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.sidebar-theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.dataset.theme;
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    ReaderManager.updateSettings(readerId, { theme: theme });
                });
                this.updateSidebarUI();
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.width-decrease-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    const reader = ReaderManager.getReader(readerId);
                    let currentWidth = this.parseWidthValue(reader.settings.contentWidth);
                    const newWidth = Math.max(400, currentWidth - 50);
                    ReaderManager.updateContentWidth(readerId, `${newWidth}px`);
                });
                this.updateSidebarUI();
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.width-increase-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    const reader = ReaderManager.getReader(readerId);
                    let currentWidth = this.parseWidthValue(reader.settings.contentWidth);
                    const newWidth = Math.min(1200, currentWidth + 50);
                    ReaderManager.updateContentWidth(readerId, `${newWidth}px`);
                });
                this.updateSidebarUI();
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.width-slider-sidebar').forEach(slider => {
            slider.addEventListener('input', (e) => {
                const newWidth = parseInt(e.target.value);
                const targetReaders = this.getSidebarTargetReaderIds();
                targetReaders.forEach(readerId => {
                    ReaderManager.updateContentWidth(readerId, `${newWidth}px`);
                });
                const widthDisplay = document.querySelector('.width-value-display[data-reader="1"]');
                if (widthDisplay) widthDisplay.textContent = `${newWidth}px`;
                this.updateWidthPresetButtons(newWidth);
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('.width-preset-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const preset = btn.dataset.preset;
                const targetReaders = this.getSidebarTargetReaderIds();
                
                if (preset === 'auto') {
                    targetReaders.forEach(readerId => {
                        ReaderManager.updateContentWidth(readerId, '100%');
                    });
                    const widthDisplay = document.querySelector('.width-value-display[data-reader="1"]');
                    if (widthDisplay) widthDisplay.textContent = '100%';
                } else {
                    const readerContainer = document.getElementById('reader-container');
                    const isDualMode = ReaderManager.isDualMode;
                    let containerWidth = 800;
                    
                    if (readerContainer) {
                        containerWidth = readerContainer.clientWidth;
                    }
                    
                    const width = this.calculatePresetWidth(preset, isDualMode, containerWidth);
                    targetReaders.forEach(readerId => {
                        ReaderManager.updateContentWidth(readerId, `${width}px`);
                    });
                    
                    const widthSlider = document.querySelector('.width-slider-sidebar[data-reader="1"]');
                    const widthDisplay = document.querySelector('.width-value-display[data-reader="1"]');
                    
                    if (widthSlider) {
                        widthSlider.value = width;
                    }
                    if (widthDisplay) {
                        widthDisplay.textContent = `${width}px`;
                    }
                }
                
                document.querySelectorAll('.width-preset-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                this.updateSidebarUI();
                this.resetSidebarAutoHide();
            });
        });
        
        document.querySelectorAll('input[name="sidebar-reader-target"]').forEach(radio => {
            radio.addEventListener('change', () => {
                this.updateSidebarUI();
                this.resetSidebarAutoHide();
            });
        });
        
        const sortSelect = document.getElementById('sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.currentSort = e.target.value;
                this.loadBookshelf();
            });
        }
        
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.currentTarget.dataset.filter;
                this.setFilter(filter);
            });
        });
        
        document.addEventListener('keydown', (e) => {
            if (this.currentView === 'reader') {
                this.handleKeyboard(e);
            }
        });
        
        let touchStartX = 0;
        let touchStartY = 0;
        
        document.addEventListener('touchstart', (e) => {
            const target = e.target.closest('.reader-content');
            if (target) {
                touchStartX = e.touches[0].clientX;
                touchStartY = e.touches[0].clientY;
            }
        });
        
        document.addEventListener('touchend', (e) => {
            const target = e.target.closest('.reader-content');
            if (!target) return;
            
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            
            const deltaX = touchStartX - touchEndX;
            const deltaY = touchStartY - touchEndY;
            
            if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
                const readerPanel = target.closest('.reader-panel');
                if (readerPanel) {
                    const readerId = parseInt(readerPanel.id.split('-')[1]);
                    if (deltaX > 0) {
                        ReaderManager.nextPage(readerId);
                    } else {
                        ReaderManager.prevPage(readerId);
                    }
                }
            }
        });

        document.addEventListener('click', (e) => {
            const target = e.target.closest('.reader-content');
            if (!target) return;
            
            if (e.target.closest('button') || e.target.closest('input') || 
                e.target.closest('a') || e.target.closest('select') ||
                window.getSelection().toString().length > 0) {
                return;
            }
            
            const readerPanel = target.closest('.reader-panel');
            if (readerPanel) {
                const readerId = parseInt(readerPanel.id.split('-')[1]);
                ReaderManager.handleTap(readerId, e);
            }
        });

        this.bindTapZonesModalEvents();

        const reviewsFilterSelect = document.getElementById('reviews-filter-select');
        if (reviewsFilterSelect) {
            reviewsFilterSelect.addEventListener('change', () => {
                this.loadReviews();
            });
        }

        const reviewsSortSelect = document.getElementById('reviews-sort-select');
        if (reviewsSortSelect) {
            reviewsSortSelect.addEventListener('change', () => {
                this.loadReviews();
            });
        }

        const ratingStars = document.querySelectorAll('#review-rating .star');
        ratingStars.forEach(star => {
            star.addEventListener('click', () => {
                const rating = parseInt(star.dataset.rating);
                this.updateRating(rating);
            });
            star.addEventListener('mouseenter', () => {
                const rating = parseInt(star.dataset.rating);
                this.previewRating(rating);
            });
            star.addEventListener('mouseleave', () => {
                this.updateRating(this.currentReviewRating);
            });
        });

        const btnConfirmReview = document.getElementById('btn-confirm-review');
        if (btnConfirmReview) {
            btnConfirmReview.addEventListener('click', () => {
                this.saveReview();
            });
        }

        const btnCancelReview = document.getElementById('btn-cancel-review');
        if (btnCancelReview) {
            btnCancelReview.addEventListener('click', () => {
                this.hideReviewModal();
            });
        }

        const btnEditReview = document.getElementById('btn-edit-review');
        if (btnEditReview) {
            btnEditReview.addEventListener('click', () => {
                this.editCurrentReview();
            });
        }

        const btnDeleteReview = document.getElementById('btn-delete-review');
        if (btnDeleteReview) {
            btnDeleteReview.addEventListener('click', () => {
                this.deleteCurrentReview();
            });
        }

        const btnCloseReviewDetail = document.getElementById('btn-close-review-detail');
        if (btnCloseReviewDetail) {
            btnCloseReviewDetail.addEventListener('click', () => {
                this.hideReviewDetailModal();
            });
        }

        const bookmarksFilterSelect = document.getElementById('bookmarks-filter-select');
        if (bookmarksFilterSelect) {
            bookmarksFilterSelect.addEventListener('change', () => {
                this.loadBookmarks();
            });
        }

        const bookmarksSortSelect = document.getElementById('bookmarks-sort-select');
        if (bookmarksSortSelect) {
            bookmarksSortSelect.addEventListener('change', () => {
                this.loadBookmarks();
            });
        }

        const btnConfirmBookmark = document.getElementById('btn-confirm-bookmark');
        if (btnConfirmBookmark) {
            btnConfirmBookmark.addEventListener('click', () => {
                AnnotationManager.saveBookmark();
            });
        }

        const btnCancelBookmark = document.getElementById('btn-cancel-bookmark');
        if (btnCancelBookmark) {
            btnCancelBookmark.addEventListener('click', () => {
                AnnotationManager.closeBookmarkModal();
            });
        }

        const btnEditBookmark = document.getElementById('btn-edit-bookmark');
        if (btnEditBookmark) {
            btnEditBookmark.addEventListener('click', () => {
                this.editCurrentBookmark();
            });
        }

        const btnDeleteBookmark = document.getElementById('btn-delete-bookmark');
        if (btnDeleteBookmark) {
            btnDeleteBookmark.addEventListener('click', () => {
                this.deleteCurrentBookmark();
            });
        }

        const btnJumpBookmark = document.getElementById('btn-jump-bookmark');
        if (btnJumpBookmark) {
            btnJumpBookmark.addEventListener('click', () => {
                this.jumpToBookmarkFromDetail();
            });
        }

        const btnCloseBookmarkDetail = document.getElementById('btn-close-bookmark-detail');
        if (btnCloseBookmarkDetail) {
            btnCloseBookmarkDetail.addEventListener('click', () => {
                this.hideBookmarkDetailModal();
            });
        }

        const btnCloseBookDetail = document.getElementById('btn-close-book-detail');
        if (btnCloseBookDetail) {
            btnCloseBookDetail.addEventListener('click', () => {
                this.hideBookDetailModal();
            });
        }
        
        this.bindSearchEvents();
        this.bindExportEvents();
    },
    
    currentDetailBookId: null,
    
    showBookDetail(bookId) {
        const book = Storage.getBook(bookId);
        if (!book) return;

        this.currentDetailBookId = bookId;

        const modalTitle = document.getElementById('book-detail-title');
        if (modalTitle) {
            modalTitle.textContent = `📖 ${book.title}`;
        }

        document.getElementById('book-detail-name').textContent = book.title || '-';
        document.getElementById('book-detail-author').textContent = book.author || '-';
        document.getElementById('book-detail-type').textContent = book.fileType || '-';
        document.getElementById('book-detail-added').textContent = book.addedAt ? this.formatDateTime(book.addedAt) : '-';
        document.getElementById('book-detail-last-read').textContent = book.lastReadAt ? this.formatDateTime(book.lastReadAt) : '从未打开';
        document.getElementById('book-detail-progress').textContent = `${(book.progress || 0).toFixed(1)}%`;

        const totalReadingTime = Storage.getReadingTime(bookId);
        document.getElementById('book-detail-total-time').textContent = this.formatTime(totalReadingTime);

        const thoughts = Storage.getThoughtsByBook(bookId);
        const bookmarks = Storage.getBookmarksByBook(bookId);
        document.getElementById('book-detail-thought-count').textContent = thoughts.length;
        document.getElementById('book-detail-bookmark-count').textContent = bookmarks.length;

        const dailyStats = Storage.getAllTimeStats();
        const bookDailyStats = dailyStats.books[bookId];
        const readCount = bookDailyStats ? Object.keys(bookDailyStats.daily).length : 0;
        document.getElementById('book-detail-read-count').textContent = readCount;

        this.loadBookDetailSessions(bookId);

        this.showModal('book-detail-modal');
    },
    
    loadBookDetailSessions(bookId) {
        const container = document.getElementById('book-detail-sessions');
        if (!container) return;

        const dailyStats = Storage.getAllTimeStats();
        const bookDailyStats = dailyStats.books[bookId];
        const thoughts = Storage.getThoughtsByBook(bookId);
        const bookmarks = Storage.getBookmarksByBook(bookId);

        if (!bookDailyStats || Object.keys(bookDailyStats.daily).length === 0) {
            container.innerHTML = '<div class="book-detail-empty">暂无阅读记录</div>';
            return;
        }

        const sessionsByDate = {};

        Object.keys(bookDailyStats.daily).forEach(dateKey => {
            if (!sessionsByDate[dateKey]) {
                sessionsByDate[dateKey] = {
                    date: dateKey,
                    duration: bookDailyStats.daily[dateKey],
                    thoughts: [],
                    bookmarks: []
                };
            }
        });

        thoughts.forEach(thought => {
            const dateKey = this.getDateKeyFromTimestamp(thought.createdAt);
            if (sessionsByDate[dateKey]) {
                sessionsByDate[dateKey].thoughts.push(thought);
            } else {
                sessionsByDate[dateKey] = {
                    date: dateKey,
                    duration: 0,
                    thoughts: [thought],
                    bookmarks: []
                };
            }
        });

        bookmarks.forEach(bookmark => {
            const dateKey = this.getDateKeyFromTimestamp(bookmark.createdAt);
            if (sessionsByDate[dateKey]) {
                sessionsByDate[dateKey].bookmarks.push(bookmark);
            } else {
                sessionsByDate[dateKey] = {
                    date: dateKey,
                    duration: 0,
                    thoughts: [],
                    bookmarks: [bookmark]
                };
            }
        });

        const sortedDates = Object.keys(sessionsByDate).sort().reverse();

        let html = '';
        sortedDates.forEach(dateKey => {
            const session = sessionsByDate[dateKey];
            const date = this.formatDate(dateKey);
            
            html += `
                <div class="book-detail-session-item">
                    <div class="book-detail-session-header">
                        <span class="book-detail-session-time">${date}</span>
                        <span class="book-detail-session-duration">⏱️ ${this.formatShortTime(session.duration)}</span>
                    </div>
                    <div class="book-detail-session-stats">
                        <div class="book-detail-session-stat">
                            <span class="book-detail-session-stat-icon">💭</span>
                            <span class="book-detail-session-stat-value">${session.thoughts.length} 个想法</span>
                        </div>
                        <div class="book-detail-session-stat">
                            <span class="book-detail-session-stat-icon">🔖</span>
                            <span class="book-detail-session-stat-value">${session.bookmarks.length} 个书签</span>
                        </div>
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;
    },
    
    getDateKeyFromTimestamp(timestamp) {
        const date = new Date(timestamp);
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    },
    
    formatDate(dateKey) {
        const parts = dateKey.split('-');
        return `${parts[0]}年${parseInt(parts[1])}月${parseInt(parts[2])}日`;
    },
    
    formatDateTime(timestamp) {
        const date = new Date(timestamp);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hour = String(date.getHours()).padStart(2, '0');
        const minute = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day} ${hour}:${minute}`;
    },
    
    formatTime(seconds) {
        if (seconds < 60) return `${seconds}秒`;
        if (seconds < 3600) {
            const mins = Math.floor(seconds / 60);
            const secs = seconds % 60;
            return `${mins}分${secs}秒`;
        }
        const hours = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hours}小时${mins}分${secs}秒`;
    },
    
    hideBookDetailModal() {
        this.currentDetailBookId = null;
        this.hideAllModals();
    },
    
    setFilter(filter) {
        this.currentFilter = filter;
        
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        
        this.loadBookshelf();
    },
    
    getStatusBadge(progress) {
        if (progress === 0) {
            return '<span class="book-status-badge unread">未读</span>';
        } else if (progress >= 100) {
            return '<span class="book-status-badge finished">已读完</span>';
        } else {
            return '<span class="book-status-badge reading">正在读</span>';
        }
    },
    
    handleKeyboard(e) {
        const activeReaderId = ReaderManager.activeReaderId;
        
        switch(e.key) {
            case 'ArrowRight':
            case ' ':
                e.preventDefault();
                ReaderManager.nextPage(activeReaderId);
                break;
            case 'ArrowLeft':
                e.preventDefault();
                ReaderManager.prevPage(activeReaderId);
                break;
            case 'ArrowDown':
                e.preventDefault();
                ReaderManager.nextChapter(activeReaderId);
                break;
            case 'ArrowUp':
                e.preventDefault();
                ReaderManager.prevChapter(activeReaderId);
                break;
            case 'Escape':
                this.switchView('bookshelf');
                break;
        }
    },
    
    switchView(viewName) {
        if (this.currentView === 'reader' && viewName !== 'reader') {
            this.saveReadingSession();
            
            Object.keys(ReaderManager.readers).forEach(id => {
                ReaderManager.closeBook(parseInt(id));
            });
            if (typeof AnnotationManager !== 'undefined' && AnnotationManager.hideToolbar) {
                AnnotationManager.hideToolbar();
            }
        }
        
        this.currentView = viewName;
        
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        
        const targetView = document.getElementById(`${viewName}-view`);
        if (targetView) {
            targetView.classList.add('active');
        }
        
        if (viewName === 'bookshelf') {
            this.loadFolders();
            this.loadBookshelf();
        } else if (viewName === 'history') {
            this.loadHistory();
        } else if (viewName === 'stats') {
            this.loadStats('day');
        } else if (viewName === 'thoughts') {
            this.loadThoughts();
        } else if (viewName === 'reviews') {
            this.loadReviews();
        } else if (viewName === 'bookmarks') {
            this.loadBookmarks();
        }
    },
    
    saveReadingSession() {
        const session = {
            isDualMode: ReaderManager.isDualMode,
            activeReaderId: ReaderManager.activeReaderId,
            readers: {}
        };
        
        Object.keys(ReaderManager.readers).forEach(id => {
            const reader = ReaderManager.readers[id];
            if (reader.currentBook) {
                session.readers[id] = {
                    bookId: reader.currentBook.id,
                    currentChapterIndex: reader.currentChapterIndex,
                    currentPageIndex: reader.currentPageIndex
                };
            }
        });
        
        Storage.saveReadingSession(session);
    },
    
    triggerUpload() {
        document.getElementById('file-input').click();
    },
    
    async handleFileUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        try {
            const book = await Parser.parseFile(file);
            
            if (!book || !book.id || !book.title) {
                throw new Error('文件解析失败，请尝试其他格式');
            }
            
            const existingBooks = Storage.getBooks();
            const existing = existingBooks.find(b => 
                b.title === book.title && b.fileType === book.fileType
            );
            
            let targetBookId = book.id;
            
            if (existing) {
                const overwrite = confirm(`"${book.title}" 已存在于书库中，是否覆盖？`);
                if (!overwrite) {
                    e.target.value = '';
                    return;
                }
                book.progress = existing.progress;
                book.currentChapter = existing.currentChapter;
                book.currentPage = existing.currentPage;
                book.folderId = existing.folderId;
                book.id = existing.id;
                targetBookId = existing.id;
            }
            
            if (this.currentFolder !== 'all') {
                book.folderId = this.currentFolder;
            }
            
            Storage.addBook(book);
            
            const savedBooks = Storage.getBooks();
            const savedBook = savedBooks.find(b => b.id === targetBookId);
            
            if (!savedBook) {
                throw new Error('书籍保存失败，请检查文件大小或尝试其他格式');
            }
            
            if (book.folderId) {
                Storage.addBookToFolder(targetBookId, book.folderId);
            }
            
            this.loadFolders();
            this.loadBookshelf();
            
            e.target.value = '';
            
            const openNow = confirm(`书籍 "${book.title}" 上传成功！是否立即打开？`);
            if (openNow) {
                this.openBook(targetBookId);
            }
            
        } catch (error) {
            console.error('File upload error:', error);
            alert(`上传失败: ${error.message}`);
            e.target.value = '';
        }
    },
    
    loadFolders() {
        const folders = Storage.getFolders();
        const container = document.getElementById('folder-list');
        
        if (folders.length === 0) {
            container.innerHTML = '';
            return;
        }
        
        let html = '';
        folders.forEach(folder => {
            const bookCount = folder.books ? folder.books.length : 0;
            const isActive = this.currentFolder === folder.id ? 'active' : '';
            html += `
                <div class="folder-item ${isActive}" data-folder="${folder.id}" draggable="false">
                    <span class="folder-icon">📁</span>
                    <span class="folder-name">${this.escapeHtml(folder.name)}</span>
                    <span class="folder-count">(${bookCount})</span>
                    <button class="folder-rename" onclick="App.renameFolder('${folder.id}')" title="重命名">✏️</button>
                    <button class="folder-delete" onclick="App.deleteFolder('${folder.id}')">×</button>
                </div>
            `;
        });
        
        container.innerHTML = html;
        
        document.querySelectorAll('.folder-item').forEach(folder => {
            folder.addEventListener('click', (e) => {
                if (e.target.classList.contains('folder-delete')) return;
                if (e.target.classList.contains('folder-rename')) return;
                this.selectFolder(folder.dataset.folder);
            });
            
            folder.addEventListener('dragover', (e) => {
                e.preventDefault();
                folder.classList.add('drag-over');
            });
            
            folder.addEventListener('dragleave', (e) => {
                folder.classList.remove('drag-over');
            });
            
            folder.addEventListener('drop', (e) => {
                e.preventDefault();
                folder.classList.remove('drag-over');
                const bookId = this.draggingBookId;
                const folderId = folder.dataset.folder;
                
                if (bookId && folderId) {
                    if (folderId === 'all') {
                        Storage.addBookToFolder(bookId, null);
                    } else {
                        Storage.addBookToFolder(bookId, folderId);
                    }
                    this.loadFolders();
                    this.loadBookshelf();
                }
                this.draggingBookId = null;
            });
        });
    },
    
    selectFolder(folderId) {
        this.currentFolder = folderId;
        
        document.querySelectorAll('.folder-item').forEach(folder => {
            folder.classList.toggle('active', folder.dataset.folder === folderId);
        });
        
        this.loadBookshelf();
    },
    
    createFolder() {
        const input = document.getElementById('folder-name-input');
        const name = input.value.trim();
        
        if (!name) {
            alert('请输入文件夹名称');
            return;
        }
        
        Storage.addFolder({ name: name });
        this.hideAllModals();
        this.loadFolders();
    },
    
    deleteFolder(folderId) {
        const folder = Storage.getFolders().find(f => f.id === folderId);
        if (!folder) return;
        
        const bookCount = folder.books ? folder.books.length : 0;
        
        let message = `确定要删除文件夹 "${folder.name}" 吗？`;
        if (bookCount > 0) {
            message += `\n该文件夹中有 ${bookCount} 本书籍，删除后书籍将移回"全部书籍"。`;
        }
        
        if (confirm(message)) {
            Storage.removeFolder(folderId);
            if (this.currentFolder === folderId) {
                this.currentFolder = 'all';
            }
            this.loadFolders();
            this.loadBookshelf();
        }
    },
    
    renameFolder(folderId) {
        const folder = Storage.getFolders().find(f => f.id === folderId);
        if (!folder) return;
        
        this.pendingFolderId = folderId;
        const input = document.getElementById('rename-folder-input');
        if (input) {
            input.value = folder.name;
            input.focus();
        }
        this.showModal('rename-folder-modal');
    },
    
    confirmRenameFolder() {
        const input = document.getElementById('rename-folder-input');
        const newName = input ? input.value.trim() : '';
        
        if (!newName) {
            alert('请输入新的文件夹名称');
            return;
        }
        
        if (!this.pendingFolderId) {
            this.hideAllModals();
            return;
        }
        
        Storage.updateFolder(this.pendingFolderId, { name: newName });
        this.pendingFolderId = null;
        this.hideAllModals();
        this.loadFolders();
    },
    
    loadBookshelf() {
        let books = Storage.getBooksByFolderAndStatus(this.currentFolder, this.currentFilter, this.currentSort);
        
        const container = document.getElementById('bookshelf-list');
        
        if (books.length === 0) {
            let emptyMessage = '书架空空如也，快去上传书籍吧！';
            if (this.currentFilter === 'reading') {
                emptyMessage = '暂无正在阅读的书籍';
            } else if (this.currentFilter === 'unread') {
                emptyMessage = '暂无未读的书籍';
            } else if (this.currentFilter === 'finished') {
                emptyMessage = '暂无已读完的书籍';
            } else if (this.currentFolder !== 'all') {
                emptyMessage = '该文件夹为空';
            }
            
            container.innerHTML = `
                <div class="empty-state">
                    <p>${emptyMessage}</p>
                    ${this.currentFolder === 'all' && this.currentFilter === 'all' ? '<button id="btn-upload-empty" class="btn-primary" onclick="App.triggerUpload()">📤 上传第一本书</button>' : ''}
                </div>
            `;
            return;
        }
        
        let html = '';
        books.forEach(book => {
            const progress = book.progress || 0;
            const readingTime = Storage.getReadingTime(book.id);
            html += `
                <div class="book-card" data-id="${book.id}" draggable="true">
                    <div class="book-cover">📖</div>
                    <div class="book-info">
                        <div class="book-title" title="${this.escapeHtml(book.title)}">${this.escapeHtml(book.title)}</div>
                        <div class="book-progress">
                            ${this.getStatusBadge(progress)}
                            ${progress > 0 ? ` 进度: ${progress.toFixed(1)}%` : ' 未阅读'}
                            ${book.author ? ` | ${this.escapeHtml(book.author)}` : ''}
                            ${readingTime > 0 ? `<br>📊 阅读: ${this.formatShortTime(readingTime)}` : ''}
                        </div>
                    </div>
                    <div class="book-card-actions">
                        <button class="btn-icon book-action-btn" onclick="App.openBook('${book.id}')" title="打开书籍">📖</button>
                        <button class="btn-icon book-action-btn" onclick="App.openReviewModal('${book.id}')" title="添加点评">⭐</button>
                        <button class="btn-icon book-action-btn" onclick="App.showBookDetail('${book.id}')" title="查看详情">📊</button>
                        <button class="btn-icon book-action-btn" onclick="App.renameBook('${book.id}')" title="重命名">✏️</button>
                        <button class="btn-icon book-action-btn" onclick="App.moveBook('${book.id}')" title="移动书籍">📁</button>
                        <button class="btn-icon book-action-btn" onclick="App.deleteBook('${book.id}')" title="删除书籍">🗑️</button>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
        
        document.querySelectorAll('.book-card').forEach(card => {
            card.addEventListener('dragstart', (e) => {
                this.draggingBookId = card.dataset.id;
                card.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            });
            
            card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
                this.draggingBookId = null;
            });
        });
    },
    
    formatShortTime(seconds) {
        if (seconds < 60) return `${seconds}秒`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}分钟`;
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return `${hours}小时${minutes}分`;
    },
    
    moveBook(bookId) {
        const folders = Storage.getFolders();
        
        if (folders.length === 0) {
            alert('暂无文件夹，请先创建文件夹');
            return;
        }
        
        let options = folders.map(f => `${f.name} (${f.books ? f.books.length : 0}本)`).join('\n');
        const input = prompt(`请选择目标文件夹（输入序号）：\n0. 移到全部书籍\n${folders.map((f, i) => `${i + 1}. ${f.name}`).join('\n')}`);
        
        if (input === null) return;
        
        const index = parseInt(input);
        if (index === 0) {
            Storage.addBookToFolder(bookId, null);
        } else if (index >= 1 && index <= folders.length) {
            Storage.addBookToFolder(bookId, folders[index - 1].id);
        } else {
            alert('无效的序号');
            return;
        }
        
        this.loadFolders();
        this.loadBookshelf();
    },
    
    goBack() {
        this.switchView('bookshelf');
    },
    
    showBookSelectModal(readerId) {
        const books = Storage.getBooks();
        const container = document.getElementById('book-select-list');
        
        if (books.length === 0) {
            container.innerHTML = '<div class="empty-state"><p>书库为空，请先上传书籍</p></div>';
        } else {
            let html = '';
            books.forEach(book => {
                const progress = book.progress || 0;
                html += `
                    <div class="book-select-item" onclick="App.selectBookForReader('${book.id}', ${readerId})">
                        <span class="book-icon">📖</span>
                        <div class="book-info">
                            <div class="book-title">${this.escapeHtml(book.title)}</div>
                            <div class="book-progress">${this.getStatusBadge(progress)} ${progress > 0 ? `进度: ${progress.toFixed(1)}%` : '未阅读'}</div>
                        </div>
                    </div>
                `;
            });
            container.innerHTML = html;
        }
        
        this.showModal('select-book-modal');
    },
    
    selectBookForReader(bookId, readerId) {
        this.hideAllModals();
        
        const book = Storage.getBook(bookId);
        if (!book) {
            alert('书籍不存在');
            return;
        }
        
        this.openBookInReader(bookId, readerId);
    },
    
    openBookInReader(bookId, readerId) {
        const book = Storage.getBook(bookId);
        if (!book) {
            alert('书籍不存在');
            return;
        }
        
        this.switchView('reader');
        
        ReaderManager.setActiveReader(readerId);
        ReaderManager.loadBook(readerId, book);
    },
    
    continueLastReading() {
        const session = Storage.getReadingSession();
        
        if (session && Object.keys(session.readers).length > 0) {
            this.restoreReadingSession(session);
            return;
        }
        
        const history = Storage.getHistory();
        if (history.length === 0) {
            alert('暂无阅读记录，请先选择一本书开始阅读');
            return;
        }
        
        const lastRead = history[0];
        const book = Storage.getBook(lastRead.id);
        
        if (!book) {
            alert('最近阅读的书籍已不存在');
            return;
        }
        
        this.openBook(book.id);
    },
    
    restoreReadingSession(session) {
        this.switchView('reader');
        
        if (session.isDualMode) {
            ReaderManager.toggleDualMode(true);
        }
        
        if (session.activeReaderId) {
            ReaderManager.setActiveReader(session.activeReaderId);
        }
        
        Object.keys(session.readers).forEach(readerIdStr => {
            const readerId = parseInt(readerIdStr);
            const readerSession = session.readers[readerIdStr];
            const book = Storage.getBook(readerSession.bookId);
            
            if (book) {
                if (session.isDualMode) {
                    ReaderManager.setActiveReader(readerId);
                }
                ReaderManager.loadBook(readerId, book);
            }
        });
    },
    
    openBook(bookId) {
        const book = Storage.getBook(bookId);
        if (!book) {
            alert('书籍不存在');
            return;
        }
        
        if (ReaderManager.isDualMode) {
            const reader1 = ReaderManager.getReader(1);
            const reader2 = ReaderManager.getReader(2);
            
            if (reader1.currentBook && reader2.currentBook) {
                this.pendingBookId = bookId;
                this.askWhichReader();
                return;
            } else if (!reader1.currentBook) {
                this.openBookInReader(bookId, 1);
            } else {
                this.openBookInReader(bookId, 2);
            }
        } else {
            this.openBookInReader(bookId, 1);
        }
    },
    
    askWhichReader() {
        const result = prompt('请选择要在哪个阅读器中打开：\n1. 阅读器 1\n2. 阅读器 2');
        if (result === '1') {
            this.openBookInReader(this.pendingBookId, 1);
        } else if (result === '2') {
            this.openBookInReader(this.pendingBookId, 2);
        }
        this.pendingBookId = null;
    },
    
    renameBook(bookId) {
        const book = Storage.getBook(bookId);
        if (!book) return;
        
        this.pendingBookId = bookId;
        const input = document.getElementById('rename-book-input');
        if (input) {
            input.value = book.title;
            input.focus();
        }
        this.showModal('rename-book-modal');
    },
    
    confirmRenameBook() {
        const input = document.getElementById('rename-book-input');
        const newTitle = input ? input.value.trim() : '';
        
        if (!newTitle) {
            alert('请输入新书名');
            return;
        }
        
        if (!this.pendingBookId) {
            this.hideAllModals();
            return;
        }
        
        const book = Storage.getBook(this.pendingBookId);
        if (book) {
            Storage.updateBook(this.pendingBookId, { title: newTitle });
            this.loadFolders();
            this.loadBookshelf();
        }
        
        this.pendingBookId = null;
        this.hideAllModals();
    },
    
    deleteBook(bookId) {
        const book = Storage.getBook(bookId);
        if (!book) return;
        
        if (confirm(`确定要删除 "${book.title}" 吗？`)) {
            Storage.removeBook(bookId);
            this.loadFolders();
            this.loadBookshelf();
        }
    },
    
    loadHistory() {
        const history = Storage.getHistory();
        const readingTimes = Storage.getAllReadingTime();
        const container = document.getElementById('history-list');
        
        if (history.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>暂无阅读记录</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        history.forEach(item => {
            const date = new Date(item.readAt);
            const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
            const readingTime = readingTimes[item.id] || 0;
            const progress = item.progress || 0;
            
            html += `
                <div class="history-item" onclick="App.openBook('${item.id}')">
                    <div class="book-icon">📖</div>
                    <div class="book-details">
                        <div class="book-name">${this.escapeHtml(item.title)}</div>
                        <div class="book-meta">
                            <span>${this.getStatusBadge(progress)} 进度: ${(item.progress || 0).toFixed(1)}%</span>
                            <span>📊 累计阅读: ${this.formatShortTime(readingTime)}</span>
                            <span>阅读时间: ${dateStr}</span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    },
    
    showChapterList() {
        Reader.showChapterModal();
    },
    
    goToChapterFromModal(chapterIndex) {
        const readerId = ReaderManager.currentChapterModalReader;
        if (readerId) {
            ReaderManager.goToChapter(readerId, chapterIndex);
        }
        this.hideAllModals();
    },
    
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
        }
    },
    
    hideAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
    },
    
    showSidebar() {
        const sidebar = document.getElementById('sidebar-toolbar');
        const overlay = document.getElementById('sidebar-overlay');
        
        if (sidebar) sidebar.classList.remove('hidden');
        if (overlay) overlay.classList.remove('hidden');
        
        this.sidebarVisible = true;
        this.resetSidebarAutoHide();
        this.updateSidebarUI();
    },
    
    hideSidebar() {
        const sidebar = document.getElementById('sidebar-toolbar');
        const overlay = document.getElementById('sidebar-overlay');
        
        if (sidebar) sidebar.classList.add('hidden');
        if (overlay) overlay.classList.add('hidden');
        
        this.sidebarVisible = false;
        this.clearSidebarAutoHide();
    },
    
    toggleSidebar() {
        if (this.sidebarVisible) {
            this.hideSidebar();
        } else {
            this.showSidebar();
        }
    },
    
    resetSidebarAutoHide() {
        this.clearSidebarAutoHide();
        if (this.sidebarVisible) {
            this.sidebarAutoHideTimer = setTimeout(() => {
                this.hideSidebar();
            }, this.sidebarAutoHideDelay);
        }
    },
    
    clearSidebarAutoHide() {
        if (this.sidebarAutoHideTimer) {
            clearTimeout(this.sidebarAutoHideTimer);
            this.sidebarAutoHideTimer = null;
        }
    },
    
    getSidebarTargetReaderIds() {
        const radios = document.querySelectorAll('input[name="sidebar-reader-target"]');
        let target = '1';
        radios.forEach(radio => {
            if (radio.checked) target = radio.value;
        });
        
        if (target === 'both') {
            return [1, 2];
        }
        return [parseInt(target)];
    },
    
    getSidebarDisplayReaderId() {
        const radios = document.querySelectorAll('input[name="sidebar-reader-target"]');
        let target = '1';
        radios.forEach(radio => {
            if (radio.checked) target = radio.value;
        });
        
        if (target === 'both') {
            return ReaderManager.activeReaderId;
        }
        return parseInt(target);
    },
    
    updateSidebarUI() {
        const readerId = this.getSidebarDisplayReaderId();
        const reader = ReaderManager.getReader(readerId);
        if (!reader) return;
        
        const fontSizeDisplay = document.querySelector('.font-size-display[data-reader="1"]');
        const fontSizeSlider = document.querySelector('.font-size-slider-sidebar[data-reader="1"]');
        const lineHeightSlider = document.querySelector('.line-height-slider-sidebar[data-reader="1"]');
        const lineHeightDisplay = document.querySelector('.line-height-display[data-reader="1"]');
        const speedValueDisplay = document.querySelector('.speed-value-display[data-reader="1"]');
        const progressSlider = document.querySelector('.sidebar-progress-slider[data-reader="1"]');
        const progressText = document.querySelector('.sidebar-progress-text');
        const playBtn = document.querySelector('.play-btn-sidebar[data-reader="1"]');
        
        if (fontSizeDisplay) fontSizeDisplay.textContent = `${reader.settings.fontSize}px`;
        if (fontSizeSlider) fontSizeSlider.value = reader.settings.fontSize;
        if (lineHeightSlider) lineHeightSlider.value = reader.settings.lineHeight;
        if (lineHeightDisplay) lineHeightDisplay.textContent = reader.settings.lineHeight;
        if (speedValueDisplay) speedValueDisplay.textContent = reader.settings.autoScrollSpeed;
        
        const themeBtns = document.querySelectorAll('.sidebar-theme-btn');
        themeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === reader.settings.theme);
        });
        
        const currentWidth = reader.settings.contentWidth;
        const widthDisplay = document.querySelector('.width-value-display[data-reader="1"]');
        const widthSlider = document.querySelector('.width-slider-sidebar[data-reader="1"]');
        
        if (widthDisplay) {
            widthDisplay.textContent = currentWidth;
        }
        
        if (widthSlider && currentWidth !== '100%') {
            const widthValue = this.parseWidthValue(currentWidth);
            if (!isNaN(widthValue)) {
                widthSlider.value = widthValue;
            }
        }
        
        this.updateWidthPresetButtons(currentWidth);
        
        if (playBtn) {
            if (reader.isPlaying) {
                playBtn.textContent = '⏸️ 暂停';
            } else {
                playBtn.textContent = '▶️ 播放';
            }
        }
    },
    
    parseWidthValue(width) {
        if (!width) return 800;
        if (width === '100%') return 800;
        return parseInt(width.replace('px', '')) || 800;
    },
    
    calculatePresetWidth(preset, isDualMode, containerWidth) {
        const baseWidth = isDualMode ? (containerWidth / 2) : containerWidth;
        const padding = 80;
        const availableWidth = Math.max(500, baseWidth - padding);
        
        let width;
        switch (preset) {
            case 'narrow':
                width = Math.round(availableWidth * 0.5);
                width = Math.max(400, width);
                break;
            case 'medium':
                width = Math.round(availableWidth * 0.7);
                width = Math.max(550, width);
                break;
            case 'wide':
                width = Math.round(availableWidth * 0.9);
                width = Math.max(700, width);
                break;
            default:
                width = Math.round(availableWidth * 0.7);
                width = Math.max(550, width);
        }
        
        width = Math.min(1200, Math.round(width / 50) * 50);
        
        return width;
    },
    
    getPresetFromWidth(width, isDualMode, containerWidth) {
        if (width === '100%') {
            return 'auto';
        }
        
        const widthValue = this.parseWidthValue(width);
        const baseWidth = isDualMode ? (containerWidth / 2) : containerWidth;
        const padding = 80;
        const availableWidth = Math.max(500, baseWidth - padding);
        
        let narrowTarget = Math.round(availableWidth * 0.5);
        narrowTarget = Math.max(400, narrowTarget);
        narrowTarget = Math.min(1200, Math.round(narrowTarget / 50) * 50);
        
        let mediumTarget = Math.round(availableWidth * 0.7);
        mediumTarget = Math.max(550, mediumTarget);
        mediumTarget = Math.min(1200, Math.round(mediumTarget / 50) * 50);
        
        let wideTarget = Math.round(availableWidth * 0.9);
        wideTarget = Math.max(700, wideTarget);
        wideTarget = Math.min(1200, Math.round(wideTarget / 50) * 50);
        
        const distNarrow = Math.abs(widthValue - narrowTarget);
        const distMedium = Math.abs(widthValue - mediumTarget);
        const distWide = Math.abs(widthValue - wideTarget);
        
        if (distNarrow <= distMedium && distNarrow <= distWide) {
            return 'narrow';
        } else if (distMedium <= distNarrow && distMedium <= distWide) {
            return 'medium';
        } else {
            return 'wide';
        }
    },
    
    updateWidthPresetButtons(width) {
        const presetBtns = document.querySelectorAll('.width-preset-btn');
        
        const readerContainer = document.getElementById('reader-container');
        const isDualMode = ReaderManager.isDualMode;
        let containerWidth = 800;
        
        if (readerContainer) {
            containerWidth = readerContainer.clientWidth;
        }
        
        const currentPreset = this.getPresetFromWidth(width, isDualMode, containerWidth);
        
        presetBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.preset === currentPreset);
        });
    },
    
    updateSidebarProgress(progress) {
        const progressSlider = document.querySelector('.sidebar-progress-slider[data-reader="1"]');
        const progressText = document.querySelector('.sidebar-progress-text');
        
        if (progressSlider) progressSlider.value = progress.toFixed(2);
        if (progressText) progressText.textContent = `${progress.toFixed(1)}%`;
    },
    
    updateSidebarReadingTime() {
        const currentTimeEl = document.getElementById('sidebar-current-time');
        const totalTimeEl = document.getElementById('sidebar-total-time');
        
        if (currentTimeEl) {
            currentTimeEl.textContent = ReaderManager.formatTime(ReaderManager.currentReadingTime);
        }
        
        if (totalTimeEl) {
            let totalTime = 0;
            Object.values(ReaderManager.readers).forEach(reader => {
                if (reader.currentBook) {
                    totalTime += Storage.getReadingTime(reader.currentBook.id);
                }
            });
            totalTimeEl.textContent = ReaderManager.formatTime(totalTime + ReaderManager.currentReadingTime);
        }
    },
    
    getLastNDays(n) {
        const days = [];
        const now = new Date();
        for (let i = n - 1; i >= 0; i--) {
            const date = new Date(now);
            date.setDate(date.getDate() - i);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            days.push({
                key: `${year}-${month}-${day}`,
                label: `${month}-${day}`
            });
        }
        return days;
    },
    
    getLastNMonths(n) {
        const months = [];
        const now = new Date();
        for (let i = n - 1; i >= 0; i--) {
            const date = new Date(now);
            date.setMonth(date.getMonth() - i);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            months.push({
                key: `${year}-${month}`,
                label: `${year}-${month}`
            });
        }
        return months;
    },
    
    getLastNYears(n) {
        const years = [];
        const now = new Date();
        const currentYear = now.getFullYear();
        for (let i = n - 1; i >= 0; i--) {
            const year = currentYear - i;
            years.push({
                key: `${year}`,
                label: `${year}年`
            });
        }
        return years;
    },
    
    loadStats(period) {
        const statsTotalTime = document.getElementById('stats-total-time');
        const statsBookCount = document.getElementById('stats-book-count');
        const statsChart = document.getElementById('stats-chart');
        const statsDetails = document.getElementById('stats-details');
        
        const allReadingTime = Storage.getAllReadingTime();
        const books = Storage.getBooks();
        
        let totalTime = 0;
        Object.values(allReadingTime).forEach(time => {
            totalTime += time;
        });
        
        if (statsTotalTime) {
            statsTotalTime.textContent = ReaderManager.formatTime(totalTime);
        }
        if (statsBookCount) {
            statsBookCount.textContent = Object.keys(allReadingTime).length;
        }
        
        if (period === 'day') {
            this.renderDayStats();
        } else if (period === 'month') {
            this.renderMonthStats();
        } else if (period === 'year') {
            this.renderYearStats();
        }
    },
    
    renderDayStats() {
        const statsChart = document.getElementById('stats-chart');
        const statsDetails = document.getElementById('stats-details');
        const books = Storage.getBooks();
        
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const todayKey = `${year}-${month}-${day}`;
        
        const dayStats = Storage.getDailyStats(todayKey);
        
        const booksWithTime = [];
        Object.keys(dayStats.books).forEach(bookId => {
            const book = books.find(b => b.id === bookId);
            if (book && dayStats.books[bookId] > 0) {
                booksWithTime.push({
                    id: bookId,
                    title: book.title,
                    time: dayStats.books[bookId]
                });
            }
        });
        booksWithTime.sort((a, b) => b.time - a.time);
        
        const data = booksWithTime.map(b => b.time);
        const labels = booksWithTime.map(b => ({
            key: b.id,
            label: b.title.length > 8 ? b.title.substring(0, 8) + '...' : b.title
        }));
        
        const chartTitle = '今日各书籍阅读时长';
        
        if (statsChart) {
            this.renderPieChart(data, labels, chartTitle);
        }
        
        if (statsDetails) {
            if (booksWithTime.length === 0) {
                statsDetails.innerHTML = '<div class="stats-empty">今日暂无阅读数据</div>';
            } else {
                let html = '';
                booksWithTime.forEach(book => {
                    html += `
                        <div class="stats-detail-item" onclick="App.openBook('${book.id}')">
                            <div class="stats-detail-info">
                                <span class="stats-detail-icon">📖</span>
                                <div class="stats-detail-text">
                                    <div class="stats-detail-title">${this.escapeHtml(book.title)}</div>
                                </div>
                            </div>
                            <span class="stats-detail-time">${ReaderManager.formatTime(book.time)}</span>
                        </div>
                    `;
                });
                statsDetails.innerHTML = html;
            }
        }
    },
    
    renderMonthStats() {
        const statsChart = document.getElementById('stats-chart');
        const statsDetails = document.getElementById('stats-details');
        const books = Storage.getBooks();
        
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        
        const dailyData = [];
        const labels = [];
        let maxTime = 0;
        let totalTime = 0;
        const bookIds = new Set();
        
        for (let day = 1; day <= daysInMonth; day++) {
            const dayStr = String(day).padStart(2, '0');
            const monthStr = String(month + 1).padStart(2, '0');
            const dateKey = `${year}-${monthStr}-${dayStr}`;
            const dayStats = Storage.getDailyStats(dateKey);
            
            dailyData.push(dayStats.total);
            labels.push({ key: dateKey, label: `${day}日` });
            
            if (dayStats.total > maxTime) {
                maxTime = dayStats.total;
            }
            totalTime += dayStats.total;
            
            Object.keys(dayStats.books).forEach(bookId => bookIds.add(bookId));
        }
        
        const avgTime = daysInMonth > 0 ? totalTime / daysInMonth : 0;
        
        const chartHeight = 200;
        const yAxisMax = maxTime > 0 ? maxTime * 1.2 : 1;
        
        if (statsChart) {
            let barsHtml = '';
            
            dailyData.forEach((value, index) => {
                const heightPx = yAxisMax > 0 ? (value / yAxisMax) * chartHeight : 0;
                const label = labels[index];
                
                barsHtml += `
                    <div class="stats-chart-bar-container">
                        <span class="stats-chart-value">${this.formatShortTime(value)}</span>
                        <div class="stats-chart-bar" style="height: ${Math.max(heightPx, 4)}px"></div>
                        <span class="stats-chart-label">${label.label}</span>
                    </div>
                `;
            });
            
            const avgLinePx = yAxisMax > 0 ? (avgTime / yAxisMax) * chartHeight : 0;
            
            statsChart.innerHTML = `
                <div class="stats-chart-title">本月每日阅读时长</div>
                <div class="stats-chart-info-row">
                    <span class="stats-chart-info">总阅读: ${ReaderManager.formatTime(totalTime)}</span>
                    <span class="stats-chart-info">日均: ${ReaderManager.formatTime(Math.floor(avgTime))}</span>
                </div>
                <div class="stats-chart-bars-wrapper">
                    <div class="stats-chart-y-axis" style="height: ${chartHeight}px">
                        <span class="stats-chart-y-label">${this.formatShortTime(Math.floor(yAxisMax))}</span>
                        <span class="stats-chart-y-label">${this.formatShortTime(Math.floor(yAxisMax * 0.75))}</span>
                        <span class="stats-chart-y-label">${this.formatShortTime(Math.floor(yAxisMax * 0.5))}</span>
                        <span class="stats-chart-y-label">${this.formatShortTime(Math.floor(yAxisMax * 0.25))}</span>
                        <span class="stats-chart-y-label">0</span>
                    </div>
                    <div class="stats-chart-bars-container">
                        <div class="stats-chart-avg-line" style="bottom: ${avgLinePx}px">
                            <span class="stats-chart-avg-label">日均 ${this.formatShortTime(Math.floor(avgTime))}</span>
                        </div>
                        <div class="stats-chart-bars">${barsHtml}</div>
                    </div>
                </div>
            `;
        }
        
        if (statsDetails) {
            const booksWithTime = [];
            bookIds.forEach(bookId => {
                const book = books.find(b => b.id === bookId);
                if (book) {
                    let time = 0;
                    for (let day = 1; day <= daysInMonth; day++) {
                        const dayStr = String(day).padStart(2, '0');
                        const monthStr = String(month + 1).padStart(2, '0');
                        const dateKey = `${year}-${monthStr}-${dayStr}`;
                        const dayStats = Storage.getDailyStats(dateKey);
                        time += dayStats.books[bookId] || 0;
                    }
                    if (time > 0) {
                        booksWithTime.push({
                            id: bookId,
                            title: book.title,
                            time: time
                        });
                    }
                }
            });
            booksWithTime.sort((a, b) => b.time - a.time);
            
            if (booksWithTime.length === 0) {
                statsDetails.innerHTML = '<div class="stats-empty">本月暂无阅读数据</div>';
            } else {
                let html = '';
                booksWithTime.forEach(book => {
                    html += `
                        <div class="stats-detail-item" onclick="App.openBook('${book.id}')">
                            <div class="stats-detail-info">
                                <span class="stats-detail-icon">📖</span>
                                <div class="stats-detail-text">
                                    <div class="stats-detail-title">${this.escapeHtml(book.title)}</div>
                                </div>
                            </div>
                            <span class="stats-detail-time">${ReaderManager.formatTime(book.time)}</span>
                        </div>
                    `;
                });
                statsDetails.innerHTML = html;
            }
        }
    },
    
    renderYearStats() {
        const statsChart = document.getElementById('stats-chart');
        const statsDetails = document.getElementById('stats-details');
        const books = Storage.getBooks();
        
        const today = new Date();
        const year = today.getFullYear();
        const yearKey = `${year}`;
        
        const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
        const monthlyData = [];
        const labels = [];
        const bookIds = new Set();
        
        for (let month = 0; month < 12; month++) {
            const monthStr = String(month + 1).padStart(2, '0');
            const monthKey = `${year}-${monthStr}`;
            const monthStats = Storage.getMonthlyStats(monthKey);
            
            if (monthStats.total > 0) {
                monthlyData.push(monthStats.total);
                labels.push({ key: monthKey, label: months[month] });
                
                Object.keys(monthStats.books).forEach(bookId => bookIds.add(bookId));
            }
        }
        
        const chartTitle = `${year}年各月阅读时长`;
        
        if (statsChart) {
            this.renderPieChart(monthlyData, labels, chartTitle);
        }
        
        if (statsDetails) {
            const booksWithTime = [];
            bookIds.forEach(bookId => {
                const book = books.find(b => b.id === bookId);
                if (book) {
                    const yearStats = Storage.getYearlyStats(yearKey);
                    const time = yearStats.books[bookId] || 0;
                    if (time > 0) {
                        booksWithTime.push({
                            id: bookId,
                            title: book.title,
                            time: time
                        });
                    }
                }
            });
            booksWithTime.sort((a, b) => b.time - a.time);
            
            if (booksWithTime.length === 0) {
                statsDetails.innerHTML = '<div class="stats-empty">本年暂无阅读数据</div>';
            } else {
                let html = '';
                booksWithTime.forEach(book => {
                    html += `
                        <div class="stats-detail-item" onclick="App.openBook('${book.id}')">
                            <div class="stats-detail-info">
                                <span class="stats-detail-icon">📖</span>
                                <div class="stats-detail-text">
                                    <div class="stats-detail-title">${this.escapeHtml(book.title)}</div>
                                </div>
                            </div>
                            <span class="stats-detail-time">${ReaderManager.formatTime(book.time)}</span>
                        </div>
                    `;
                });
                statsDetails.innerHTML = html;
            }
        }
    },
    
    renderStatsChart(data, labels, title) {
        const statsChart = document.getElementById('stats-chart');
        if (!statsChart) return;
        
        const isBookView = title === '各书籍阅读时长';
        
        if (isBookView) {
            this.renderPieChart(data, labels, title);
        } else {
            const maxValue = Math.max(...data, 1);
            
            let barsHtml = '';
            data.forEach((value, index) => {
                const heightPercent = maxValue > 0 ? (value / maxValue) * 100 : 0;
                const label = labels[index];
                barsHtml += `
                    <div class="stats-chart-bar-container">
                        <span class="stats-chart-value">${this.formatShortTime(value)}</span>
                        <div class="stats-chart-bar" style="height: ${Math.max(heightPercent, 2)}%"></div>
                        <span class="stats-chart-label">${label.label}</span>
                    </div>
                `;
            });
            
            statsChart.innerHTML = `
                <div class="stats-chart-title">${title}</div>
                <div class="stats-chart-bars">${barsHtml}</div>
            `;
        }
    },
    
    renderPieChart(data, labels, title) {
        const statsChart = document.getElementById('stats-chart');
        if (!statsChart) return;
        
        const totalTime = data.reduce((sum, val) => sum + val, 0);
        
        if (totalTime === 0) {
            statsChart.innerHTML = `
                <div class="stats-chart-title">${title}</div>
                <div class="stats-empty">暂无阅读数据</div>
            `;
            return;
        }
        
        const colors = [
            '#4a90d9', '#e74c3c', '#27ae60', '#f39c12', '#9b59b6',
            '#1abc9c', '#e67e22', '#34495e', '#16a085', '#c0392b',
            '#2980b9', '#8e44ad', '#f1c40f', '#2ecc71', '#e91e63'
        ];
        
        let cumulativeAngle = 0;
        let segmentsHtml = '';
        let legendHtml = '';
        let svgContent = '';
        const centerX = 150;
        const centerY = 150;
        const radius = 120;
        
        data.forEach((value, index) => {
            const percentage = (value / totalTime) * 100;
            let angle = (value / totalTime) * 360;
            const color = colors[index % colors.length];
            const label = labels[index];
            
            const startAngle = cumulativeAngle;
            let endAngle = cumulativeAngle + angle;
            
            if (angle > 359.9) {
                endAngle = startAngle + 359.9;
            }
            
            const startRad = (startAngle - 90) * Math.PI / 180;
            const endRad = (endAngle - 90) * Math.PI / 180;
            
            const x1 = centerX + radius * Math.cos(startRad);
            const y1 = centerY + radius * Math.sin(startRad);
            const x2 = centerX + radius * Math.cos(endRad);
            const y2 = centerY + radius * Math.sin(endRad);
            
            const largeArc = angle > 180 ? 1 : 0;
            
            if (value > 0) {
                if (angle > 359.9) {
                    svgContent += `
                        <circle cx="${centerX}" cy="${centerY}" r="${radius}" 
                                fill="${color}" 
                                data-index="${index}"
                                class="pie-segment"/>
                    `;
                } else {
                    svgContent += `
                        <path d="M ${centerX},${centerY} L ${x1},${y1} A ${radius},${radius} 0 ${largeArc},1 ${x2},${y2} Z" 
                              fill="${color}" 
                              data-index="${index}"
                              class="pie-segment"/>
                    `;
                }
                
                const midAngle = (startAngle + endAngle) / 2;
                const midRad = (midAngle - 90) * Math.PI / 180;
                const labelRadius = radius * 0.7;
                const labelX = centerX + labelRadius * Math.cos(midRad);
                const labelY = centerY + labelRadius * Math.sin(midRad);
                
                if (angle > 15) {
                    svgContent += `
                        <text x="${labelX}" y="${labelY}" 
                              text-anchor="middle" 
                              dominant-baseline="middle"
                              fill="white"
                              font-size="11"
                              font-weight="bold">
                            ${percentage.toFixed(1)}%
                        </text>
                    `;
                }
            }
            
            cumulativeAngle += angle;
            
            legendHtml += `
                <div class="pie-legend-item" data-index="${index}">
                    <span class="pie-legend-color" style="background: ${color}"></span>
                    <span class="pie-legend-label">${this.escapeHtml(label.label)}</span>
                    <span class="pie-legend-value">${this.formatShortTime(value)}</span>
                </div>
            `;
        });
        
        statsChart.innerHTML = `
            <div class="stats-chart-title">${title}</div>
            <div class="pie-chart-container">
                <div class="pie-chart-wrapper">
                    <svg width="300" height="300" viewBox="0 0 300 300">
                        ${svgContent}
                    </svg>
                    <div class="pie-total-time">
                        <span class="pie-total-label">总阅读时长</span>
                        <span class="pie-total-value">${ReaderManager.formatTime(totalTime)}</span>
                    </div>
                </div>
                <div class="pie-chart-legend">
                    ${legendHtml}
                </div>
            </div>
        `;
    },
    
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
    
    loadThoughts() {
        const filterSelect = document.getElementById('thoughts-filter-select');
        const sortSelect = document.getElementById('thoughts-sort-select');
        const container = document.getElementById('thoughts-list');
        const dateFilterInfo = document.getElementById('date-filter-info');
        const selectedDateText = document.getElementById('selected-date-text');
        
        if (!container) return;
        
        this.populateThoughtFilterSelect();
        
        const filterValue = filterSelect ? filterSelect.value : 'all';
        const sortValue = sortSelect ? sortSelect.value : 'newest';
        
        let thoughts = [];
        
        if (filterValue === 'all') {
            thoughts = Storage.getAllThoughtsSorted(sortValue);
        } else {
            thoughts = Storage.getThoughtsByBookSorted(filterValue, sortValue === 'book' ? 'newest' : sortValue);
        }
        
        if (this.selectedDate) {
            const dateKey = this.selectedDate;
            thoughts = thoughts.filter(thought => {
                const thoughtDate = new Date(thought.createdAt);
                const thoughtDateKey = `${thoughtDate.getFullYear()}-${String(thoughtDate.getMonth() + 1).padStart(2, '0')}-${String(thoughtDate.getDate()).padStart(2, '0')}`;
                return thoughtDateKey === dateKey;
            });
        }
        
        if (dateFilterInfo && selectedDateText) {
            if (this.selectedDate) {
                dateFilterInfo.classList.remove('hidden');
                const parts = this.selectedDate.split('-');
                selectedDateText.textContent = `${parts[0]}年${parseInt(parts[1])}月${parseInt(parts[2])}日`;
            } else {
                dateFilterInfo.classList.add('hidden');
            }
        }
        
        if (thoughts.length === 0) {
            let emptyMessage = '暂无想法记录';
            if (this.selectedDate) {
                emptyMessage = '该日期暂无想法记录';
            }
            container.innerHTML = `
                <div class="thought-empty">
                    <p>${emptyMessage}</p>
                    <p style="font-size: 13px; margin-top: 8px;">在阅读时选中文字，点击"💭"按钮添加想法</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        thoughts.forEach(thought => {
            const book = Storage.getBook(thought.bookId);
            const bookTitle = book ? book.title : '未知书籍';
            const date = new Date(thought.createdAt);
            const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
            
            html += `
                <div class="thought-item" onclick="App.showThoughtDetail('${thought.id}', '${thought.bookId}')">
                    <div class="thought-header">
                        <div class="thought-book-info">
                            <div class="thought-book-title">📖 ${this.escapeHtml(bookTitle)}</div>
                            <div class="thought-chapter">📑 ${this.escapeHtml(thought.chapterTitle || '未知章节')}</div>
                        </div>
                        <div class="thought-time">${dateStr}</div>
                    </div>
                    <div class="thought-highlighted-text">${this.escapeHtml(thought.text || '')}</div>
                    <div class="thought-content">${this.escapeHtml(thought.content || '')}</div>
                </div>
            `;
        });
        
        container.innerHTML = html;
    },
    
    populateThoughtFilterSelect() {
        const filterSelect = document.getElementById('thoughts-filter-select');
        if (!filterSelect) return;
        
        const currentValue = filterSelect.value;
        
        const booksWithThoughts = Storage.getBooksWithThoughts();
        
        let optionsHtml = '<option value="all">全部书籍</option>';
        booksWithThoughts.forEach(book => {
            optionsHtml += `<option value="${book.id}">${this.escapeHtml(book.title)} (${book.thoughtCount})</option>`;
        });
        
        filterSelect.innerHTML = optionsHtml;
        
        if (currentValue && currentValue !== 'all') {
            filterSelect.value = currentValue;
        }
    },
    
    toggleCalendar() {
        const calendar = document.getElementById('thoughts-calendar');
        if (calendar) {
            calendar.classList.toggle('hidden');
            if (!calendar.classList.contains('hidden')) {
                this.renderCalendar();
            }
        }
    },
    
    renderCalendar() {
        const calendarTitle = document.getElementById('calendar-title');
        const calendarDays = document.getElementById('calendar-days');
        
        if (!calendarTitle || !calendarDays) return;
        
        const months = ['一月', '二月', '三月', '四月', '五月', '六月', 
                       '七月', '八月', '九月', '十月', '十一月', '十二月'];
        
        calendarTitle.textContent = `${this.calendarYear}年 ${months[this.calendarMonth]}`;
        
        const firstDay = new Date(this.calendarYear, this.calendarMonth, 1);
        const lastDay = new Date(this.calendarYear, this.calendarMonth + 1, 0);
        const startingDay = firstDay.getDay();
        const totalDays = lastDay.getDate();
        
        const thoughtDates = this.getThoughtDates();
        const today = new Date();
        const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        
        let html = '';
        
        const prevMonth = new Date(this.calendarYear, this.calendarMonth, 0);
        const prevMonthDays = prevMonth.getDate();
        for (let i = startingDay - 1; i >= 0; i--) {
            const day = prevMonthDays - i;
            html += `<div class="calendar-day other-month">${day}</div>`;
        }
        
        for (let day = 1; day <= totalDays; day++) {
            const dateKey = `${this.calendarYear}-${String(this.calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const hasThoughts = thoughtDates.has(dateKey);
            const isSelected = this.selectedDate === dateKey;
            const isToday = todayKey === dateKey;
            
            let classes = 'calendar-day';
            if (hasThoughts) classes += ' has-thoughts';
            if (isSelected) classes += ' selected';
            if (isToday) classes += ' today';
            
            html += `<div class="${classes}" data-date="${dateKey}" onclick="App.selectDate('${dateKey}')">${day}</div>`;
        }
        
        const remainingDays = 42 - (startingDay + totalDays);
        for (let day = 1; day <= remainingDays; day++) {
            html += `<div class="calendar-day other-month">${day}</div>`;
        }
        
        calendarDays.innerHTML = html;
    },
    
    getThoughtDates() {
        const allThoughts = Storage.getAllThoughtsSorted('newest');
        const dates = new Set();
        
        allThoughts.forEach(thought => {
            const date = new Date(thought.createdAt);
            const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            dates.add(dateKey);
        });
        
        return dates;
    },
    
    prevMonth() {
        this.calendarMonth--;
        if (this.calendarMonth < 0) {
            this.calendarMonth = 11;
            this.calendarYear--;
        }
        this.renderCalendar();
    },
    
    nextMonth() {
        this.calendarMonth++;
        if (this.calendarMonth > 11) {
            this.calendarMonth = 0;
            this.calendarYear++;
        }
        this.renderCalendar();
    },
    
    selectDate(dateKey) {
        this.selectedDate = dateKey;
        this.renderCalendar();
        this.loadThoughts();
    },
    
    clearDateFilter() {
        this.selectedDate = null;
        this.renderCalendar();
        this.loadThoughts();
    },
    
    currentThoughtDetail: null,
    
    showThoughtDetail(thoughtId, bookId) {
        const thought = Storage.getThought(bookId, thoughtId);
        if (!thought) return;
        
        this.currentThoughtDetail = { id: thoughtId, bookId: bookId };
        
        const book = Storage.getBook(bookId);
        const bookTitle = book ? book.title : '未知书籍';
        const date = new Date(thought.createdAt);
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        
        const bookEl = document.getElementById('thought-detail-book');
        const chapterEl = document.getElementById('thought-detail-chapter');
        const timeEl = document.getElementById('thought-detail-time');
        const textEl = document.getElementById('thought-detail-text');
        const thoughtEl = document.getElementById('thought-detail-thought');
        
        if (bookEl) bookEl.textContent = bookTitle;
        if (chapterEl) chapterEl.textContent = thought.chapterTitle || '未知章节';
        if (timeEl) timeEl.textContent = dateStr;
        if (textEl) textEl.textContent = thought.text || '';
        if (thoughtEl) thoughtEl.textContent = thought.content || '';
        
        this.showModal('thought-detail-modal');
    },
    
    editCurrentThought() {
        if (!this.currentThoughtDetail) return;
        
        const thoughtId = this.currentThoughtDetail.id;
        const bookId = this.currentThoughtDetail.bookId;
        
        this.hideThoughtDetailModal();
        AnnotationManager.openThoughtEditModal(thoughtId, bookId);
    },
    
    deleteCurrentThought() {
        if (!this.currentThoughtDetail) return;
        
        if (confirm('确定要删除这个想法吗？')) {
            const thoughtId = this.currentThoughtDetail.id;
            const bookId = this.currentThoughtDetail.bookId;
            
            this.removeThoughtMarkersFromDOM(thoughtId);
            
            Storage.removeThought(bookId, thoughtId);
            this.hideThoughtDetailModal();
            this.loadThoughts();
        }
    },
    
    removeThoughtMarkersFromDOM(thoughtId) {
        const thoughtElements = document.querySelectorAll(`span[data-thought-id="${thoughtId}"]`);
        thoughtElements.forEach(element => {
            const parent = element.parentNode;
            const textNode = document.createTextNode(element.textContent);
            parent.replaceChild(textNode, element);
            if (parent) {
                parent.normalize();
            }
        });
    },
    
    hideThoughtDetailModal() {
        const modal = document.getElementById('thought-detail-modal');
        if (modal) {
            modal.classList.remove('active');
        }
        this.currentThoughtDetail = null;
    },

    currentReviewDetail: null,
    currentReviewBookId: null,
    currentReviewRating: 0,
    currentEditingReviewId: null,

    openReviewModal(bookId) {
        const book = Storage.getBook(bookId);
        if (!book) return;

        this.currentReviewBookId = bookId;
        this.currentReviewRating = 0;
        this.currentEditingReviewId = null;

        const modalTitle = document.getElementById('review-modal-title');
        const contentInput = document.getElementById('review-content-input');
        const starsContainer = document.getElementById('review-rating');

        if (modalTitle) {
            modalTitle.textContent = `点评: ${book.title}`;
        }
        if (contentInput) {
            contentInput.value = '';
            contentInput.focus();
        }

        this.resetRatingStars();

        const modal = document.getElementById('review-modal');
        if (modal) {
            modal.classList.add('active');
        }
    },

    resetRatingStars() {
        const stars = document.querySelectorAll('#review-rating .star');
        stars.forEach(star => {
            star.textContent = '☆';
            star.classList.remove('active');
        });
    },

    updateRating(rating) {
        this.currentReviewRating = rating;
        const stars = document.querySelectorAll('#review-rating .star');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.textContent = '★';
                star.classList.add('active');
            } else {
                star.textContent = '☆';
                star.classList.remove('active');
            }
        });
    },

    previewRating(rating) {
        const stars = document.querySelectorAll('#review-rating .star');
        stars.forEach((star, index) => {
            if (index < rating) {
                star.textContent = '★';
                star.classList.add('active');
            } else {
                star.textContent = '☆';
                star.classList.remove('active');
            }
        });
    },

    saveReview() {
        const contentInput = document.getElementById('review-content-input');
        if (!contentInput || !this.currentReviewBookId) return;

        const content = contentInput.value.trim();

        if (this.currentEditingReviewId) {
            Storage.updateReview(
                this.currentReviewBookId,
                this.currentEditingReviewId,
                {
                    content: content,
                    rating: this.currentReviewRating
                }
            );
        } else {
            Storage.addReview(this.currentReviewBookId, {
                content: content,
                rating: this.currentReviewRating
            });
        }

        this.hideReviewModal();
        this.loadReviews();

        alert('点评保存成功！');
    },

    hideReviewModal() {
        const modal = document.getElementById('review-modal');
        if (modal) {
            modal.classList.remove('active');
        }
        this.currentReviewBookId = null;
        this.currentReviewRating = 0;
        this.currentEditingReviewId = null;
    },

    loadReviews() {
        const filterSelect = document.getElementById('reviews-filter-select');
        const sortSelect = document.getElementById('reviews-sort-select');
        const booksList = document.getElementById('reviews-books-list');
        const reviewsList = document.getElementById('reviews-list');

        if (!booksList || !reviewsList) return;

        this.populateReviewsFilterSelect();

        const filterValue = filterSelect ? filterSelect.value : 'all';
        const sortValue = sortSelect ? sortSelect.value : 'newest';

        if (filterValue === 'all') {
            const booksWithReviews = Storage.getBooksWithReviews();

            if (booksWithReviews.length === 0) {
                booksList.classList.remove('hidden');
                reviewsList.classList.add('hidden');
                booksList.innerHTML = `
                    <div class="thought-empty">
                        <p>暂无点评记录</p>
                        <p style="font-size: 13px; margin-top: 8px;">在书架中点击"点评"按钮添加点评</p>
                    </div>
                `;
                return;
            }

            booksList.classList.remove('hidden');
            reviewsList.classList.add('hidden');

            let html = '';
            booksWithReviews.forEach(book => {
                const avgRating = book.avgRating || 0;
                const stars = '★'.repeat(Math.round(avgRating)) + '☆'.repeat(5 - Math.round(avgRating));

                html += `
                    <div class="review-book-item" onclick="App.showBookReviews('${book.id}')">
                        <div class="review-book-icon">📖</div>
                        <div class="review-book-info">
                            <div class="review-book-title">${this.escapeHtml(book.title)}</div>
                            <div class="review-book-meta">
                                <span class="review-book-stars">${stars}</span>
                                <span class="review-book-count">${book.reviewCount} 条点评</span>
                            </div>
                        </div>
                        <div class="review-book-arrow">▶</div>
                    </div>
                `;
            });

            booksList.innerHTML = html;
        } else {
            this.showBookReviews(filterValue);
        }
    },

    populateReviewsFilterSelect() {
        const filterSelect = document.getElementById('reviews-filter-select');
        if (!filterSelect) return;

        const currentValue = filterSelect.value;

        const booksWithReviews = Storage.getBooksWithReviews();

        let optionsHtml = '<option value="all">全部书籍</option>';
        booksWithReviews.forEach(book => {
            optionsHtml += `<option value="${book.id}">${this.escapeHtml(book.title)} (${book.reviewCount})</option>`;
        });

        filterSelect.innerHTML = optionsHtml;

        if (currentValue && currentValue !== 'all') {
            filterSelect.value = currentValue;
        }
    },

    showBookReviews(bookId) {
        const booksList = document.getElementById('reviews-books-list');
        const reviewsList = document.getElementById('reviews-list');
        const filterSelect = document.getElementById('reviews-filter-select');
        const sortSelect = document.getElementById('reviews-sort-select');

        if (!reviewsList) return;

        if (filterSelect && filterSelect.value === 'all') {
            filterSelect.value = bookId;
        }

        const sortValue = sortSelect ? sortSelect.value : 'newest';
        const book = Storage.getBook(bookId);
        let reviews = Storage.getReviewsByBook(bookId);

        if (reviews.length === 0) {
            reviewsList.innerHTML = `
                <div class="thought-empty">
                    <p>该书籍暂无点评</p>
                </div>
            `;
            booksList.classList.add('hidden');
            reviewsList.classList.remove('hidden');
            return;
        }

        switch (sortValue) {
            case 'newest':
                reviews.sort((a, b) => b.createdAt - a.createdAt);
                break;
            case 'oldest':
                reviews.sort((a, b) => a.createdAt - b.createdAt);
                break;
            case 'rating':
                reviews.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
        }

        let html = `
            <div class="review-back-btn" onclick="App.backToReviewBooks()">
                <span>◀</span> 返回书籍列表
            </div>
            <div class="review-book-header">
                <span class="review-book-title-large">📖 ${this.escapeHtml(book ? book.title : '未知书籍')}</span>
            </div>
        `;

        reviews.forEach(review => {
            const date = new Date(review.createdAt);
            const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
            const stars = review.rating ? '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating) : '暂无评分';

            html += `
                <div class="review-item" onclick="App.showReviewDetail('${review.id}', '${bookId}')">
                    <div class="review-header">
                        <div class="review-stars">${stars}</div>
                        <div class="review-time">${dateStr}</div>
                    </div>
                    <div class="review-content">${this.escapeHtml(review.content || '')}</div>
                </div>
            `;
        });

        reviewsList.innerHTML = html;
        booksList.classList.add('hidden');
        reviewsList.classList.remove('hidden');
    },

    backToReviewBooks() {
        const filterSelect = document.getElementById('reviews-filter-select');
        if (filterSelect) {
            filterSelect.value = 'all';
        }
        this.loadReviews();
    },

    showReviewDetail(reviewId, bookId) {
        const review = Storage.getReview(bookId, reviewId);
        if (!review) return;

        this.currentReviewDetail = { id: reviewId, bookId: bookId };

        const book = Storage.getBook(bookId);
        const bookTitle = book ? book.title : '未知书籍';
        const date = new Date(review.createdAt);
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        const stars = review.rating ? '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating) : '暂无评分';

        const bookEl = document.getElementById('review-detail-book');
        const ratingEl = document.getElementById('review-detail-rating');
        const timeEl = document.getElementById('review-detail-time');
        const contentEl = document.getElementById('review-detail-content');

        if (bookEl) bookEl.textContent = bookTitle;
        if (ratingEl) ratingEl.textContent = stars;
        if (timeEl) timeEl.textContent = dateStr;
        if (contentEl) contentEl.textContent = review.content || '';

        this.showModal('review-detail-modal');
    },

    editCurrentReview() {
        if (!this.currentReviewDetail) return;

        const reviewId = this.currentReviewDetail.id;
        const bookId = this.currentReviewDetail.bookId;
        const review = Storage.getReview(bookId, reviewId);

        if (!review) return;

        this.hideReviewDetailModal();
        this.currentReviewBookId = bookId;
        this.currentReviewRating = review.rating || 0;
        this.currentEditingReviewId = reviewId;

        const modalTitle = document.getElementById('review-modal-title');
        const contentInput = document.getElementById('review-content-input');

        if (modalTitle) {
            const book = Storage.getBook(bookId);
            modalTitle.textContent = `编辑点评: ${book ? book.title : '未知书籍'}`;
        }
        if (contentInput) {
            contentInput.value = review.content || '';
            contentInput.focus();
        }

        this.updateRating(this.currentReviewRating);

        const modal = document.getElementById('review-modal');
        if (modal) {
            modal.classList.add('active');
        }
    },

    deleteCurrentReview() {
        if (!this.currentReviewDetail) return;

        if (confirm('确定要删除这条点评吗？')) {
            Storage.removeReview(this.currentReviewDetail.bookId, this.currentReviewDetail.id);
            this.hideReviewDetailModal();
            this.loadReviews();
        }
    },

    hideReviewDetailModal() {
        const modal = document.getElementById('review-detail-modal');
        if (modal) {
            modal.classList.remove('active');
        }
        this.currentReviewDetail = null;
    },

    currentBookmarkDetail: null,

    loadBookmarks() {
        const filterSelect = document.getElementById('bookmarks-filter-select');
        const sortSelect = document.getElementById('bookmarks-sort-select');
        const booksList = document.getElementById('bookmarks-books-list');
        const bookmarksList = document.getElementById('bookmarks-list');

        if (!booksList || !bookmarksList) return;

        this.populateBookmarksFilterSelect();

        const filterValue = filterSelect ? filterSelect.value : 'all';
        const sortValue = sortSelect ? sortSelect.value : 'newest';

        if (filterValue === 'all') {
            const booksWithBookmarks = Storage.getBooksWithBookmarks();

            if (booksWithBookmarks.length === 0) {
                booksList.classList.remove('hidden');
                bookmarksList.classList.add('hidden');
                booksList.innerHTML = `
                    <div class="thought-empty">
                        <p>暂无书签记录</p>
                        <p style="font-size: 13px; margin-top: 8px;">在阅读时选中文字，点击"🔖"按钮添加书签</p>
                    </div>
                `;
                return;
            }

            booksList.classList.remove('hidden');
            bookmarksList.classList.add('hidden');

            let html = '';
            booksWithBookmarks.forEach(book => {
                html += `
                    <div class="bookmark-book-item" onclick="App.showBookBookmarks('${book.id}')">
                        <div class="bookmark-book-icon">📖</div>
                        <div class="bookmark-book-info">
                            <div class="bookmark-book-title">${this.escapeHtml(book.title)}</div>
                            <div class="bookmark-book-meta">
                                <span class="bookmark-book-count">${book.bookmarkCount} 个书签</span>
                            </div>
                        </div>
                        <div class="bookmark-book-arrow">▶</div>
                    </div>
                `;
            });

            booksList.innerHTML = html;
        } else {
            this.showBookBookmarks(filterValue);
        }
    },

    populateBookmarksFilterSelect() {
        const filterSelect = document.getElementById('bookmarks-filter-select');
        if (!filterSelect) return;

        const currentValue = filterSelect.value;

        const booksWithBookmarks = Storage.getBooksWithBookmarks();

        let optionsHtml = '<option value="all">全部书籍</option>';
        booksWithBookmarks.forEach(book => {
            optionsHtml += `<option value="${book.id}">${this.escapeHtml(book.title)} (${book.bookmarkCount})</option>`;
        });

        filterSelect.innerHTML = optionsHtml;

        if (currentValue && currentValue !== 'all') {
            filterSelect.value = currentValue;
        }
    },

    showBookBookmarks(bookId) {
        const booksList = document.getElementById('bookmarks-books-list');
        const bookmarksList = document.getElementById('bookmarks-list');
        const filterSelect = document.getElementById('bookmarks-filter-select');
        const sortSelect = document.getElementById('bookmarks-sort-select');

        if (!bookmarksList) return;

        if (filterSelect && filterSelect.value === 'all') {
            filterSelect.value = bookId;
        }

        const sortValue = sortSelect ? sortSelect.value : 'newest';
        const book = Storage.getBook(bookId);
        let bookmarks = Storage.getBookmarksByBook(bookId);

        if (bookmarks.length === 0) {
            bookmarksList.innerHTML = `
                <div class="thought-empty">
                    <p>该书籍暂无书签</p>
                </div>
            `;
            booksList.classList.add('hidden');
            bookmarksList.classList.remove('hidden');
            return;
        }

        switch (sortValue) {
            case 'newest':
                bookmarks.sort((a, b) => b.createdAt - a.createdAt);
                break;
            case 'oldest':
                bookmarks.sort((a, b) => a.createdAt - b.createdAt);
                break;
            case 'chapter':
                bookmarks.sort((a, b) => (a.chapterIndex || 0) - (b.chapterIndex || 0));
                break;
        }

        let html = `
            <div class="bookmark-back-btn" onclick="App.backToBookmarkBooks()">
                <span>◀</span> 返回书籍列表
            </div>
            <div class="bookmark-book-header">
                <span class="bookmark-book-title-large">📖 ${this.escapeHtml(book ? book.title : '未知书籍')}</span>
            </div>
        `;

        bookmarks.forEach(bookmark => {
            const date = new Date(bookmark.createdAt);
            const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

            html += `
                <div class="bookmark-item" onclick="App.showBookmarkDetail('${bookmark.id}', '${bookId}')">
                    <div class="bookmark-header">
                        <div class="bookmark-icon">🔖</div>
                        <div class="bookmark-info">
                            <div class="bookmark-chapter">📑 ${this.escapeHtml(bookmark.chapterTitle || '未知章节')}</div>
                            <div class="bookmark-time">${dateStr}</div>
                        </div>
                        <div class="bookmark-jump-btn" onclick="event.stopPropagation(); App.jumpToBookmark('${bookmark.id}', '${bookId}')">跳转</div>
                    </div>
                    <div class="bookmark-text">${this.escapeHtml(bookmark.text || '')}</div>
                    ${bookmark.note ? `<div class="bookmark-note">${this.escapeHtml(bookmark.note)}</div>` : ''}
                </div>
            `;
        });

        bookmarksList.innerHTML = html;
        booksList.classList.add('hidden');
        bookmarksList.classList.remove('hidden');
    },

    backToBookmarkBooks() {
        const filterSelect = document.getElementById('bookmarks-filter-select');
        if (filterSelect) {
            filterSelect.value = 'all';
        }
        this.loadBookmarks();
    },

    showBookmarkDetail(bookmarkId, bookId) {
        const bookmark = Storage.getBookmark(bookId, bookmarkId);
        if (!bookmark) return;

        this.currentBookmarkDetail = { id: bookmarkId, bookId: bookId };

        const book = Storage.getBook(bookId);
        const bookTitle = book ? book.title : '未知书籍';
        const date = new Date(bookmark.createdAt);
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

        const bookEl = document.getElementById('bookmark-detail-book');
        const chapterEl = document.getElementById('bookmark-detail-chapter');
        const timeEl = document.getElementById('bookmark-detail-time');
        const textEl = document.getElementById('bookmark-detail-text');
        const noteEl = document.getElementById('bookmark-detail-note');

        if (bookEl) bookEl.textContent = bookTitle;
        if (chapterEl) chapterEl.textContent = bookmark.chapterTitle || '未知章节';
        if (timeEl) timeEl.textContent = dateStr;
        if (textEl) textEl.textContent = bookmark.text || '';
        if (noteEl) noteEl.textContent = bookmark.note || '(无备注)';

        this.showModal('bookmark-detail-modal');
    },

    editCurrentBookmark() {
        if (!this.currentBookmarkDetail) return;

        const bookmarkId = this.currentBookmarkDetail.id;
        const bookId = this.currentBookmarkDetail.bookId;

        this.hideBookmarkDetailModal();
        AnnotationManager.openBookmarkEditModal(bookmarkId, bookId);
    },

    deleteCurrentBookmark() {
        if (!this.currentBookmarkDetail) return;

        if (confirm('确定要删除这个书签吗？')) {
            const bookmarkId = this.currentBookmarkDetail.id;
            const bookId = this.currentBookmarkDetail.bookId;
            
            const allElements = document.querySelectorAll(`span[data-bookmark-id="${bookmarkId}"]`);
            
            allElements.forEach(element => {
                const parent = element.parentNode;
                const textNode = document.createTextNode(element.textContent);
                parent.replaceChild(textNode, element);
                if (parent) {
                    parent.normalize();
                }
            });
            
            Storage.removeBookmark(bookId, bookmarkId);
            this.hideBookmarkDetailModal();
            this.loadBookmarks();
        }
    },

    jumpToBookmark(bookmarkId, bookId) {
        const bookmark = Storage.getBookmark(bookId, bookmarkId);
        if (!bookmark) return;

        const book = Storage.getBook(bookId);
        if (!book) {
            alert('书籍不存在');
            return;
        }

        this.hideBookmarkDetailModal();
        this.hideAllModals();

        this.openBookInReaderForBookmark(bookId, bookmark);
    },

    openBookInReaderForBookmark(bookId, bookmark) {
        const book = Storage.getBook(bookId);
        if (!book) {
            alert('书籍不存在');
            return;
        }

        if (bookmark.chapterIndex !== undefined) {
            book.currentChapter = bookmark.chapterIndex;
            if (bookmark.scrollTop !== undefined) {
                book.scrollTop = bookmark.scrollTop;
            }
            if (bookmark.pageIndex !== undefined) {
                book.currentPage = bookmark.pageIndex;
            }
            Storage.updateBook(bookId, {
                currentChapter: bookmark.chapterIndex,
                scrollTop: bookmark.scrollTop || 0,
                currentPage: bookmark.pageIndex || 0
            });
        }

        this.switchView('reader');
        ReaderManager.setActiveReader(1);
        ReaderManager.loadBook(1, book);
    },

    jumpToBookmarkFromDetail() {
        if (!this.currentBookmarkDetail) return;

        const bookmarkId = this.currentBookmarkDetail.id;
        const bookId = this.currentBookmarkDetail.bookId;

        this.jumpToBookmark(bookmarkId, bookId);
    },

    hideBookmarkDetailModal() {
        const modal = document.getElementById('bookmark-detail-modal');
        if (modal) {
            modal.classList.remove('active');
        }
        this.currentBookmarkDetail = null;
    },

    showTapZonesModal() {
        this.hideAllModals();
        const modal = document.getElementById('tap-zones-modal');
        if (modal) {
            modal.classList.add('active');
            this.loadTapZonesSettings();
        }
    },

    loadTapZonesSettings() {
        const settings = Storage.getSettings();
        const tapZones = settings.tapZones ? settings.tapZones : {
            enabled: false,
            prevZoneWidth: 25,
            nextZoneWidth: 25,
            showIndicator: false
        };

        const enabled = tapZones.enabled === true;
        const showIndicator = tapZones.showIndicator === true;
        const prevWidth = tapZones.prevZoneWidth || 25;
        const nextWidth = tapZones.nextZoneWidth || 25;

        const modal = document.getElementById('tap-zones-modal');
        if (!modal) return;

        const radios = modal.querySelectorAll('input[name="tap-zones-enabled"]');
        radios.forEach(radio => {
            if (enabled) {
                radio.checked = radio.value === 'true';
            } else {
                radio.checked = radio.value === 'false';
            }
        });

        const indicatorRadios = modal.querySelectorAll('input[name="tap-indicator"]');
        indicatorRadios.forEach(radio => {
            if (showIndicator) {
                radio.checked = radio.value === 'true';
            } else {
                radio.checked = radio.value === 'false';
            }
        });

        const prevWidthSlider = modal.querySelector('#tap-zone-prev-width');
        const prevWidthValue = modal.querySelector('#tap-zone-prev-width-value');
        if (prevWidthSlider) {
            prevWidthSlider.value = prevWidth;
            if (prevWidthValue) {
                prevWidthValue.textContent = prevWidth + '%';
            }
        }

        const nextWidthSlider = modal.querySelector('#tap-zone-next-width');
        const nextWidthValue = modal.querySelector('#tap-zone-next-width-value');
        if (nextWidthSlider) {
            nextWidthSlider.value = nextWidth;
            if (nextWidthValue) {
                nextWidthValue.textContent = nextWidth + '%';
            }
        }

        this.updateTapZonesPreview();
    },

    updateTapZonesPreview() {
        const preview = document.getElementById('tap-zones-preview');
        if (!preview) return;

        const prevWidthSlider = document.getElementById('tap-zone-prev-width');
        const nextWidthSlider = document.getElementById('tap-zone-next-width');
        
        const prevWidth = prevWidthSlider ? parseInt(prevWidthSlider.value) : 25;
        const nextWidth = nextWidthSlider ? parseInt(nextWidthSlider.value) : 25;
        const centerWidth = 100 - prevWidth - nextWidth;

        const prevZone = preview.querySelector('.zone-prev');
        const centerZone = preview.querySelector('.zone-center');
        const nextZone = preview.querySelector('.zone-next');

        if (prevZone) prevZone.style.width = prevWidth + '%';
        if (centerZone) centerZone.style.width = centerWidth + '%';
        if (nextZone) nextZone.style.width = nextWidth + '%';
    },

    bindTapZonesModalEvents() {
        const modal = document.getElementById('tap-zones-modal');
        if (!modal) return;

        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.classList.remove('active');
            });
        }

        const prevWidthSlider = document.getElementById('tap-zone-prev-width');
        const prevWidthValue = document.getElementById('tap-zone-prev-width-value');
        if (prevWidthSlider) {
            prevWidthSlider.addEventListener('input', (e) => {
                if (prevWidthValue) {
                    prevWidthValue.textContent = e.target.value + '%';
                }
                this.updateTapZonesPreview();
            });
        }

        const nextWidthSlider = document.getElementById('tap-zone-next-width');
        const nextWidthValue = document.getElementById('tap-zone-next-width-value');
        if (nextWidthSlider) {
            nextWidthSlider.addEventListener('input', (e) => {
                if (nextWidthValue) {
                    nextWidthValue.textContent = e.target.value + '%';
                }
                this.updateTapZonesPreview();
            });
        }

        const btnSave = document.getElementById('btn-save-tap-zones');
        if (btnSave) {
            btnSave.addEventListener('click', () => {
                this.saveTapZonesSettings();
                modal.classList.remove('active');
            });
        }

        const btnReset = document.getElementById('btn-reset-tap-zones');
        if (btnReset) {
            btnReset.addEventListener('click', () => {
                this.resetTapZonesSettings();
            });
        }

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    },

    saveTapZonesSettings() {
        const modal = document.getElementById('tap-zones-modal');
        if (!modal) return;

        let enabled = false;
        const enabledRadios = modal.querySelectorAll('input[name="tap-zones-enabled"]');
        enabledRadios.forEach(radio => {
            if (radio.checked) {
                enabled = radio.value === 'true';
            }
        });

        let showIndicator = false;
        const indicatorRadios = modal.querySelectorAll('input[name="tap-indicator"]');
        indicatorRadios.forEach(radio => {
            if (radio.checked) {
                showIndicator = radio.value === 'true';
            }
        });

        const prevWidthSlider = modal.querySelector('#tap-zone-prev-width');
        const nextWidthSlider = modal.querySelector('#tap-zone-next-width');
        
        const prevWidth = prevWidthSlider ? parseInt(prevWidthSlider.value) : 25;
        const nextWidth = nextWidthSlider ? parseInt(nextWidthSlider.value) : 25;

        const tapZones = {
            enabled: enabled,
            prevZoneWidth: prevWidth,
            nextZoneWidth: nextWidth,
            showIndicator: showIndicator
        };

        const savedSettings = Storage.saveSettings({ tapZones: tapZones });

        Object.keys(ReaderManager.readers).forEach(id => {
            const readerId = parseInt(id);
            if (ReaderManager.readers[readerId]) {
                ReaderManager.readers[readerId].settings.tapZones = { 
                    enabled: savedSettings.tapZones.enabled,
                    prevZoneWidth: savedSettings.tapZones.prevZoneWidth,
                    nextZoneWidth: savedSettings.tapZones.nextZoneWidth,
                    showIndicator: savedSettings.tapZones.showIndicator
                };
            }
        });

        this.showToast('翻页区域设置已保存');
    },

    resetTapZonesSettings() {
        const defaultSettings = {
            enabled: false,
            prevZoneWidth: 25,
            nextZoneWidth: 25,
            showIndicator: false
        };

        const modal = document.getElementById('tap-zones-modal');
        if (!modal) return;

        const enabledRadios = modal.querySelectorAll('input[name="tap-zones-enabled"]');
        enabledRadios.forEach(radio => {
            radio.checked = radio.value === 'false';
        });

        const indicatorRadios = modal.querySelectorAll('input[name="tap-indicator"]');
        indicatorRadios.forEach(radio => {
            radio.checked = radio.value === 'false';
        });

        const prevWidthSlider = modal.querySelector('#tap-zone-prev-width');
        const prevWidthValue = modal.querySelector('#tap-zone-prev-width-value');
        if (prevWidthSlider) {
            prevWidthSlider.value = defaultSettings.prevZoneWidth;
            if (prevWidthValue) {
                prevWidthValue.textContent = defaultSettings.prevZoneWidth + '%';
            }
        }

        const nextWidthSlider = modal.querySelector('#tap-zone-next-width');
        const nextWidthValue = modal.querySelector('#tap-zone-next-width-value');
        if (nextWidthSlider) {
            nextWidthSlider.value = defaultSettings.nextZoneWidth;
            if (nextWidthValue) {
                nextWidthValue.textContent = defaultSettings.nextZoneWidth + '%';
            }
        }

        this.updateTapZonesPreview();
    },

    bindSearchEvents() {
        document.querySelectorAll('.search-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.openSearchModal();
            });
        });
        
        const searchInput = document.getElementById('search-keyword-input');
        if (searchInput) {
            searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    this.executeSearch();
                }
            });
        }
        
        const searchBtn = document.getElementById('btn-search');
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                this.executeSearch();
            });
        }
        
        const closeSearchBtn = document.getElementById('btn-close-search');
        if (closeSearchBtn) {
            closeSearchBtn.addEventListener('click', () => {
                this.hideAllModals();
            });
        }
    },

    openSearchModal() {
        const activeReaderId = ReaderManager.activeReaderId;
        const activeReader = ReaderManager.getReader(activeReaderId);
        
        if (!activeReader || !activeReader.currentBook) {
            alert('请先打开一本书');
            return;
        }
        
        this.currentSearchReaderId = activeReaderId;
        this.currentSearchResults = [];
        
        const searchInput = document.getElementById('search-keyword-input');
        const resultsContainer = document.getElementById('search-results-container');
        const statusText = document.getElementById('search-status-text');
        
        if (searchInput) {
            searchInput.value = '';
            searchInput.focus();
        }
        
        if (resultsContainer) {
            resultsContainer.innerHTML = '<div class="search-empty"><p>请输入关键词进行搜索</p></div>';
        }
        
        if (statusText) {
            statusText.textContent = '未搜索';
        }
        
        this.showModal('search-modal');
    },

    executeSearch() {
        const searchInput = document.getElementById('search-keyword-input');
        const caseSensitiveCheckbox = document.getElementById('search-case-sensitive');
        const wholeWordCheckbox = document.getElementById('search-whole-word');
        const resultsContainer = document.getElementById('search-results-container');
        const statusText = document.getElementById('search-status-text');
        
        const keyword = searchInput ? searchInput.value.trim() : '';
        
        if (!keyword) {
            this.showToast('请输入搜索关键词');
            return;
        }
        
        const options = {
            caseSensitive: caseSensitiveCheckbox ? caseSensitiveCheckbox.checked : false,
            wholeWord: wholeWordCheckbox ? wholeWordCheckbox.checked : false
        };
        
        const searchResult = ReaderManager.searchInBook(this.currentSearchReaderId, keyword, options);
        this.currentSearchResults = searchResult.results;
        
        this.renderSearchResults(searchResult);
        
        document.querySelectorAll('.search-btn .search-count').forEach(countEl => {
            if (searchResult.total > 0) {
                countEl.textContent = searchResult.total;
                countEl.classList.add('visible');
            } else {
                countEl.classList.remove('visible');
            }
        });
    },

    renderSearchResults(searchResult) {
        const resultsContainer = document.getElementById('search-results-container');
        const statusText = document.getElementById('search-status-text');
        
        if (!resultsContainer || !statusText) return;
        
        if (searchResult.total === 0) {
            statusText.textContent = '未找到匹配结果';
            resultsContainer.innerHTML = `
                <div class="search-empty">
                    <p>未找到包含 "${this.escapeHtml(searchResult.keyword)}" 的内容</p>
                </div>
            `;
            return;
        }
        
        statusText.textContent = `找到 ${searchResult.total} 个匹配`;
        
        let html = '';
        searchResult.results.forEach((result, index) => {
            const highlightedContext = this.highlightSearchText(result.context, result.matchedText);
            html += `
                <div class="search-result-item" onclick="App.goToSearchResult(${index})">
                    <div class="search-result-header">
                        <span class="search-result-chapter">📑 ${this.escapeHtml(result.chapterTitle)}</span>
                        <span class="search-result-index">${index + 1}/${searchResult.total}</span>
                    </div>
                    <div class="search-result-context">${highlightedContext}</div>
                </div>
            `;
        });
        
        resultsContainer.innerHTML = html;
    },

    highlightSearchText(text, keyword) {
        if (!keyword) return this.escapeHtml(text);
        
        const escapedKeyword = this.escapeHtml(keyword);
        const regex = new RegExp(this.escapeRegExp(escapedKeyword), 'gi');
        
        return this.escapeHtml(text).replace(regex, '<span class="highlight">$&</span>');
    },

    escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    },

    goToSearchResult(index) {
        const result = this.currentSearchResults[index];
        if (!result) return;
        
        this.hideAllModals();
        
        if (this.currentView !== 'reader') {
            this.switchView('reader');
        }
        
        ReaderManager.setActiveReader(this.currentSearchReaderId);
        
        setTimeout(() => {
            ReaderManager.highlightSearchMatch(this.currentSearchReaderId, result);
            this.showToast(`跳转到第 ${index + 1} 个匹配`);
        }, 100);
    },

    bindExportEvents() {
        const exportBtn = document.getElementById('btn-export-thoughts');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => {
                this.openExportModal();
            });
        }
        
        const cancelExportBtn = document.getElementById('btn-cancel-export');
        if (cancelExportBtn) {
            cancelExportBtn.addEventListener('click', () => {
                this.hideAllModals();
            });
        }
        
        const confirmExportBtn = document.getElementById('btn-confirm-export');
        if (confirmExportBtn) {
            confirmExportBtn.addEventListener('click', () => {
                this.exportThoughts();
            });
        }
        
        document.querySelectorAll('.export-format-option input').forEach(radio => {
            radio.addEventListener('change', (e) => {
                document.querySelectorAll('.export-format-option').forEach(opt => {
                    opt.classList.remove('selected');
                });
                e.target.closest('.export-format-option').classList.add('selected');
            });
        });
    },

    openExportModal() {
        const booksWithThoughts = Storage.getBooksWithThoughts();
        const scopeSelect = document.getElementById('export-scope-select');
        
        if (scopeSelect) {
            let optionsHtml = '<option value="all">所有书籍的笔记</option>';
            booksWithThoughts.forEach(book => {
                optionsHtml += `<option value="${book.id}">${this.escapeHtml(book.title)} (${book.thoughtCount} 条)</option>`;
            });
            scopeSelect.innerHTML = optionsHtml;
        }
        
        document.querySelectorAll('.export-format-option').forEach((opt, index) => {
            opt.classList.toggle('selected', index === 0);
            const radio = opt.querySelector('input');
            if (radio && index === 0) {
                radio.checked = true;
            }
        });
        
        this.showModal('export-modal');
    },

    exportThoughts() {
        const scopeSelect = document.getElementById('export-scope-select');
        const formatRadios = document.querySelectorAll('input[name="export-format"]');
        
        const bookId = scopeSelect ? scopeSelect.value : 'all';
        
        let format = 'markdown';
        formatRadios.forEach(radio => {
            if (radio.checked) {
                format = radio.value;
            }
        });
        
        let thoughts = [];
        let exportBookTitle = '所有书籍';
        
        if (bookId === 'all') {
            thoughts = Storage.getAllThoughtsSorted('newest');
        } else {
            thoughts = Storage.getThoughtsByBookSorted(bookId, 'newest');
            const book = Storage.getBook(bookId);
            if (book) {
                exportBookTitle = book.title;
            }
        }
        
        if (thoughts.length === 0) {
            this.showToast('没有可导出的笔记');
            return;
        }
        
        let content = '';
        let extension = '';
        let mimeType = '';
        
        switch (format) {
            case 'markdown':
                content = this.exportThoughtsToMarkdown(thoughts, exportBookTitle);
                extension = 'md';
                mimeType = 'text/markdown';
                break;
            case 'json':
                content = this.exportThoughtsToJSON(thoughts, exportBookTitle);
                extension = 'json';
                mimeType = 'application/json';
                break;
            case 'text':
                content = this.exportThoughtsToText(thoughts, exportBookTitle);
                extension = 'txt';
                mimeType = 'text/plain';
                break;
        }
        
        const timestamp = new Date().toISOString().slice(0, 10);
        const filename = `读书笔记_${this.sanitizeFilename(exportBookTitle)}_${timestamp}.${extension}`;
        
        this.downloadFile(content, filename, mimeType);
        this.hideAllModals();
        this.showToast(`已导出 ${thoughts.length} 条笔记`);
    },

    exportThoughtsToMarkdown(thoughts, bookTitle) {
        let markdown = `# 读书笔记\n\n`;
        markdown += `- 导出时间: ${new Date().toLocaleString()}\n`;
        markdown += `- 书籍范围: ${bookTitle}\n`;
        markdown += `- 笔记数量: ${thoughts.length}\n\n`;
        markdown += `---\n\n`;
        
        const groupedByBook = {};
        thoughts.forEach(thought => {
            if (!groupedByBook[thought.bookId]) {
                const book = Storage.getBook(thought.bookId);
                groupedByBook[thought.bookId] = {
                    title: book ? book.title : '未知书籍',
                    thoughts: []
                };
            }
            groupedByBook[thought.bookId].thoughts.push(thought);
        });
        
        Object.keys(groupedByBook).forEach(bookId => {
            const bookGroup = groupedByBook[bookId];
            markdown += `## 📖 ${bookGroup.title}\n\n`;
            
            bookGroup.thoughts.forEach((thought, index) => {
                const date = new Date(thought.createdAt);
                const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
                
                markdown += `### ${index + 1}. ${thought.chapterTitle || '未知章节'}\n\n`;
                markdown += `> 创建时间: ${dateStr}\n\n`;
                
                if (thought.text) {
                    markdown += `**📝 原文摘录:**\n\n`;
                    markdown += `> ${this.escapeMarkdown(thought.text)}\n\n`;
                }
                
                if (thought.content) {
                    markdown += `**💭 我的想法:**\n\n`;
                    markdown += `${this.escapeMarkdown(thought.content)}\n\n`;
                }
                
                markdown += `---\n\n`;
            });
        });
        
        return markdown;
    },

    exportThoughtsToJSON(thoughts, bookTitle) {
        const exportData = {
            exportInfo: {
                exportTime: new Date().toISOString(),
                bookTitle: bookTitle,
                thoughtCount: thoughts.length,
                version: '1.0'
            },
            thoughts: thoughts.map(thought => {
                const book = Storage.getBook(thought.bookId);
                return {
                    id: thought.id,
                    bookId: thought.bookId,
                    bookTitle: book ? book.title : '未知书籍',
                    chapterTitle: thought.chapterTitle,
                    chapterIndex: thought.chapterIndex,
                    text: thought.text,
                    content: thought.content,
                    createdAt: thought.createdAt,
                    createdAtFormatted: new Date(thought.createdAt).toLocaleString()
                };
            })
        };
        
        return JSON.stringify(exportData, null, 2);
    },

    exportThoughtsToText(thoughts, bookTitle) {
        let text = `========================================\n`;
        text += `           读书笔记导出\n`;
        text += `========================================\n\n`;
        text += `导出时间: ${new Date().toLocaleString()}\n`;
        text += `书籍范围: ${bookTitle}\n`;
        text += `笔记数量: ${thoughts.length}\n\n`;
        text += `========================================\n\n`;
        
        const groupedByBook = {};
        thoughts.forEach(thought => {
            if (!groupedByBook[thought.bookId]) {
                const book = Storage.getBook(thought.bookId);
                groupedByBook[thought.bookId] = {
                    title: book ? book.title : '未知书籍',
                    thoughts: []
                };
            }
            groupedByBook[thought.bookId].thoughts.push(thought);
        });
        
        Object.keys(groupedByBook).forEach((bookId, bookIndex) => {
            const bookGroup = groupedByBook[bookId];
            
            if (bookIndex > 0) {
                text += `----------------------------------------\n\n`;
            }
            
            text += `【书籍】${bookGroup.title}\n\n`;
            
            bookGroup.thoughts.forEach((thought, index) => {
                const date = new Date(thought.createdAt);
                const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
                
                text += `  ${index + 1}. [${thought.chapterTitle || '未知章节'}] - ${dateStr}\n`;
                
                if (thought.text) {
                    text += `     📝 原文: ${this.wrapText(thought.text, 60, '     ')}\n`;
                }
                
                if (thought.content) {
                    text += `     💭 想法: ${this.wrapText(thought.content, 60, '     ')}\n`;
                }
                
                text += `\n`;
            });
        });
        
        return text;
    },

    wrapText(text, maxWidth, prefix = '') {
        if (!text) return '';
        
        const lines = [];
        let currentLine = '';
        const words = text.split('');
        
        for (let i = 0; i < words.length; i++) {
            if (currentLine.length + words[i].length > maxWidth) {
                if (currentLine.length > 0) {
                    lines.push(currentLine);
                }
                currentLine = prefix + words[i];
            } else {
                currentLine += words[i];
            }
        }
        
        if (currentLine.length > 0) {
            lines.push(currentLine);
        }
        
        return lines.join('\n');
    },

    escapeMarkdown(text) {
        if (!text) return '';
        return text
            .replace(/\\/g, '\\\\')
            .replace(/\*/g, '\\*')
            .replace(/_/g, '\\_')
            .replace(/#/g, '\\#')
            .replace(/\+/g, '\\+')
            .replace(/-/g, '\\-')
            .replace(/\./g, '\\.')
            .replace(/!/g, '\\!')
            .replace(/\(/g, '\\(')
            .replace(/\)/g, '\\)')
            .replace(/\[/g, '\\[')
            .replace(/\]/g, '\\]')
            .replace(/`/g, '\\`')
            .replace(/~/g, '\\~')
            .replace(/</g, '\\<')
            .replace(/>/g, '\\>')
            .replace(/\|/g, '\\|');
    },

    sanitizeFilename(filename) {
        return filename.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').substring(0, 50);
    },

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType + ';charset=utf-8' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
    },

    showToast(message) {
        let toast = document.querySelector('.toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.style.display = 'block';
        toast.style.opacity = '1';
        
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => {
                toast.style.display = 'none';
            }, 300);
        }, 2000);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
