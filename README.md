# Markdown Reader

A modern, feature-rich web application for reading, editing, and managing multiple markdown files with an intuitive interface and powerful export capabilities.

<p align="center">
  <img src="https://github.com/user-attachments/assets/ec4e5ad2-ff64-4530-bb77-d60721614cb5" width="500">
   <img src="https://github.com/user-attachments/assets/8602c946-c762-4d58-bc10-61800c705b9d" width="500">
</p>

## Features

### Core Functionality
- **Multi-file Upload**: Upload and manage multiple .md and .txt files simultaneously
- **Real-time Editing**: Edit markdown files with instant preview updates
- **Smart Caching**: Automatically saves your files locally for persistent access
- **Dark/Light Mode**: Toggle between themes with your preference saved
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### File Management
- **Global Search**: Find content across all uploaded files instantly
- **In-Content Search**: Search within the currently viewed file with live results and jump-to-line functionality
- **Favorites**: Mark important files for quick access
- **File Statistics**: View word count, reading time, and last modified date
- **Revision History**: Track up to 10 recent edits per file
- **Smart Sorting**: Favorite files appear first, then alphabetically sorted

### Export and Sharing
- **PDF Export**: Generate high-quality PDFs with selectable text and proper formatting
- **HTML Export**: Download as standalone HTML files with embedded styles
- **Plain Text Export**: Save as .txt files
- **Print Support**: Print-optimized layouts with page breaks

### Reading Experience
- **Adjustable Font Size**: Customize text size (12px-24px) with persistent settings
- **Enhanced Typography**: Uses Inter font for optimal readability
- **Todo List Support**: Renders markdown checkboxes as interactive elements
- **Code Block Highlighting**: Clean syntax presentation for code snippets
- **Table Support**: Properly formatted markdown tables

## Getting Started

### Requirements
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No server setup required - runs entirely in your browser

### Installation
1. Download or clone this repository
2. Open `index.html` in your web browser
3. Start uploading your markdown files

### Quick Start
1. **Upload Files**: Click the upload area or drag and drop your .md files
2. **Navigate**: Use the file list on the left or Previous/Next buttons
3. **Edit**: Click the Edit button to modify content
4. **Search**: Use the search box to find specific content
5. **Export**: Use the Export dropdown to save in different formats

## Usage Guide

### File Operations
- **Upload**: Click upload area or drag files directly
- **Delete**: Click the × button next to any file
- **Clear All**: Remove all files with the "Clear All" button
- **Favorites**: Click the star button to mark files as favorites

### Editing
- Click "Edit" to enter edit mode
- Make your changes in the textarea
- Click "Save" to apply changes or "Cancel" to discard
- All edits are automatically saved to your browser's local storage

### Customization
- **Theme**: Toggle dark/light mode with the moon/sun button
- **Font Size**: Use A+/A- buttons to adjust text size
- **Export**: Choose from PDF, HTML, or plain text formats

### Search and Navigation
- **Global Search**: Type in the left sidebar search box to filter files by name or content
- **In-Content Search**: Use the search box in the header to find specific text within the current file
- **Jump to Results**: Click on search results to automatically scroll to that location in the content
- Use Previous/Next buttons or click file names to navigate
- Favorite files automatically appear at the top of the list

## Browser Compatibility

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Local Storage

The application uses browser localStorage to persist:
- Uploaded files and their content
- User preferences (theme, font size)
- File metadata (favorites, revision history)

No data is sent to external servers - everything stays in your browser.

## Bookmarking for Quick Access

### Desktop
1. Open the application in your browser
2. Bookmark the page (Ctrl+D / Cmd+D)
3. For even faster access, pin the tab or add to your browser's start page

### Mobile
1. Open the application in your mobile browser
2. Add to Home Screen:
   - **iOS Safari**: Tap Share → Add to Home Screen
   - **Android Chrome**: Tap Menu → Add to Home Screen

### Browser Start Page
Add the application to your browser's new tab page for instant access:
- **Chrome**: Go to chrome://newtab/ and add as a shortcut
- **Firefox**: Pin the tab or add to shortcuts in new tab
- **Edge**: Add to favorites bar for quick access

## Development

### File Structure
```
markdown-reader/
├── index.html          # Main HTML file
├── app.js             # Application logic
├── global.css         # Styles and themes
└── README.md          # This file
```

### Dependencies
- [marked.js](https://marked.js.org/) - Markdown parser
- [jsPDF](https://github.com/parallax/jsPDF) - PDF generation
- [Inter Font](https://fonts.google.com/specimen/Inter) - Typography

## Contributing

Contributions are welcome! Please feel free to submit issues, feature requests, or pull requests.

### Development Setup
1. Clone the repository
2. Open `index.html` in your browser
3. Make your changes
4. Test across different browsers

## Version History

- **v2.1.0**: Added font size controls, improved PDF export with selectable text
- **v2.0.0**: Major redesign with dark mode, enhanced search, export features
- **v1.0.0**: Initial release with basic markdown reading and editing

## License

MIT License - Feel free to use, modify, and distribute this project.

## Support

If you encounter any issues or have questions:
1. Check the browser console for error messages
2. Ensure you're using a supported browser version
3. Try clearing browser cache and localStorage
4. Submit an issue on GitHub with details about your problem

## Acknowledgments

- Built with modern web technologies
- Inspired by the need for a simple, powerful markdown reader
- Thanks to the open-source community for the underlying libraries
