"""Re-authorize Google Drive for CI — two-phase manual flow.

READ THIS BEFORE RE-AUTHORIZING: THE 7-DAY TRAP
-----------------------------------------------
If the OAuth consent screen for this client is still in "Testing" publishing
status, Google expires every refresh token after 7 days. That is exactly what
happened on 2026-11-28: the token written on 2026-11-20 was dead by the 28th,
the Drive upload failed, and because the artifact step ran *after* it, a
finished and audited Face ID render was destroyed with the runner.

Re-authorizing without fixing the cause buys seven more days and then fails
again. Before running this script, open Google Cloud Console ->
APIs & Services -> OAuth consent screen and set Publishing status to
"In production". A token issued by a published app does not expire on a timer.
(The app is internal-use with a single user, so publishing needs no Google
review; "In production" only lifts the refresh-token lifetime limit.)

Why manual: the OAuth client registers only `http://localhost` as a redirect
URI, so run_local_server() (which uses http://localhost:<random>/) is rejected
by Google with a 400 malformed-request page.

Phase 1:  python tools/gdrive_reauthorize.py --authorize
          opens the browser; you press Allow and Google shows a code.
Phase 2:  python tools/gdrive_reauthorize.py --code "<the code>"
          exchanges the code, saves the token, verifies it, updates the
          GDRIVE_REFRESH_TOKEN secret on the CI repo.

The refresh token is never printed or written to a log.
"""
import glob
import io
import json
import os
import shutil
import subprocess
import sys
import webbrowser
from datetime import datetime

from google.auth.transport.requests import Request
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build

REPO = "Chiru534/code-to-video-generation"
SECRET_CLIENT = "10633554273-iv8ldimnebbedscuhugsf1hh7cgjina4.apps.googleusercontent.com"
SCOPE = "https://www.googleapis.com/auth/drive"
HOME = os.path.expanduser("~")
TOKEN = os.path.join(HOME, ".gdrive", "authorized_user.json")
STATE = os.path.join(os.environ.get("LOCALAPPDATA", HOME), "c2v", "drive_oauth_state.json")
STATUS = os.path.join(os.environ.get("LOCALAPPDATA", HOME), "c2v", "drive_reauth_status.txt")


def status(msg):
    os.makedirs(os.path.dirname(STATUS), exist_ok=True)
    io.open(STATUS, "w", encoding="utf-8").write(msg + "\n")
    print(msg, file=sys.stderr)


def find_secret():
    for p in glob.glob(os.path.join(HOME, "Downloads", "client_secret_*.json")):
        try:
            d = json.load(io.open(p, encoding="utf-8"))
            k = list(d)[0]
            if d[k].get("client_id") == SECRET_CLIENT:
                return p
        except Exception:
            pass
    raise SystemExit("client_secret file not found for " + SECRET_CLIENT)


def flow():
    return InstalledAppFlow.from_client_secrets_file(find_secret(), scopes=[SCOPE])


def authorize():
    print("REMINDER: a consent screen still in 'Testing' gives this token a "
          "7-day life. Set Publishing status to 'In production' first, or you "
          "will be back here next week.", file=sys.stderr)
    f = flow()
    # requests_oauthlib already passes flow.redirect_uri; passing it as a
    # keyword as well raises "multiple values for redirect_uri".
    f.redirect_uri = "http://localhost"
    url, state = f.authorization_url(access_type="offline", prompt="consent")
    os.makedirs(os.path.dirname(STATE), exist_ok=True)
    io.open(STATE, "w", encoding="utf-8").write(json.dumps({
        "state": state,
        "code_verifier": getattr(f, "code_verifier", None),
        "at": datetime.now().isoformat(),
    }, indent=2))
    status("WAITING_FOR_CODE")
    print("\nOPEN THIS URL:\n" + url + "\n")
    try:
        webbrowser.open(url)
    except Exception:
        pass


def finish(code):
    saved = json.load(io.open(STATE, encoding="utf-8"))
    f = flow()
    f.redirect_uri = "http://localhost"
    if saved.get("code_verifier"):
        f.code_verifier = saved["code_verifier"]
    f.fetch_token(code=code)
    creds = f.credentials
    if not creds.refresh_token:
        status("FAILED: no refresh token returned")
        return 1

    os.makedirs(os.path.dirname(TOKEN), exist_ok=True)
    if os.path.exists(TOKEN):
        shutil.copy2(TOKEN, TOKEN + ".bak." + datetime.now().strftime("%Y%m%d_%H%M%S"))
    io.open(TOKEN, "w", encoding="utf-8").write(json.dumps({
        "type": "authorized_user",
        "client_id": creds.client_id,
        "client_secret": creds.client_secret,
        "refresh_token": creds.refresh_token,
        "scopes": [SCOPE],
        "token_uri": creds.token_uri,
    }, indent=2))

    try:
        svc = build("drive", "v3", credentials=creds, cache_discovery=False)
        svc.files().list(pageSize=1, fields="files(id,name)").execute()
        status("DRIVE_VERIFIED")
    except Exception as e:
        status("FAILED: Drive verification: " + str(e)[:200])
        return 1

    r = subprocess.run(
        ["gh", "secret", "set", "GDRIVE_REFRESH_TOKEN", "--repo", REPO,
         "--body", creds.refresh_token],
        capture_output=True, text=True,
    )
    if r.returncode != 0:
        status("FAILED: gh secret set: " + r.stderr[:200])
        return 1
    status("SUCCESS: token saved, Drive verified, GitHub secret updated")
    return 0


if __name__ == "__main__":
    if "--authorize" in sys.argv:
        authorize()
    elif "--code" in sys.argv:
        i = sys.argv.index("--code")
        if i + 1 >= len(sys.argv):
            raise SystemExit("--code needs the authorization code")
        raise SystemExit(finish(sys.argv[i + 1].strip()))
    else:
        raise SystemExit(__doc__)
