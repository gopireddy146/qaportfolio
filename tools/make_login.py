#!/usr/bin/env python3
"""Writes data/login.json: the check values for the owner's login on the Log in page.

   The username and password are never stored. Only PBKDF2-SHA-256 values made from them
   (with a random salt) are written, and js/login.js makes the same values from what is
   typed and compares them. The site is public, so choose a password you use nowhere else.

   The easy way to change the login is the "Change username or password" panel on the
   Log in page (it needs your GitHub token). This script does the same from a terminal:
       python tools/make_login.py            (asks for the username and password)
       printf '%s\\n%s\\n' USER PASS | python tools/make_login.py --stdin [--out path]
"""
import argparse, base64, getpass, hashlib, json, os, secrets, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ITERATIONS = 310_000


def derive(kind, text, salt, iterations):
    return hashlib.pbkdf2_hmac('sha256', f'{kind}:{text}'.encode('utf-8'), salt, iterations, 32).hex()


def make(username, password, iterations=ITERATIONS):
    salt = secrets.token_bytes(16)
    return {
        'v': 1,
        'kdf': 'PBKDF2-SHA-256',
        'iterations': iterations,
        'salt': base64.b64encode(salt).decode(),
        'user': derive('user', username.strip().lower(), salt, iterations),
        'pass': derive('pass', password, salt, iterations),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--stdin', action='store_true', help='read the username and password as two lines on standard input')
    ap.add_argument('--out', default=os.path.join(ROOT, 'data', 'login.json'))
    ap.add_argument('--iterations', type=int, default=ITERATIONS)
    a = ap.parse_args()
    if a.stdin:
        lines = sys.stdin.read().split('\n')
        username, password = lines[0], lines[1] if len(lines) > 1 else ''
    else:
        username = input('Username: ')
        password = getpass.getpass('Password: ')
    if len(username.strip()) < 3 or len(password) < 8:
        sys.exit('Use a username of at least 3 characters and a password of at least 8.')
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, 'w') as f:
        json.dump(make(username, password, a.iterations), f, indent=2)
        f.write('\n')
    print('written:', os.path.relpath(a.out, ROOT))


if __name__ == '__main__':
    main()
