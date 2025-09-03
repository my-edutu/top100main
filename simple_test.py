#!/usr/bin/env python3
"""
Simple Test Script for Certificate Website
"""

import os
import requests
import time

# Configuration
SERVER_URL = "http://127.0.0.1:8080"

def test_server():
    """Test if server is accessible"""
    print("Testing server accessibility...")
    try:
        response = requests.get(SERVER_URL, timeout=5)
        if response.status_code == 200:
            print("SUCCESS: Server is running and accessible")
            return True
        else:
            print(f"ERROR: Server returned status code: {response.status_code}")
            return False
    except Exception as e:
        print(f"ERROR: Server not accessible: {e}")
        return False

def test_main_page():
    """Test if index.html loads with all required elements"""
    print("\nTesting main page...")
    try:
        response = requests.get(f"{SERVER_URL}/index.html", timeout=5)
        if response.status_code == 200:
            content = response.text
            
            # Check essential elements
            required_elements = [
                'id="searchInput"',
                'id="searchResults"', 
                'id="hero-bg"',
                'src="certificates.js"',
                'src="script.js"'
            ]
            
            all_found = True
            for element in required_elements:
                if element in content:
                    print(f"SUCCESS: Found {element}")
                else:
                    print(f"ERROR: Missing {element}")
                    all_found = False
            
            return all_found
        else:
            print(f"ERROR: Main page returned status: {response.status_code}")
            return False
    except Exception as e:
        print(f"ERROR: Failed to load main page: {e}")
        return False

def test_certificates_data():
    """Test if certificates.js loads and contains data"""
    print("\nTesting certificates data...")
    try:
        response = requests.get(f"{SERVER_URL}/certificates.js", timeout=5)
        if response.status_code == 200:
            content = response.text
            
            # Count certificates
            certificate_count = content.count('.pdf"')
            print(f"SUCCESS: Found {certificate_count} certificates in database")
            
            # Check for sample certificates
            samples = ['MAKU VICTOR', 'ADEDARA JOSHUA', 'PECULIAR OLADEJO']
            for sample in samples:
                if sample in content:
                    print(f"SUCCESS: Sample certificate found: {sample}")
                else:
                    print(f"WARNING: Sample not found: {sample}")
            
            return certificate_count > 0
        else:
            print(f"ERROR: certificates.js returned status: {response.status_code}")
            return False
    except Exception as e:
        print(f"ERROR: Failed to load certificates.js: {e}")
        return False

def test_script_loading():
    """Test if script.js loads with required functions"""
    print("\nTesting JavaScript functionality...")
    try:
        response = requests.get(f"{SERVER_URL}/script.js", timeout=5)
        if response.status_code == 200:
            content = response.text
            
            # Check for key functions
            functions = [
                'searchCertificates',
                'extractNameFromFilename', 
                'displayResults',
                'initHeroSlideshow'
            ]
            
            all_found = True
            for func in functions:
                if func in content:
                    print(f"SUCCESS: Found function: {func}")
                else:
                    print(f"ERROR: Missing function: {func}")
                    all_found = False
            
            return all_found
        else:
            print(f"ERROR: script.js returned status: {response.status_code}")
            return False
    except Exception as e:
        print(f"ERROR: Failed to load script.js: {e}")
        return False

def test_hero_images():
    """Test if hero images are accessible"""
    print("\nTesting hero images...")
    hero_images = [
        'assets/hero/IMG_0780.jpg',
        'assets/hero/IMG_0767.jpg', 
        'assets/hero/IMG_0619.jpg',
        'assets/hero/IMG_0614.jpg'
    ]
    
    accessible_count = 0
    for image in hero_images:
        try:
            response = requests.head(f"{SERVER_URL}/{image}", timeout=3)
            if response.status_code == 200:
                print(f"SUCCESS: {image} accessible")
                accessible_count += 1
            else:
                print(f"ERROR: {image} not accessible")
        except:
            print(f"ERROR: {image} failed to load")
    
    print(f"RESULT: {accessible_count}/{len(hero_images)} hero images accessible")
    return accessible_count > 0

def test_certificate_downloads():
    """Test if sample certificates can be downloaded"""
    print("\nTesting certificate downloads...")
    sample_certs = [
        "1 - MAKU VICTOR.pdf",
        "2 - ADEDARA JOSHUA FAVOUR.pdf"
    ]
    
    accessible_count = 0
    for cert in sample_certs:
        try:
            response = requests.head(f"{SERVER_URL}/certificates/{cert}", timeout=3)
            if response.status_code == 200:
                print(f"SUCCESS: {cert} can be downloaded")
                accessible_count += 1
            else:
                print(f"ERROR: {cert} not accessible")
        except:
            print(f"ERROR: {cert} failed to access")
    
    print(f"RESULT: {accessible_count}/{len(sample_certs)} certificates accessible")
    return accessible_count > 0

def run_tests():
    """Run all tests"""
    print("=" * 60)
    print("CERTIFICATE WEBSITE FUNCTIONALITY TEST")
    print("=" * 60)
    
    tests = [
        ("Server", test_server),
        ("Main Page", test_main_page),
        ("Certificates Data", test_certificates_data),
        ("JavaScript", test_script_loading),
        ("Hero Images", test_hero_images),
        ("Downloads", test_certificate_downloads)
    ]
    
    results = []
    for name, test_func in tests:
        try:
            result = test_func()
            results.append((name, result))
        except Exception as e:
            print(f"ERROR in {name}: {e}")
            results.append((name, False))
    
    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    
    passed = 0
    for name, result in results:
        status = "PASS" if result else "FAIL"
        print(f"{status:>6} - {name}")
        if result:
            passed += 1
    
    print(f"\nRESULT: {passed}/{len(results)} tests passed")
    
    if passed == len(results):
        print("\nALL TESTS PASSED! Website is fully functional.")
        print("\nTo use the website:")
        print("1. Open http://localhost:8000 in your browser")
        print("2. Type names in the search box to find certificates")
        print("3. Hero slideshow should animate automatically")
        print("4. Click download buttons to get certificates")
    else:
        print(f"\n{len(results) - passed} tests failed. Check errors above.")

if __name__ == "__main__":
    run_tests()