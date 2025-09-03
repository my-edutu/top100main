# Certificate Finder & Project 100 Scholarship Website

A modern, responsive single-page website that includes:
- **Certificate Search**: Search and download certificates by name
- **Project 100 Scholarship**: Join the scholarship program
- **Certificate Dispatch**: Request physical certificate delivery

## Features

### 🔍 Certificate Finder
- Real-time search as you type
- Fuzzy matching for names (supports partial matches)
- Auto-download for single results when pressing Enter
- Mobile-responsive design
- Smooth animations and transitions

### 🎓 Project 100 Scholarship
- Direct link to WhatsApp group
- Clean call-to-action design

### 📦 Certificate Dispatch
- Request physical certificate delivery
- Professional service integration

## Files Structure

```
├── index.html              # Main website file
├── style.css              # All styling and responsive design
├── script.js              # Main JavaScript functionality
├── certificates.js        # Auto-generated certificate list
├── certificates/          # PDF certificate files directory
├── generate_certificate_list.py  # Python script to update certificate list
├── load_certificates.php  # PHP alternative for dynamic loading
└── README.md             # This file
```

## Setup Instructions

### Quick Start
1. Place all certificate PDF files in the `certificates/` folder
2. Run `python generate_certificate_list.py` to generate the certificate list
3. Open `index.html` in a web browser

### For Development
1. **Static Hosting**: Use the generated `certificates.js` file (recommended)
2. **Dynamic Hosting**: Use `load_certificates.php` for PHP-enabled servers

## Adding New Certificates

1. Add PDF files to the `certificates/` directory
   - Format: `[number] - [FULL NAME].pdf`
   - Example: `216 - JOHN DOE.pdf`

2. Update the certificate list:
   ```bash
   python generate_certificate_list.py
   ```

3. Refresh the website - new certificates will be searchable immediately

## Search Functionality

The search supports:
- **Full name matching**: "MAKU VICTOR"
- **Partial matching**: "MAKU" or "VICTOR"
- **Multiple words**: "JOHN DOE"
- **Case-insensitive**: "maku victor" works the same

## Browser Compatibility

- ✅ Modern browsers (Chrome, Firefox, Safari, Edge)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)
- ✅ Works offline after initial load
- ✅ No external dependencies

## Customization

### Colors
Edit the CSS variables in `style.css`:
```css
:root {
  --primary-color: #3b82f6;    /* Blue accent */
  --secondary-color: #10b981;  /* Green accent */
  --text-color: #333;          /* Main text */
}
```

### Content
- **Project 100 WhatsApp Link**: Update in `index.html`
- **Dispatch Service Link**: Update in `index.html`
- **Company Name**: Update "EduCert" throughout the files

## Technical Features

- **Debounced search**: Reduces server load with 300ms delay
- **Smooth scrolling**: Navigation between sections
- **Active navigation**: Highlights current section
- **Focus management**: Auto-focus search input
- **Loading states**: Visual feedback during searches
- **Error handling**: Graceful handling of missing files

## SEO Ready

- Semantic HTML structure
- Proper heading hierarchy
- Meta tags for mobile optimization
- Accessible design patterns

## Performance

- Lightweight: < 50KB total
- Fast loading: No external dependencies
- Optimized images: CSS-only icons
- Efficient search: Client-side fuzzy matching

## License

Free to use and modify for educational and non-commercial purposes.

---

**Need help?** Check that:
1. Certificate files are in the `certificates/` folder
2. You've run the Python script to generate the list
3. File names follow the format: `[number] - [NAME].pdf`