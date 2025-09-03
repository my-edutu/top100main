#!/usr/bin/env python3
"""
Certificate List Generator

This script scans the certificates directory and generates a JavaScript file
containing all PDF certificate filenames for use in the web application.

Usage: python generate_certificate_list.py
"""

import os
import json
import glob

def get_certificate_files():
    """Get all PDF files from the certificates directory."""
    certificates_dir = "certificates"
    if not os.path.exists(certificates_dir):
        print(f"Error: {certificates_dir} directory not found!")
        return []
    
    # Get all PDF files
    pdf_files = glob.glob(os.path.join(certificates_dir, "*.pdf"))
    
    # Extract just the filename (without path)
    filenames = [os.path.basename(f) for f in pdf_files]
    
    # Sort naturally (1, 2, 10, 11, etc.)
    filenames.sort(key=lambda x: [int(c) if c.isdigit() else c.lower() for c in x.split()])
    
    return filenames

def generate_js_file(certificate_files):
    """Generate the certificates.js file."""
    js_content = """// Auto-generated certificate list
// This file should be updated when new certificates are added
// Run the generate_certificate_list.py script to update this file automatically

const certificateFiles = [
"""
    
    # Add each certificate as a quoted string
    for cert in certificate_files:
        # Escape any quotes in the filename
        escaped_name = cert.replace('"', '\\"')
        js_content += f'"{escaped_name}",\n'
    
    js_content += "];"
    
    # Write to file
    with open("certificates.js", "w", encoding="utf-8") as f:
        f.write(js_content)
    
    print(f"Generated certificates.js with {len(certificate_files)} certificate files")

def main():
    """Main function."""
    print("Scanning certificates directory...")
    
    certificate_files = get_certificate_files()
    
    if not certificate_files:
        print("No PDF files found in certificates directory")
        return
    
    print(f"Found {len(certificate_files)} certificate files")
    
    # Display first few files as preview
    print("\nPreview of certificate files:")
    for i, cert in enumerate(certificate_files[:5]):
        print(f"  {i+1}. {cert}")
    
    if len(certificate_files) > 5:
        print(f"  ... and {len(certificate_files) - 5} more")
    
    print(f"\nGenerating certificates.js...")
    generate_js_file(certificate_files)
    
    print("\nDone! The website is ready to use.")
    print("\nTo add new certificates:")
    print("  1. Add PDF files to the certificates/ directory")
    print("  2. Run this script again: python generate_certificate_list.py")
    print("  3. Refresh your website")

if __name__ == "__main__":
    main()