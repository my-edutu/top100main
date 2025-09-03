# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a certificate finder and scholarship website for the Africa Future Leaders program. It's a static website that allows users to search for and download their certificates by name, with additional sections for Project 100 Scholarship information and certificate dispatch services.

## Architecture

### Core Components
- **Frontend**: Single-page application using vanilla HTML/CSS/JavaScript
- **Certificate Database**: Static JavaScript array (`certificates.js`) containing all certificate filenames
- **Email Verification System**: Two-tier authentication using `assets/emails.txt` for authorized access
- **Search Engine**: Client-side fuzzy matching with debounced input
- **Certificate Storage**: PDF files stored in `certificates/` directory
- **Project100 Scholarship**: Dedicated page with Naira-based donation system

### Email Verification Flow
1. User enters email in hero section verification input
2. System loads authorized emails from `assets/emails.txt` via `loadAuthorizedEmails()`
3. Email is validated against authorized list (case-insensitive, trimmed)
4. On success: search functionality is enabled, user can search certificates
5. On certificate download: second email verification modal appears
6. Double-verified users can download certificates directly

### Certificate Access Data Flow  
1. User verifies email → `verifyEmailForSearch()` → enables search interface
2. User searches name → `searchCertificates()` → filters `certificateFiles` array
3. User clicks download → `showEmailVerification()` → email verification modal
4. User re-verifies email → `verifyEmailAndDownload()` → `initiateDownload()` → PDF download

## Development Commands

### Local Development Server
```bash
# Start local development server (Python 3)
python -m http.server 8000
# Access at http://localhost:8000

# Alternative ports if 8000 is busy
python -m http.server 8001
python -m http.server 8002
```

### Certificate Management
```bash
# Generate/update certificate list after adding new PDFs
python generate_certificate_list.py

# Rename certificates from Excel data (batch processing)
python rename_certs.py

# Send certificates via email (requires Gmail app password)
python mail.py

# Test email verification system
python -m http.server 8002
# Then visit http://localhost:8002/debug-email.html
```

### Testing and Debugging
```bash
# Debug email verification system
open http://localhost:8002/debug-email.html

# Test download functionality
open http://localhost:8002/test-download.html

# Manual email verification test
open http://localhost:8002/test-email-verification.html
```

### File Structure Requirements
- Certificate PDFs must be in `certificates/` directory
- Filename format: `[number] - [FULL NAME].pdf` (e.g., `216 - JOHN DOE.pdf`)
- Authorized emails must be in `assets/emails.txt` (one email per line, no line numbers)
- Run `generate_certificate_list.py` after adding new certificates to update the searchable list

### Email System Requirements
- `assets/emails.txt` contains authorized email addresses (one per line)
- Email verification is case-insensitive and trims whitespace
- Malformed emails (missing @domain) will break the verification system
- Each email must include full domain (e.g., `user@gmail.com`, not `user@gmail`)

## Key Technical Features

### Email Verification System
- **Two-tier authentication**: Email verification required for search access and download
- **Authorized email list**: Stored in `assets/emails.txt`, loaded via `loadAuthorizedEmails()`
- **Case-insensitive matching**: Emails normalized to lowercase with trimmed whitespace
- **Error messaging**: "you are not an awardee, try again next year" for unauthorized users
- **State management**: `isEmailVerified`, `verifiedEmail`, `isEmailsLoaded` global variables
- **UI state control**: Search interface disabled until email verification passes

### Search Algorithm
- **Partial matching**: Supports first name, last name, or full name searches
- **Multi-word support**: All search terms must match (AND logic)
- **Case insensitive**: Normalizes input and certificate names to lowercase
- **Debounced input**: 300ms delay to prevent excessive searches
- **Auto-download**: Single results auto-download when Enter is pressed
- **Access control**: Only works after email verification (`isEmailVerified = true`)

### Performance Optimizations
- **Client-side search**: No server requests for search operations
- **Static generation**: Pre-built JavaScript array for fast lookups
- **Debounced search**: Reduces CPU usage during typing
- **Preloaded images**: Hero slideshow images preload in background
- **Lazy email loading**: `assets/emails.txt` loaded only when needed

### Certificate Processing Scripts

#### `generate_certificate_list.py`
- Scans `certificates/` directory for PDF files
- Generates `certificates.js` with sorted filename array
- Uses natural sorting (1, 2, 10, 11 vs 1, 10, 11, 2)
- Must be run after adding new certificates

#### `rename_certs.py`
- Processes Excel file (`awardees.xlsx`) with Number and Full Name columns
- Matches PDFs by trailing number pattern (e.g., `-23.pdf`)
- Renames to standardized format: `[number] - [FULL NAME].pdf`
- Outputs to `renamed_by_number/` directory
- Supports dry-run mode for preview

### Alternative Hosting Options
- **Static hosting**: Use generated `certificates.js` (recommended)
- **PHP hosting**: Use `load_certificates.php` for dynamic PDF discovery
- **Offline capable**: Works without server after initial load

## Customization Points

### Adding New Certificates
1. Place PDFs in `certificates/` directory using format `[number] - [NAME].pdf`
2. Run `python generate_certificate_list.py`
3. Website immediately reflects changes

### Managing Authorized Users
1. Edit `assets/emails.txt` to add/remove authorized email addresses
2. One email per line, no line numbers or extra formatting
3. Ensure proper email format: `user@domain.com`
4. Changes take effect immediately (no server restart needed)

### Project100 Scholarship Configuration
- **Currency**: Uses Nigerian Naira (₦) for all pricing
- **Pricing tiers**: ₦20,000 (one term), ₦40,000 (two terms), ₦60,000 (full session), ₦100,000 (complete package)
- **Donation URL**: Update `href` in donation button to point to payment processor
- **Current URL**: `https://selfany.com/np/Top100`

### Visual Customization
- Colors: Edit CSS variables in `style.css` `:root` section
- Hero images: Update array in `script.js` `initHeroSlideshow()` function
- External links: Update WhatsApp and dispatch service URLs in `index.html`

### Email Integration
- Configure Gmail credentials in `mail.py` or `test.py`
- Requires Google App Password (not regular password)
- Matches certificates to recipients via Excel spreadsheet

## Browser Compatibility
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile responsive design
- No external dependencies
- Graceful fallbacks for reduced motion preferences