import urllib.request
import json
import sys

def test_api(url):
    try:
        with urllib.request.urlopen(url, timeout=2) as response:
            if response.status == 200:
                print('PASS: ' + url + ' returned 200')
                return True
    except Exception as e:
        print('FAIL: ' + url + ' failed: ' + str(e))
    return False

print('Testing API...')
status = test_api('http://127.0.0.1:4577/api/connection/status')
if not status:
    print('API not available as expected.')
else:
    print('API unexpectedly available.')
