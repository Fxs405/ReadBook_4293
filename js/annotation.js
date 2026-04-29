const AnnotationManager = {
    toolbar: null,
    selectedRange: null,
    selectedReaderId: null,
    currentColor: '#e74c3c',
    selectedAnnotation: null,
    currentThoughtId: null,
    currentThoughtBookId: null,
    isEditingThought: false,
    savedThoughtRange: null,
    savedThoughtReaderId: null,
    savedBookmarkRange: null,
    savedBookmarkReaderId: null,
    currentBookmarkId: null,
    currentBookmarkBookId: null,
    isEditingBookmark: false,
    
    init() {
        this.toolbar = document.getElementById('annotation-toolbar');
        this.bindEvents();
        this.setupSelectionListener();
    },
    
    bindEvents() {
        if (!this.toolbar) return;
        
        const annotationBtns = this.toolbar.querySelectorAll('.annotation-btn');
        annotationBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = btn.dataset.type;
                if (type === 'remove') {
                    this.removeSelectedAnnotation();
                } else if (type === 'thought') {
                    this.openThoughtModal();
                } else if (type === 'bookmark') {
                    this.openBookmarkModal();
                } else {
                    this.applyAnnotation(type, this.currentColor);
                }
            });
        });
        
        const colorBtns = this.toolbar.querySelectorAll('.color-btn');
        colorBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const color = btn.dataset.color;
                this.setColor(color, btn);
            });
        });
        
        document.addEventListener('mousedown', (e) => {
            if (this.toolbar && !this.toolbar.contains(e.target)) {
                setTimeout(() => {
                    const selection = window.getSelection();
                    if (!selection || selection.isCollapsed) {
                        this.hideToolbar();
                    }
                }, 100);
            }
        });
    },
    
    setColor(color, btnElement) {
        this.currentColor = color;
        
        const colorBtns = this.toolbar.querySelectorAll('.color-btn');
        colorBtns.forEach(btn => btn.classList.remove('active'));
        
        if (btnElement) {
            btnElement.classList.add('active');
        }
        
        if (this.selectedRange && !this.selectedRange.isCollapsed) {
            this.applyAnnotation('color', color);
        }
    },
    
    setupSelectionListener() {
        document.addEventListener('selectionchange', () => {
            this.handleSelectionChange();
        });
    },
    
    handleSelectionChange() {
        const selection = window.getSelection();
        
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            
            if (!range.isCollapsed && this.isInReaderContent(range)) {
                this.selectedRange = range.cloneRange();
                this.selectedReaderId = this.getReaderIdFromRange(range);
                
                if (this.toolbar) {
                    const rect = range.getBoundingClientRect();
                    this.showToolbar(rect.left + window.scrollX, rect.top + window.scrollY - 60);
                }
            }
        }
    },
    
    isInReaderContent(range) {
        const container = range.commonAncestorContainer;
        const element = container.nodeType === 3 ? container.parentElement : container;
        
        return element.closest('.reader-content') !== null;
    },
    
    getReaderIdFromRange(range) {
        const container = range.commonAncestorContainer;
        const element = container.nodeType === 3 ? container.parentElement : container;
        
        const readerContent = element.closest('.reader-content');
        if (readerContent) {
            const match = readerContent.id.match(/reader-content-(\d+)/);
            if (match) {
                return parseInt(match[1]);
            }
        }
        return 1;
    },
    
    showToolbar(x, y) {
        if (!this.toolbar) return;
        
        this.toolbar.classList.remove('hidden');
        
        const toolbarRect = this.toolbar.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        
        if (x + toolbarRect.width > viewportWidth) {
            x = viewportWidth - toolbarRect.width - 20;
        }
        if (x < 0) x = 20;
        
        this.toolbar.style.left = `${x}px`;
        this.toolbar.style.top = `${Math.max(10, y)}px`;
        this.toolbar.style.position = 'fixed';
    },
    
    hideToolbar() {
        if (this.toolbar) {
            this.toolbar.classList.add('hidden');
        }
        this.selectedRange = null;
        this.selectedAnnotation = null;
    },
    
    applyAnnotation(type, color = null) {
        if (!this.selectedRange || this.selectedRange.isCollapsed) return;
        
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(this.selectedRange);
        
        const newColor = color || this.currentColor;
        
        try {
            const annotatedElements = this.wrapRangeWithAnnotation(this.selectedRange, type, newColor);
            
            if (this.selectedReaderId && annotatedElements.length > 0) {
                const reader = ReaderManager.getReader(this.selectedReaderId);
                if (reader && reader.currentBook) {
                    const bookId = reader.currentBook.id;
                    const groupId = `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                    
                    annotatedElements.forEach((element, index) => {
                        const annotationId = `ann_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                        element.dataset.annotationId = annotationId;
                        element.dataset.bookId = bookId;
                        element.dataset.type = type;
                        element.dataset.groupId = groupId;
                        if (color) {
                            element.dataset.color = newColor;
                        }
                        
                        if (index === annotatedElements.length - 1) {
                            element.classList.add('annotation-last');
                            element.dataset.isLast = 'true';
                        }
                        
                        Storage.addAnnotation(bookId, {
                            id: annotationId,
                            groupId: groupId,
                            type: type,
                            color: newColor,
                            chapterIndex: reader.currentChapterIndex,
                            text: element.textContent,
                            isLast: index === annotatedElements.length - 1,
                            elementCount: annotatedElements.length,
                            serializedRange: this.serializeRange(this.selectedRange, element.parentElement)
                        });
                    });
                }
            }
            
            window.getSelection().removeAllRanges();
            this.hideToolbar();
            
        } catch (e) {
            console.error('Annotation error:', e);
        }
    },
    
    wrapRangeWithAnnotation(range, type, color) {
        const results = [];
        
        const startContainer = range.startContainer;
        const endContainer = range.endContainer;
        const startOffset = range.startOffset;
        const endOffset = range.endOffset;
        
        if (startContainer === endContainer && startContainer.nodeType === 3) {
            const textNode = startContainer;
            const nodeLength = textNode.textContent.length;
            
            const actualStartOffset = Math.max(0, Math.min(startOffset, nodeLength));
            const actualEndOffset = Math.max(actualStartOffset, Math.min(endOffset, nodeLength));
            
            if (actualStartOffset >= actualEndOffset) {
                return results;
            }
            
            const element = this.createAnnotationElement(type, color);
            
            const parent = textNode.parentNode;
            const textBefore = textNode.textContent.substring(0, actualStartOffset);
            const textAnnotated = textNode.textContent.substring(actualStartOffset, actualEndOffset);
            const textAfter = textNode.textContent.substring(actualEndOffset);
            
            element.textContent = textAnnotated;
            
            if (textBefore.length > 0) {
                const beforeNode = document.createTextNode(textBefore);
                parent.insertBefore(beforeNode, textNode);
            }
            
            parent.insertBefore(element, textNode);
            
            if (textAfter.length > 0) {
                textNode.textContent = textAfter;
            } else {
                parent.removeChild(textNode);
            }
            
            results.push(element);
        } else {
            const nodes = this.getNodesInRange(range);
            
            nodes.forEach((node, index) => {
                if (node.nodeType === 3) {
                    const nodeLength = node.textContent.length;
                    let nodeStartOffset = 0;
                    let nodeEndOffset = nodeLength;
                    
                    if (index === 0 && node === startContainer) {
                        nodeStartOffset = Math.max(0, Math.min(startOffset, nodeLength));
                    }
                    if (index === nodes.length - 1 && node === endContainer) {
                        nodeEndOffset = Math.max(nodeStartOffset, Math.min(endOffset, nodeLength));
                    }
                    
                    if (nodeStartOffset >= nodeEndOffset) {
                        return;
                    }
                    
                    const element = this.createAnnotationElement(type, color);
                    
                    const parent = node.parentNode;
                    const textBefore = node.textContent.substring(0, nodeStartOffset);
                    const textAnnotated = node.textContent.substring(nodeStartOffset, nodeEndOffset);
                    const textAfter = node.textContent.substring(nodeEndOffset);
                    
                    element.textContent = textAnnotated;
                    
                    if (textBefore.length > 0) {
                        const beforeNode = document.createTextNode(textBefore);
                        parent.insertBefore(beforeNode, node);
                    }
                    
                    parent.insertBefore(element, node);
                    
                    if (textAfter.length > 0) {
                        node.textContent = textAfter;
                    } else {
                        parent.removeChild(node);
                    }
                    
                    results.push(element);
                }
            });
        }
        
        return results;
    },
    
    getNodesInRange(range) {
        const nodes = [];
        const startNode = range.startContainer;
        const endNode = range.endContainer;
        
        const nodeIterator = document.createNodeIterator(
            range.commonAncestorContainer,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );
        
        let currentNode;
        while (currentNode = nodeIterator.nextNode()) {
            const nodeLength = currentNode.length;
            
            if (nodeLength === 0) continue;
            
            if (currentNode === startNode || currentNode === endNode) {
                nodes.push(currentNode);
                continue;
            }
            
            try {
                const startsBeforeRange = range.comparePoint(currentNode, 0) < 0;
                const endsAfterRange = range.comparePoint(currentNode, nodeLength - 1) > 0;
                
                if (!startsBeforeRange && !endsAfterRange) {
                    nodes.push(currentNode);
                }
            } catch (e) {
                try {
                    if (range.isPointInRange(currentNode, 0) || range.isPointInRange(currentNode, Math.floor(nodeLength / 2))) {
                        nodes.push(currentNode);
                    }
                } catch (e2) {
                    console.warn('Node range check failed:', e2);
                }
            }
        }
        
        return nodes;
    },
    
    createAnnotationElement(type, color) {
        const span = document.createElement('span');
        span.className = `annotation-${type}`;
        span.dataset.type = type;
        
        if (color) {
            span.style.color = color;
        }
        
        span.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectAnnotation(span);
        });
        
        return span;
    },
    
    getAnnotationPriority(type) {
        const priorities = {
            'thought': 3,
            'bookmark': 2,
            'underline': 1,
            'wavy': 1,
            'strikethrough': 1,
            'color': 1
        };
        return priorities[type] || 0;
    },
    
    selectAnnotation(element) {
        this.selectedAnnotation = element;
        
        const type = element.dataset.type;
        const color = element.dataset.color || this.currentColor;
        const thoughtId = element.dataset.thoughtId;
        const bookmarkId = element.dataset.bookmarkId;
        const bookId = element.dataset.bookId;
        
        const rect = element.getBoundingClientRect();
        this.showToolbar(rect.left + window.scrollX, rect.top + window.scrollY - 60);
        
        if (color && this.toolbar) {
            const colorBtns = this.toolbar.querySelectorAll('.color-btn');
            colorBtns.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.color === color);
            });
            this.currentColor = color;
        }
        
        if (type === 'thought' && thoughtId && bookId) {
            setTimeout(() => {
                App.showThoughtDetail(thoughtId, bookId);
            }, 100);
        } else if (type === 'bookmark' && bookmarkId && bookId) {
            setTimeout(() => {
                App.showBookmarkDetail(bookmarkId, bookId);
            }, 100);
        }
    },
    
    extractPureText(element) {
        if (!element) return '';
        
        let text = '';
        const childNodes = element.childNodes;
        
        for (let i = 0; i < childNodes.length; i++) {
            const node = childNodes[i];
            
            if (node.nodeType === Node.TEXT_NODE) {
                text += node.textContent;
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                let isTooltip = false;
                if (node.className) {
                    const className = String(node.className);
                    if (className.indexOf('thought-tooltip') >= 0 || 
                        className.indexOf('bookmark-tooltip') >= 0) {
                        isTooltip = true;
                    }
                }
                if (node.classList) {
                    if (node.classList.contains('thought-tooltip') || 
                        node.classList.contains('bookmark-tooltip')) {
                        isTooltip = true;
                    }
                }
                
                if (!isTooltip) {
                    text += this.extractPureText(node);
                }
            }
        }
        
        return text;
    },

    removeSelectedAnnotation() {
        if (!this.selectedAnnotation) return;
        
        const groupId = this.selectedAnnotation.dataset.groupId;
        const annotationId = this.selectedAnnotation.dataset.annotationId;
        const bookmarkId = this.selectedAnnotation.dataset.bookmarkId;
        const thoughtId = this.selectedAnnotation.dataset.thoughtId;
        const type = this.selectedAnnotation.dataset.type;
        const bookId = this.selectedAnnotation.dataset.bookId;
        
        let allElements;
        if (thoughtId) {
            allElements = document.querySelectorAll(`span[data-thought-id="${thoughtId}"]`);
        } else if (bookmarkId) {
            allElements = document.querySelectorAll(`span[data-bookmark-id="${bookmarkId}"]`);
        } else if (groupId) {
            allElements = document.querySelectorAll(`span[data-group-id="${groupId}"]`);
        } else {
            allElements = [this.selectedAnnotation];
        }
        
        const elementsToRemove = Array.from(allElements);
        
        const elementsList = [];
        for (const element of elementsToRemove) {
            if (element && element.parentNode) {
                elementsList.push(element);
            }
        }
        
        for (const element of elementsList) {
            if (!element || !element.parentNode) continue;
            
            const parent = element.parentNode;
            const pureText = this.extractPureText(element);
            const textNode = document.createTextNode(pureText);
            parent.replaceChild(textNode, element);
            parent.normalize();
        }
        
        if (bookId) {
            if (thoughtId) {
                Storage.removeThought(bookId, thoughtId);
            } else if (bookmarkId) {
                Storage.removeBookmark(bookId, bookmarkId);
            } else if (annotationId) {
                Storage.removeAnnotation(bookId, annotationId);
            }
        }
        
        if ((type === 'bookmark' || type === 'thought') && typeof App !== 'undefined') {
            if (type === 'bookmark' && App.loadBookmarks) {
                App.loadBookmarks();
            }
            if (type === 'thought' && App.loadThoughts) {
                App.loadThoughts();
            }
        }
        
        this.hideToolbar();
    },
    
    serializeRange(range, container) {
        try {
            const startContainer = range.startContainer;
            const endContainer = range.endContainer;
            
            return {
                startOffset: range.startOffset,
                endOffset: range.endOffset,
                startText: startContainer.nodeType === 3 ? 
                    startContainer.textContent.substring(0, Math.min(range.startOffset + 5, startContainer.textContent.length)) : '',
                endText: endContainer.nodeType === 3 ? 
                    endContainer.textContent.substring(0, Math.min(range.endOffset + 5, endContainer.textContent.length)) : ''
            };
        } catch (e) {
            return null;
        }
    },
    
    applyAnnotations(readerId) {
        const reader = ReaderManager.getReader(readerId);
        if (!reader || !reader.currentBook) return;
        
        const bookId = reader.currentBook.id;
        const chapterIndex = reader.currentChapterIndex;
        
        const annotations = Storage.getAnnotationsByBook(bookId);
        const chapterAnnotations = annotations.filter(a => a.chapterIndex === chapterIndex);
        
        if (chapterAnnotations.length === 0) return;
        
        const readerContent = document.getElementById(`reader-content-${readerId}`);
        if (!readerContent) return;
        
        const processedIds = new Set();
        
        chapterAnnotations.forEach(annotation => {
            if (annotation.text && !processedIds.has(annotation.id)) {
                const spans = readerContent.querySelectorAll('span');
                spans.forEach(span => {
                    if (span.textContent === annotation.text && !span.dataset.annotationId) {
                        span.dataset.annotationId = annotation.id;
                        span.dataset.bookId = bookId;
                        span.dataset.type = annotation.type;
                        
                        if (annotation.groupId) {
                            span.dataset.groupId = annotation.groupId;
                        }
                        
                        if (annotation.color) {
                            span.dataset.color = annotation.color;
                            span.style.color = annotation.color;
                        }
                        
                        span.className = `annotation-${annotation.type}`;
                        
                        if (annotation.isLast) {
                            span.classList.add('annotation-last');
                            span.dataset.isLast = 'true';
                        }
                        
                        span.addEventListener('click', (e) => {
                            e.stopPropagation();
                            this.selectAnnotation(span);
                        });
                        
                        processedIds.add(annotation.id);
                    }
                });
            }
        });
    },
    
    clearAnnotations(readerId) {
        const readerContent = document.getElementById(`reader-content-${readerId}`);
        if (!readerContent) return;
        
        const annotatedElements = readerContent.querySelectorAll('[data-annotation-id]');
        annotatedElements.forEach(element => {
            const parent = element.parentNode;
            const textNode = document.createTextNode(element.textContent);
            parent.replaceChild(textNode, element);
            parent.normalize();
        });
    },
    
    openThoughtModal() {
        if (!this.selectedRange || this.selectedRange.isCollapsed) return;
        
        const selectedText = this.selectedRange.toString();
        const modalTitle = document.getElementById('thought-modal-title');
        const selectedTextEl = document.getElementById('thought-selected-text');
        const thoughtInput = document.getElementById('thought-content-input');
        
        if (modalTitle) {
            modalTitle.textContent = '添加想法';
        }
        if (selectedTextEl) {
            selectedTextEl.textContent = selectedText;
        }
        if (thoughtInput) {
            thoughtInput.value = '';
            thoughtInput.focus();
        }
        
        this.isEditingThought = false;
        this.currentThoughtId = null;
        
        this.savedThoughtRange = this.selectedRange.cloneRange();
        this.savedThoughtReaderId = this.selectedReaderId;
        
        this.hideToolbar();
        
        const modal = document.getElementById('thought-modal');
        if (modal) {
            modal.classList.add('active');
        }
    },
    
    openThoughtEditModal(thoughtId, bookId) {
        const thought = Storage.getThought(bookId, thoughtId);
        if (!thought) return;
        
        const modalTitle = document.getElementById('thought-modal-title');
        const selectedTextEl = document.getElementById('thought-selected-text');
        const thoughtInput = document.getElementById('thought-content-input');
        
        if (modalTitle) {
            modalTitle.textContent = '编辑想法';
        }
        if (selectedTextEl) {
            selectedTextEl.textContent = thought.text || '';
        }
        if (thoughtInput) {
            thoughtInput.value = thought.content || '';
            thoughtInput.focus();
        }
        
        this.isEditingThought = true;
        this.currentThoughtId = thoughtId;
        this.currentThoughtBookId = bookId;
        
        const modal = document.getElementById('thought-modal');
        if (modal) {
            modal.classList.add('active');
        }
    },
    
    saveThought() {
        const thoughtInput = document.getElementById('thought-content-input');
        const selectedTextEl = document.getElementById('thought-selected-text');
        
        if (!thoughtInput) return;
        
        const content = thoughtInput.value.trim();
        const selectedText = selectedTextEl ? selectedTextEl.textContent : '';
        
        if (this.isEditingThought && this.currentThoughtId && this.currentThoughtBookId) {
            Storage.updateThought(this.currentThoughtBookId, this.currentThoughtId, {
                content: content,
                updatedAt: Date.now()
            });
            
            this.closeThoughtModal();
            
            if (typeof App !== 'undefined' && App.loadThoughts) {
                App.loadThoughts();
            }
            return;
        } else {
            if (!this.savedThoughtReaderId) {
                alert('请先在阅读器中选中文字');
                return;
            }
            
            const reader = ReaderManager.getReader(this.savedThoughtReaderId);
            if (!reader || !reader.currentBook) {
                alert('请先打开一本书');
                return;
            }
            
            const bookId = reader.currentBook.id;
            
            const newThought = Storage.addThought(bookId, {
                text: selectedText,
                content: content,
                chapterIndex: reader.currentChapterIndex,
                chapterTitle: reader.currentBook.chapters && reader.currentBook.chapters[reader.currentChapterIndex] 
                    ? reader.currentBook.chapters[reader.currentChapterIndex].title 
                    : '未知章节'
            });
            
            this.applyThoughtToText(newThought);
        }
        
        this.closeThoughtModal();
        
        if (typeof App !== 'undefined' && App.loadThoughts) {
            App.loadThoughts();
        }
    },
    
    applyThoughtToText(thought) {
        if (!this.savedThoughtRange || this.savedThoughtRange.isCollapsed) return;
        
        try {
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(this.savedThoughtRange);
            
            const annotatedElements = this.wrapRangeWithAnnotation(this.savedThoughtRange, 'thought', null);
            
            if (annotatedElements.length > 0) {
                annotatedElements.forEach(element => {
                    element.dataset.thoughtId = thought.id;
                    element.dataset.bookId = thought.bookId;
                    element.dataset.type = 'thought';
                    
                    this.addThoughtTooltip(element, thought.content);
                });
            }
            
            window.getSelection().removeAllRanges();
            
            this.savedThoughtRange = null;
            this.savedThoughtReaderId = null;
            
        } catch (e) {
            console.error('Thought annotation error:', e);
        }
    },
    
    addThoughtTooltip(element, content) {
        const tooltip = document.createElement('div');
        tooltip.className = 'thought-tooltip';
        
        const label = document.createElement('div');
        label.className = 'thought-tooltip-label';
        label.textContent = '想法：';
        
        const text = document.createElement('div');
        text.className = 'thought-tooltip-text';
        text.textContent = content;
        
        tooltip.appendChild(label);
        tooltip.appendChild(text);
        element.appendChild(tooltip);
    },
    
    closeThoughtModal() {
        const modal = document.getElementById('thought-modal');
        if (modal) {
            modal.classList.remove('active');
        }
        this.currentThoughtId = null;
        this.currentThoughtBookId = null;
        this.isEditingThought = false;
    },
    
    applyThoughts(readerId) {
        const reader = ReaderManager.getReader(readerId);
        if (!reader || !reader.currentBook) return;
        
        const bookId = reader.currentBook.id;
        const chapterIndex = reader.currentChapterIndex;
        
        const thoughts = Storage.getThoughtsByBook(bookId);
        const chapterThoughts = thoughts.filter(t => t.chapterIndex === chapterIndex);
        
        if (chapterThoughts.length === 0) return;
        
        const readerContent = document.getElementById(`reader-content-${readerId}`);
        if (!readerContent) return;
        
        chapterThoughts.forEach(thought => {
            if (!thought.text) return;
            
            const textNodes = this.getAllTextNodes(readerContent);
            
            for (let i = 0; i < textNodes.length; i++) {
                const node = textNodes[i];
                const text = node.textContent;
                const index = text.indexOf(thought.text);
                
                if (index !== -1) {
                    try {
                        const range = document.createRange();
                        range.setStart(node, index);
                        range.setEnd(node, index + thought.text.length);
                        
                        const annotatedElements = this.wrapRangeWithAnnotation(range, 'thought', null);
                        
                        if (annotatedElements.length > 0) {
                            annotatedElements.forEach(element => {
                                element.dataset.thoughtId = thought.id;
                                element.dataset.bookId = bookId;
                                element.dataset.type = 'thought';
                                
                                this.addThoughtTooltip(element, thought.content);
                            });
                        }
                    } catch (e) {
                        console.error('Error applying thought:', e);
                    }
                    
                    break;
                }
            }
        });
    },
    
    getAllTextNodes(element) {
        const nodes = [];
        const walker = document.createTreeWalker(
            element,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );
        
        let node;
        while (node = walker.nextNode()) {
            if (node.textContent.trim().length > 0) {
                nodes.push(node);
            }
        }
        
        return nodes;
    },

    openBookmarkModal() {
        if (!this.selectedRange || this.selectedRange.isCollapsed) return;

        const selectedText = this.selectedRange.toString();
        const modalTitle = document.getElementById('bookmark-modal-title');
        const selectedTextEl = document.getElementById('bookmark-selected-text');
        const bookmarkInput = document.getElementById('bookmark-note-input');

        if (modalTitle) {
            modalTitle.textContent = '添加书签';
        }
        if (selectedTextEl) {
            selectedTextEl.textContent = selectedText;
        }
        if (bookmarkInput) {
            bookmarkInput.value = '';
            bookmarkInput.focus();
        }

        this.isEditingBookmark = false;
        this.currentBookmarkId = null;

        this.savedBookmarkRange = this.selectedRange.cloneRange();
        this.savedBookmarkReaderId = this.selectedReaderId;

        this.hideToolbar();

        const modal = document.getElementById('bookmark-modal');
        if (modal) {
            modal.classList.add('active');
        }
    },

    openBookmarkEditModal(bookmarkId, bookId) {
        const bookmark = Storage.getBookmark(bookId, bookmarkId);
        if (!bookmark) return;

        const modalTitle = document.getElementById('bookmark-modal-title');
        const selectedTextEl = document.getElementById('bookmark-selected-text');
        const bookmarkInput = document.getElementById('bookmark-note-input');

        if (modalTitle) {
            modalTitle.textContent = '编辑书签';
        }
        if (selectedTextEl) {
            selectedTextEl.textContent = bookmark.text || '';
        }
        if (bookmarkInput) {
            bookmarkInput.value = bookmark.note || '';
            bookmarkInput.focus();
        }

        this.isEditingBookmark = true;
        this.currentBookmarkId = bookmarkId;
        this.currentBookmarkBookId = bookId;

        const modal = document.getElementById('bookmark-modal');
        if (modal) {
            modal.classList.add('active');
        }
    },

    saveBookmark() {
        const bookmarkInput = document.getElementById('bookmark-note-input');
        const selectedTextEl = document.getElementById('bookmark-selected-text');

        if (!bookmarkInput) return;

        const note = bookmarkInput.value.trim();
        const selectedText = selectedTextEl ? selectedTextEl.textContent : '';

        if (this.isEditingBookmark && this.currentBookmarkId && this.currentBookmarkBookId) {
            Storage.updateBookmark(this.currentBookmarkBookId, this.currentBookmarkId, {
                note: note,
                updatedAt: Date.now()
            });

            this.closeBookmarkModal();

            if (typeof App !== 'undefined' && App.loadBookmarks) {
                App.loadBookmarks();
            }
            return;
        } else {
            if (!this.savedBookmarkReaderId) {
                alert('请先在阅读器中选中文字');
                return;
            }

            const reader = ReaderManager.getReader(this.savedBookmarkReaderId);
            if (!reader || !reader.currentBook) {
                alert('请先打开一本书');
                return;
            }

            const bookId = reader.currentBook.id;
            const contentEl = document.getElementById(`reader-content-${this.savedBookmarkReaderId}`);
            const scrollTop = contentEl ? contentEl.scrollTop : 0;

            const newBookmark = Storage.addBookmark(bookId, {
                text: selectedText,
                note: note,
                chapterIndex: reader.currentChapterIndex,
                chapterTitle: reader.currentBook.chapters && reader.currentBook.chapters[reader.currentChapterIndex] 
                    ? reader.currentBook.chapters[reader.currentChapterIndex].title 
                    : '未知章节',
                scrollTop: scrollTop,
                pageIndex: reader.currentPageIndex
            });

            this.applyBookmarkToText(newBookmark);
        }

        this.closeBookmarkModal();

        if (typeof App !== 'undefined' && App.loadBookmarks) {
            App.loadBookmarks();
        }
    },

    applyBookmarkToText(bookmark) {
        if (!this.savedBookmarkRange || this.savedBookmarkRange.isCollapsed) return;

        try {
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(this.savedBookmarkRange);

            const annotatedElements = this.wrapRangeWithAnnotation(this.savedBookmarkRange, 'bookmark', null);

            if (annotatedElements.length > 0) {
                annotatedElements.forEach((element, index) => {
                    element.dataset.bookmarkId = bookmark.id;
                    element.dataset.bookId = bookmark.bookId;
                    element.dataset.type = 'bookmark';
                    element.dataset.groupId = bookmark.id;

                    if (index === annotatedElements.length - 1) {
                        element.classList.add('annotation-last');
                        element.dataset.isLast = 'true';
                    }

                    this.addBookmarkTooltip(element, bookmark.note);
                });
            }

            window.getSelection().removeAllRanges();

            this.savedBookmarkRange = null;
            this.savedBookmarkReaderId = null;

        } catch (e) {
            console.error('Bookmark annotation error:', e);
        }
    },

    addBookmarkTooltip(element, content) {
        const tooltip = document.createElement('div');
        tooltip.className = 'bookmark-tooltip';

        const label = document.createElement('div');
        label.className = 'bookmark-tooltip-label';
        label.textContent = '书签：';

        const text = document.createElement('div');
        text.className = 'bookmark-tooltip-text';
        text.textContent = content || '(无备注)';

        tooltip.appendChild(label);
        tooltip.appendChild(text);
        element.appendChild(tooltip);
    },

    closeBookmarkModal() {
        const modal = document.getElementById('bookmark-modal');
        if (modal) {
            modal.classList.remove('active');
        }
        this.currentBookmarkId = null;
        this.currentBookmarkBookId = null;
        this.isEditingBookmark = false;
    },

    applyBookmarks(readerId) {
        const reader = ReaderManager.getReader(readerId);
        if (!reader || !reader.currentBook) return;

        const bookId = reader.currentBook.id;
        const chapterIndex = reader.currentChapterIndex;

        const bookmarks = Storage.getBookmarksByBook(bookId);
        const chapterBookmarks = bookmarks.filter(b => b.chapterIndex === chapterIndex);

        if (chapterBookmarks.length === 0) return;

        const readerContent = document.getElementById(`reader-content-${readerId}`);
        if (!readerContent) return;

        chapterBookmarks.forEach(bookmark => {
            if (!bookmark.text) return;

            const textNodes = this.getAllTextNodes(readerContent);

            for (let i = 0; i < textNodes.length; i++) {
                const node = textNodes[i];
                const text = node.textContent;
                const index = text.indexOf(bookmark.text);

                if (index !== -1) {
                    try {
                        const range = document.createRange();
                        range.setStart(node, index);
                        range.setEnd(node, index + bookmark.text.length);

                        const annotatedElements = this.wrapRangeWithAnnotation(range, 'bookmark', null);

                        if (annotatedElements.length > 0) {
                            annotatedElements.forEach((element, elIndex) => {
                                element.dataset.bookmarkId = bookmark.id;
                                element.dataset.bookId = bookId;
                                element.dataset.type = 'bookmark';
                                element.dataset.groupId = bookmark.id;

                                if (elIndex === annotatedElements.length - 1) {
                                    element.classList.add('annotation-last');
                                    element.dataset.isLast = 'true';
                                }

                                this.addBookmarkTooltip(element, bookmark.note);
                            });
                        }
                    } catch (e) {
                        console.error('Error applying bookmark:', e);
                    }

                    break;
                }
            }
        });
    }
};
