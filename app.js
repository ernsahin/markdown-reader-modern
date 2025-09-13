class MarkdownReader {
    constructor() {
        this.files = [];
        this.currentIndex = 0;
        this.isEditing = false;
        this.originalContent = '';
        this.searchTerm = '';
        this.filteredFiles = [];
        this.fontSize = 16; // Default font size
        this.lastUploadedFileIndex = -1; // Track last uploaded file for navigation
        this.init();
        this.loadFromCache();
    }

    init() {
        this.setupEventListeners();
        this.setupDragAndDrop();
        this.initDarkMode();
        this.setupExportDropdown();
        this.loadFontSize();
    }

    initDarkMode() {
        const savedTheme = localStorage.getItem('darkMode');
        if (savedTheme === 'true') {
            document.body.classList.add('dark-mode');
            document.getElementById('dark-mode-toggle').textContent = '☀️';
        }
    }

    loadFontSize() {
        const savedFontSize = localStorage.getItem('fontSize');
        if (savedFontSize) {
            this.fontSize = parseInt(savedFontSize);
            this.applyFontSize();
        }
    }

    applyFontSize() {
        const content = document.getElementById('markdown-content');
        const editor = document.getElementById('markdown-editor');
        content.style.fontSize = `${this.fontSize}px`;
        editor.style.fontSize = `${this.fontSize}px`;
        
        // Update font size display
        const fontSizeDisplay = document.getElementById('font-size-display');
        if (fontSizeDisplay) {
            fontSizeDisplay.textContent = `${this.fontSize}px`;
        }
    }

    increaseFontSize() {
        if (this.fontSize < 24) {
            this.fontSize += 2;
            this.applyFontSize();
            localStorage.setItem('fontSize', this.fontSize.toString());
        }
    }

    decreaseFontSize() {
        if (this.fontSize > 12) {
            this.fontSize -= 2;
            this.applyFontSize();
            localStorage.setItem('fontSize', this.fontSize.toString());
        }
    }

    resetFontSize() {
        this.fontSize = 16;
        this.applyFontSize();
        localStorage.setItem('fontSize', this.fontSize.toString());
    }

    showNotification(message, type = 'success') {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification ${type}`;
        
        // Show notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Hide notification after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.classList.add('hidden');
            }, 300);
        }, 3000);
    }

    setupEventListeners() {
        const fileInput = document.getElementById('file-input');
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const backToUpload = document.getElementById('back-to-upload');
        const clearAllBtn = document.getElementById('clear-all-btn');
        const editBtn = document.getElementById('edit-btn');
        const saveBtn = document.getElementById('save-btn');
        const cancelBtn = document.getElementById('cancel-btn');
        const darkModeToggle = document.getElementById('dark-mode-toggle');
        const searchInput = document.getElementById('search-input');
        const favoriteBtn = document.getElementById('favorite-btn');
        const exportPdf = document.getElementById('export-pdf');
        const exportHtml = document.getElementById('export-html');
        const exportTxt = document.getElementById('export-txt');
        const printBtn = document.getElementById('print-btn');
        const fontIncreaseBtn = document.getElementById('font-increase');
        const fontDecreaseBtn = document.getElementById('font-decrease');
        const fontResetBtn = document.getElementById('font-reset');
        const contentSearchInput = document.getElementById('content-search-input');

        fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        prevBtn.addEventListener('click', () => this.previousFile());
        nextBtn.addEventListener('click', () => this.nextFile());
        backToUpload.addEventListener('click', () => this.showUploadSection());
        clearAllBtn.addEventListener('click', () => this.clearAllFiles());
        editBtn.addEventListener('click', () => this.enterEditMode());
        saveBtn.addEventListener('click', () => this.saveChanges());
        cancelBtn.addEventListener('click', () => this.cancelEdit());
        darkModeToggle.addEventListener('click', () => this.toggleDarkMode());
        searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
        favoriteBtn.addEventListener('click', () => this.toggleFavorite());
        exportPdf.addEventListener('click', () => this.exportToPDF());
        exportHtml.addEventListener('click', () => this.exportToHTML());
        exportTxt.addEventListener('click', () => this.exportToText());
        printBtn.addEventListener('click', () => this.printFile());
        
        if (fontIncreaseBtn) fontIncreaseBtn.addEventListener('click', () => this.increaseFontSize());
        if (fontDecreaseBtn) fontDecreaseBtn.addEventListener('click', () => this.decreaseFontSize());
        if (fontResetBtn) fontResetBtn.addEventListener('click', () => this.resetFontSize());
        if (contentSearchInput) {
            contentSearchInput.addEventListener('input', (e) => this.handleContentSearch(e.target.value));
            contentSearchInput.addEventListener('focus', () => this.showSearchResults());
            contentSearchInput.addEventListener('blur', () => setTimeout(() => this.hideSearchResults(), 200));
        }
        
        // Hide search results when clicking elsewhere
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.content-search')) {
                this.hideSearchResults();
            }
        });
    }

    setupExportDropdown() {
        const exportBtn = document.getElementById('export-btn');
        const dropdownContent = document.querySelector('.dropdown-content');

        exportBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdownContent.classList.toggle('hidden');
        });

        document.addEventListener('click', () => {
            dropdownContent.classList.add('hidden');
        });

        dropdownContent.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }

    handleSearch(searchTerm) {
        this.searchTerm = searchTerm.toLowerCase();
        this.filterFiles();
        this.updateFileList();
    }

    handleContentSearch(searchTerm) {
        if (!searchTerm.trim()) {
            this.hideSearchResults();
            this.clearContentHighlights();
            return;
        }

        if (this.files.length === 0) return;

        const results = this.searchInCurrentContent(searchTerm);
        this.displaySearchResults(results, searchTerm);
    }

    searchInCurrentContent(searchTerm) {
        if (this.files.length === 0) return [];
        
        const currentFile = this.files[this.currentIndex];
        const content = currentFile.content.toLowerCase();
        const searchLower = searchTerm.toLowerCase();
        const results = [];
        
        const lines = currentFile.content.split('\n');
        
        lines.forEach((line, lineIndex) => {
            const lowerLine = line.toLowerCase();
            let startIndex = 0;
            
            while ((startIndex = lowerLine.indexOf(searchLower, startIndex)) !== -1) {
                const contextStart = Math.max(0, startIndex - 30);
                const contextEnd = Math.min(line.length, startIndex + searchLower.length + 30);
                const context = line.substring(contextStart, contextEnd);
                
                results.push({
                    line: lineIndex + 1,
                    context: context,
                    matchStart: startIndex - contextStart,
                    matchLength: searchLower.length,
                    fullLine: line
                });
                
                startIndex += searchLower.length;
            }
        });
        
        return results.slice(0, 10); // Limit to 10 results
    }

    displaySearchResults(results, searchTerm) {
        const searchResults = document.getElementById('search-results');
        
        if (results.length === 0) {
            searchResults.innerHTML = '<div class="search-result-item">No matches found</div>';
        } else {
            searchResults.innerHTML = results.map(result => {
                const beforeMatch = result.context.substring(0, result.matchStart);
                const match = result.context.substring(result.matchStart, result.matchStart + result.matchLength);
                const afterMatch = result.context.substring(result.matchStart + result.matchLength);
                
                return `
                    <div class="search-result-item" data-line="${result.line}">
                        <div>Line ${result.line}: ${beforeMatch}<span class="search-match">${match}</span>${afterMatch}</div>
                        <div class="search-context">...${result.fullLine.substring(0, 80)}${result.fullLine.length > 80 ? '...' : ''}</div>
                    </div>
                `;
            }).join('');
            
            // Add click handlers
            searchResults.querySelectorAll('.search-result-item[data-line]').forEach(item => {
                item.addEventListener('click', () => {
                    const line = parseInt(item.dataset.line);
                    this.jumpToLine(line, searchTerm);
                    this.hideSearchResults();
                });
            });
        }
        
        this.showSearchResults();
    }

    jumpToLine(lineNumber, searchTerm) {
        // Highlight the search term in content
        this.highlightContentSearch(searchTerm);
        
        // Scroll to the approximate position (simplified)
        const content = document.getElementById('markdown-content');
        const allElements = content.querySelectorAll('*');
        
        // Simple approximation - scroll to a percentage based on line number
        if (this.files.length > 0) {
            const totalLines = this.files[this.currentIndex].content.split('\n').length;
            const scrollPercent = (lineNumber - 1) / totalLines;
            const scrollTop = content.scrollHeight * scrollPercent;
            content.scrollTop = scrollTop;
        }
    }

    highlightContentSearch(searchTerm) {
        if (!searchTerm) return;
        
        const content = document.getElementById('markdown-content');
        const walker = document.createTreeWalker(
            content,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );
        
        const textNodes = [];
        let node;
        while (node = walker.nextNode()) {
            if (node.textContent.trim()) {
                textNodes.push(node);
            }
        }
        
        textNodes.forEach(textNode => {
            const text = textNode.textContent;
            const regex = new RegExp(`(${this.escapeRegex(searchTerm)})`, 'gi');
            
            if (regex.test(text)) {
                const highlightedText = text.replace(regex, '<mark class="search-highlight">$1</mark>');
                const span = document.createElement('span');
                span.innerHTML = highlightedText;
                textNode.parentNode.replaceChild(span, textNode);
            }
        });
    }

    clearContentHighlights() {
        const content = document.getElementById('markdown-content');
        const highlights = content.querySelectorAll('.search-highlight');
        highlights.forEach(highlight => {
            const parent = highlight.parentNode;
            parent.replaceChild(document.createTextNode(highlight.textContent), highlight);
            parent.normalize();
        });
    }

    showSearchResults() {
        const searchResults = document.getElementById('search-results');
        if (searchResults && searchResults.innerHTML.trim()) {
            searchResults.style.display = 'block';
        }
    }

    hideSearchResults() {
        const searchResults = document.getElementById('search-results');
        if (searchResults) {
            searchResults.style.display = 'none';
        }
    }

    filterFiles() {
        if (!this.searchTerm) {
            this.filteredFiles = [...this.files];
        } else {
            this.filteredFiles = this.files.filter(file => {
                return file.name.toLowerCase().includes(this.searchTerm) ||
                       file.content.toLowerCase().includes(this.searchTerm);
            });
        }
    }

    toggleFavorite() {
        if (this.files.length === 0) return;
        
        const currentFile = this.files[this.currentIndex];
        currentFile.isFavorite = !currentFile.isFavorite;
        
        const favoriteBtn = document.getElementById('favorite-btn');
        favoriteBtn.textContent = currentFile.isFavorite ? '⭐' : '☆';
        favoriteBtn.style.color = currentFile.isFavorite ? '#ffd700' : '';
        
        this.saveToCache();
        this.updateFileList();
    }

    calculateStats(content) {
        const words = content.trim().split(/\s+/).filter(word => word.length > 0).length;
        const readingTime = Math.max(1, Math.ceil(words / 200)); // 200 words per minute
        return { words, readingTime };
    }

    updateStats() {
        if (this.files.length === 0) return;
        
        const currentFile = this.files[this.currentIndex];
        const stats = this.calculateStats(currentFile.content);
        
        document.getElementById('word-count').textContent = `${stats.words} words`;
        document.getElementById('reading-time').textContent = `${stats.readingTime} min read`;
        
        const lastModified = currentFile.lastModified || currentFile.uploadDate;
        const date = new Date(lastModified);
        document.getElementById('last-modified').textContent = date.toLocaleDateString();
    }

    async exportToPDF() {
        if (this.files.length === 0) return;
        
        const currentFile = this.files[this.currentIndex];
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        let yPosition = 20;
        const margin = 20;
        const pageWidth = 210;
        const pageHeight = 297;
        const contentWidth = pageWidth - (margin * 2);
        
        // Helper function to add new page if needed
        const checkPageBreak = (nextHeight) => {
            if (yPosition + nextHeight > pageHeight - margin) {
                pdf.addPage();
                yPosition = margin;
            }
        };
        
        // Add title
        pdf.setFontSize(20);
        pdf.setFont(undefined, 'bold');
        const titleHeight = 10;
        checkPageBreak(titleHeight);
        pdf.text(currentFile.name, margin, yPosition);
        yPosition += titleHeight + 5;
        
        // Add line under title
        pdf.setDrawColor(52, 152, 219);
        pdf.setLineWidth(0.5);
        pdf.line(margin, yPosition, pageWidth - margin, yPosition);
        yPosition += 10;
        
        // Parse markdown content to extract structure
        const lines = currentFile.content.split('\n');
        
        for (let line of lines) {
            line = line.trim();
            
            if (!line) {
                // Empty line
                yPosition += 4;
                continue;
            }
            
            // Headers
            if (line.startsWith('# ')) {
                pdf.setFontSize(18);
                pdf.setFont(undefined, 'bold');
                const headerText = line.substring(2);
                const headerHeight = 8;
                checkPageBreak(headerHeight + 3);
                pdf.text(headerText, margin, yPosition);
                yPosition += headerHeight + 3;
                
            } else if (line.startsWith('## ')) {
                pdf.setFontSize(16);
                pdf.setFont(undefined, 'bold');
                const headerText = line.substring(3);
                const headerHeight = 7;
                checkPageBreak(headerHeight + 2);
                pdf.text(headerText, margin, yPosition);
                yPosition += headerHeight + 2;
                
            } else if (line.startsWith('### ')) {
                pdf.setFontSize(14);
                pdf.setFont(undefined, 'bold');
                const headerText = line.substring(4);
                const headerHeight = 6;
                checkPageBreak(headerHeight + 2);
                pdf.text(headerText, margin, yPosition);
                yPosition += headerHeight + 2;
                
            } else if (line.startsWith('```')) {
                // Code block start/end
                continue;
                
            } else if (line.startsWith('- ') || line.startsWith('* ')) {
                // List items
                pdf.setFontSize(12);
                pdf.setFont(undefined, 'normal');
                const listText = '• ' + line.substring(2);
                const splitText = pdf.splitTextToSize(listText, contentWidth - 10);
                const textHeight = splitText.length * 5;
                checkPageBreak(textHeight);
                pdf.text(splitText, margin + 5, yPosition);
                yPosition += textHeight + 2;
                
            } else if (line.includes('`') && !line.startsWith('```')) {
                // Inline code - handle specially
                pdf.setFontSize(12);
                pdf.setFont(undefined, 'normal');
                const splitText = pdf.splitTextToSize(line, contentWidth);
                const textHeight = splitText.length * 5;
                checkPageBreak(textHeight);
                pdf.text(splitText, margin, yPosition);
                yPosition += textHeight + 2;
                
            } else {
                // Regular paragraph
                pdf.setFontSize(12);
                pdf.setFont(undefined, 'normal');
                const splitText = pdf.splitTextToSize(line, contentWidth);
                const textHeight = splitText.length * 5;
                checkPageBreak(textHeight);
                pdf.text(splitText, margin, yPosition);
                yPosition += textHeight + 3;
            }
        }
        
        // Add footer with page numbers
        const pageCount = pdf.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            pdf.setPage(i);
            pdf.setFontSize(10);
            pdf.setFont(undefined, 'normal');
            pdf.text(`Page ${i} of ${pageCount}`, pageWidth - 40, pageHeight - 10);
        }
        
        pdf.save(`${currentFile.name.replace(/\.[^/.]+$/, "")}.pdf`);
    }

    exportToHTML() {
        if (this.files.length === 0) return;
        
        const currentFile = this.files[this.currentIndex];
        const htmlContent = marked.parse(currentFile.content);
        
        const fullHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${currentFile.name}</title>
    <style>
        body { font-family: Inter, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.6; }
        h1, h2, h3, h4, h5, h6 { color: #2c3e50; }
        code { background: #f1f3f4; padding: 2px 6px; border-radius: 4px; }
        pre { background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; padding: 20px; overflow-x: auto; }
        blockquote { border-left: 4px solid #3498db; padding-left: 20px; margin: 1rem 0; color: #666; font-style: italic; }
    </style>
</head>
<body>
    <h1>${currentFile.name}</h1>
    ${htmlContent}
</body>
</html>`;

        this.downloadFile(fullHTML, `${currentFile.name.replace(/\.[^/.]+$/, "")}.html`, 'text/html');
    }

    exportToText() {
        if (this.files.length === 0) return;
        
        const currentFile = this.files[this.currentIndex];
        this.downloadFile(currentFile.content, `${currentFile.name.replace(/\.[^/.]+$/, "")}.txt`, 'text/plain');
    }

    printFile() {
        if (this.files.length === 0) return;
        
        const currentFile = this.files[this.currentIndex];
        const htmlContent = marked.parse(currentFile.content);
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
<!DOCTYPE html>
<html>
<head>
    <title>Print - ${currentFile.name}</title>
    <style>
        body { font-family: Inter, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.6; }
        h1, h2, h3, h4, h5, h6 { color: #2c3e50; page-break-after: avoid; }
        code { background: #f1f3f4; padding: 2px 6px; border-radius: 4px; }
        pre { background: #f8f9fa; border: 1px solid #e9ecef; border-radius: 8px; padding: 20px; overflow-x: auto; page-break-inside: avoid; }
        blockquote { border-left: 4px solid #3498db; padding-left: 20px; margin: 1rem 0; color: #666; font-style: italic; }
        @media print { body { margin: 0; } }
    </style>
</head>
<body>
    <h1>${currentFile.name}</h1>
    ${htmlContent}
</body>
</html>`);
        
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 250);
    }

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    toggleDarkMode() {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        document.getElementById('dark-mode-toggle').textContent = isDark ? '☀️' : '🌙';
        localStorage.setItem('darkMode', isDark);
    }

    setupDragAndDrop() {
        const uploadArea = document.querySelector('.upload-placeholder');
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            
            const files = Array.from(e.dataTransfer.files).filter(file => 
                file.name.endsWith('.md') || file.name.endsWith('.txt')
            );
            
            if (files.length > 0) {
                this.processFiles(files);
            }
        });
    }

    async handleFileUpload(event) {
        const files = Array.from(event.target.files);
        await this.processFiles(files);
    }

    async processFiles(files) {
        const newFiles = [];
        const failedFiles = [];
        
        for (const file of files) {
            try {
                const content = await this.readFile(file);
                const fileData = {
                    id: Date.now() + Math.random(),
                    name: file.name,
                    content: content,
                    originalFile: file,
                    uploadDate: new Date().toISOString(),
                    lastModified: new Date().toISOString(),
                    isFavorite: false,
                    revisions: [{ content, timestamp: new Date().toISOString(), action: 'created' }]
                };
                newFiles.push(fileData);
                this.files.push(fileData);
            } catch (error) {
                console.error(`Error reading file ${file.name}:`, error);
                failedFiles.push(file.name);
            }
        }

        // Show error notification if there were failed files
        if (failedFiles.length > 0) {
            this.showNotification(`❌ Failed to upload: ${failedFiles.join(', ')}`, 'error');
        }

        if (newFiles.length > 0) {
            this.filterFiles();
            this.saveToCache();
            
            // Show success notification
            const fileText = newFiles.length === 1 ? 'file' : 'files';
            this.showNotification(`✅ Successfully uploaded ${newFiles.length} ${fileText}!`);
            
            if (this.files.length === newFiles.length) {
                // First upload - go to first file
                this.currentIndex = 0;
            } else {
                // Additional upload - go to the last uploaded file
                this.currentIndex = this.files.length - 1;
            }
            
            this.lastUploadedFileIndex = this.currentIndex;
            
            // Always go back to content section after upload
            this.showContentSection();
            this.updateFileList();
            this.displayCurrentFile();
            this.updateNavigation();
        }
    }

    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(e);
            reader.readAsText(file);
        });
    }

    clearAllFiles() {
        if (confirm('Are you sure you want to clear all files? This action cannot be undone.')) {
            const fileCount = this.files.length;
            this.files = [];
            this.filteredFiles = [];
            this.currentIndex = 0;
            this.searchTerm = '';
            document.getElementById('search-input').value = '';
            this.clearCache();
            this.showUploadSection();
            this.showNotification(`🗑️ Cleared ${fileCount} files`);
        }
    }

    deleteFile(index) {
        const actualIndex = this.files.findIndex(f => f.id === this.filteredFiles[index].id);
        const fileName = this.files[actualIndex].name;
        if (confirm(`Are you sure you want to delete "${fileName}"?`)) {
            this.files.splice(actualIndex, 1);
            
            if (this.files.length === 0) {
                this.showUploadSection();
            } else {
                this.filterFiles();
                if (this.currentIndex >= this.filteredFiles.length) {
                    this.currentIndex = this.filteredFiles.length - 1;
                }
                if (this.currentIndex < 0) this.currentIndex = 0;
                this.updateFileList();
                this.displayCurrentFile();
                this.updateNavigation();
            }
            this.saveToCache();
            this.showNotification(`🗑️ Deleted "${fileName}"`);
        }
    }

    enterEditMode() {
        if (this.files.length === 0) return;
        
        this.isEditing = true;
        this.originalContent = this.files[this.currentIndex].content;
        
        const content = document.getElementById('markdown-content');
        const editor = document.getElementById('markdown-editor');
        const editBtn = document.getElementById('edit-btn');
        const saveBtn = document.getElementById('save-btn');
        const cancelBtn = document.getElementById('cancel-btn');
        
        content.classList.add('hidden');
        editor.classList.remove('hidden');
        editBtn.classList.add('hidden');
        saveBtn.classList.remove('hidden');
        cancelBtn.classList.remove('hidden');
        
        editor.value = this.originalContent;
        editor.focus();
    }

    saveChanges() {
        const editor = document.getElementById('markdown-editor');
        const newContent = editor.value;
        const currentFile = this.files[this.currentIndex];
        
        // Add to revision history
        currentFile.revisions.push({
            content: newContent,
            timestamp: new Date().toISOString(),
            action: 'edited'
        });
        
        // Keep only last 10 revisions
        if (currentFile.revisions.length > 10) {
            currentFile.revisions = currentFile.revisions.slice(-10);
        }
        
        currentFile.content = newContent;
        currentFile.lastModified = new Date().toISOString();
        
        this.exitEditMode();
        this.displayCurrentFile();
        this.saveToCache();
        this.filterFiles(); // Re-filter in case content changed
        this.updateFileList();
        this.showNotification(`💾 Saved "${currentFile.name}"`);
    }

    cancelEdit() {
        this.exitEditMode();
    }

    exitEditMode() {
        this.isEditing = false;
        
        const content = document.getElementById('markdown-content');
        const editor = document.getElementById('markdown-editor');
        const editBtn = document.getElementById('edit-btn');
        const saveBtn = document.getElementById('save-btn');
        const cancelBtn = document.getElementById('cancel-btn');
        
        content.classList.remove('hidden');
        editor.classList.add('hidden');
        editBtn.classList.remove('hidden');
        saveBtn.classList.add('hidden');
        cancelBtn.classList.add('hidden');
    }

    saveToCache() {
        try {
            const cacheData = {
                files: this.files.map(file => ({
                    id: file.id,
                    name: file.name,
                    content: file.content,
                    uploadDate: file.uploadDate,
                    lastModified: file.lastModified,
                    isFavorite: file.isFavorite,
                    revisions: file.revisions
                })),
                currentIndex: this.currentIndex
            };
            localStorage.setItem('markdownReaderCache', JSON.stringify(cacheData));
        } catch (error) {
            console.error('Error saving to cache:', error);
        }
    }

    loadFromCache() {
        try {
            const cached = localStorage.getItem('markdownReaderCache');
            if (cached) {
                const cacheData = JSON.parse(cached);
                this.files = cacheData.files || [];
                this.currentIndex = cacheData.currentIndex || 0;
                
                // Ensure all files have required properties
                this.files.forEach(file => {
                    if (!file.isFavorite) file.isFavorite = false;
                    if (!file.revisions) file.revisions = [{ content: file.content, timestamp: file.uploadDate, action: 'created' }];
                    if (!file.lastModified) file.lastModified = file.uploadDate;
                });
                
                if (this.files.length > 0) {
                    this.filterFiles();
                    this.showContentSection();
                    this.updateFileList();
                    this.displayCurrentFile();
                    this.updateNavigation();
                }
            }
        } catch (error) {
            console.error('Error loading from cache:', error);
            this.clearCache();
        }
    }

    clearCache() {
        localStorage.removeItem('markdownReaderCache');
    }

    showUploadSection() {
        if (this.isEditing) {
            this.exitEditMode();
        }
        document.getElementById('upload-section').classList.remove('hidden');
        document.getElementById('content-section').classList.add('hidden');
        document.getElementById('file-nav').classList.add('hidden');
    }

    showContentSection() {
        document.getElementById('upload-section').classList.add('hidden');
        document.getElementById('content-section').classList.remove('hidden');
        document.getElementById('file-nav').classList.remove('hidden');
    }

    updateFileList() {
        const fileList = document.getElementById('file-list');
        fileList.innerHTML = '';
        
        // Sort files: favorites first, then by name
        const sortedFiles = [...this.filteredFiles].sort((a, b) => {
            if (a.isFavorite !== b.isFavorite) {
                return b.isFavorite - a.isFavorite;
            }
            return a.name.localeCompare(b.name);
        });
        
        sortedFiles.forEach((file, index) => {
            const actualIndex = this.filteredFiles.findIndex(f => f.id === file.id);
            const currentFileIndex = this.files.findIndex(f => f.id === this.files[this.currentIndex]?.id);
            const isCurrentFile = file.id === this.files[currentFileIndex]?.id;
            
            const li = document.createElement('li');
            li.classList.add('file-item');
            if (isCurrentFile) {
                li.classList.add('active');
            }
            
            const fileName = document.createElement('span');
            fileName.classList.add('file-name');
            fileName.innerHTML = `${file.isFavorite ? '⭐ ' : ''}${this.highlightSearchTerm(file.name)}`;
            fileName.addEventListener('click', () => {
                if (this.isEditing) return;
                this.currentIndex = this.files.findIndex(f => f.id === file.id);
                this.displayCurrentFile();
                this.updateNavigation();
                this.updateFileList();
            });
            
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '×';
            deleteBtn.classList.add('delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteFile(actualIndex);
            });
            
            li.appendChild(fileName);
            li.appendChild(deleteBtn);
            fileList.appendChild(li);
        });
    }

    highlightSearchTerm(text) {
        if (!this.searchTerm) return text;
        const regex = new RegExp(`(${this.escapeRegex(this.searchTerm)})`, 'gi');
        return text.replace(regex, '<mark>$1</mark>');
    }

    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    displayCurrentFile() {
        if (this.files.length === 0) return;
        
        const currentFile = this.files[this.currentIndex];
        const fileName = document.getElementById('current-file-name');
        const content = document.getElementById('markdown-content');
        const favoriteBtn = document.getElementById('favorite-btn');
        
        fileName.textContent = currentFile.name;
        favoriteBtn.textContent = currentFile.isFavorite ? '⭐' : '☆';
        favoriteBtn.style.color = currentFile.isFavorite ? '#ffd700' : '';
        
        this.updateStats();
        this.applyFontSize();
        
        // Clear any existing content search
        this.clearContentHighlights();
        const contentSearchInput = document.getElementById('content-search-input');
        if (contentSearchInput) {
            contentSearchInput.value = '';
        }
        this.hideSearchResults();
        
        try {
            let htmlContent = marked.parse(currentFile.content);
            
            // Enhanced checkbox rendering for todo lists
            htmlContent = htmlContent.replace(
                /&lt;input type="checkbox"([^&]*?)&gt;/g, 
                '<input type="checkbox" disabled $1>'
            );
            htmlContent = htmlContent.replace(
                /\[ \]/g, 
                '<input type="checkbox" disabled>'
            );
            htmlContent = htmlContent.replace(
                /\[x\]/gi, 
                '<input type="checkbox" disabled checked>'
            );
            
            content.innerHTML = htmlContent;
        } catch (error) {
            content.innerHTML = `<pre>${this.escapeHtml(currentFile.content)}</pre>`;
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    updateNavigation() {
        const prevBtn = document.getElementById('prev-btn');
        const nextBtn = document.getElementById('next-btn');
        const pageIndicator = document.getElementById('page-indicator');
        
        prevBtn.disabled = this.currentIndex === 0 || this.isEditing;
        nextBtn.disabled = this.currentIndex === this.files.length - 1 || this.isEditing;
        
        pageIndicator.textContent = `${this.currentIndex + 1} / ${this.files.length}`;
    }

    previousFile() {
        if (this.currentIndex > 0 && !this.isEditing) {
            this.currentIndex--;
            this.displayCurrentFile();
            this.updateNavigation();
            this.updateFileList();
        }
    }

    nextFile() {
        if (this.currentIndex < this.files.length - 1 && !this.isEditing) {
            this.currentIndex++;
            this.displayCurrentFile();
            this.updateNavigation();
            this.updateFileList();
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new MarkdownReader();
});