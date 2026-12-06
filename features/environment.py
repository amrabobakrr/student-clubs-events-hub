import os
import socket
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from http.cookiejar import CookieJar


def before_all(context):
    context.temp_dir = tempfile.TemporaryDirectory(prefix="clubs-hub-bdd-")
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        context.port = listener.getsockname()[1]
    env = os.environ.copy()
    env.update({"NODE_ENV": "test", "DATA_FILE": os.path.join(context.temp_dir.name, "data.json"), "PORT": str(context.port)})
    context.server = subprocess.Popen(["node", "server/index.js"], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    context.base_url = f"http://127.0.0.1:{context.port}"
    for _ in range(80):
        try:
            urllib.request.urlopen(context.base_url + "/api/health", timeout=1)
            break
        except (urllib.error.URLError, TimeoutError):
            if context.server.poll() is not None:
                raise RuntimeError("API server exited before it became ready")
            time.sleep(0.1)
    else:
        raise RuntimeError("API server did not become ready")

    fixture = Api(context.base_url)
    assert fixture.login("mohab")[0] == 200
    assert fixture.request("POST", "/api/clubs/c2/membership")[0] == 201
    assert fixture.login("doaa.admin")[0] == 200
    photography = fixture.request("GET", "/api/clubs/c2")[1]
    photography_request = next(item for item in photography["membershipRequests"] if item["userId"] == "s1")
    assert fixture.request("POST", f"/api/memberships/{photography_request['id']}/decide", {"decision": "approve"})[0] == 200

    assert fixture.login("yassin")[0] == 200
    assert fixture.request("POST", "/api/clubs/c1/membership")[0] == 201
    assert fixture.login("amr.admin")[0] == 200
    robotics = fixture.request("GET", "/api/clubs/c1")[1]
    robotics_request = next(item for item in robotics["membershipRequests"] if item["userId"] == "s5")
    assert fixture.request("POST", f"/api/memberships/{robotics_request['id']}/decide", {"decision": "approve"})[0] == 200


def after_all(context):
    if getattr(context, "server", None):
        context.server.terminate()
        try:
            context.server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            context.server.kill()
    if getattr(context, "temp_dir", None):
        context.temp_dir.cleanup()


class Api:
    def __init__(self, base_url):
        self.base_url = base_url
        self.cookies = CookieJar()
        self.client = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.cookies))

    def request(self, method, route, body=None):
        data = None if body is None else __import__("json").dumps(body).encode()
        req = urllib.request.Request(self.base_url + route, data=data, method=method,
                                     headers={"Content-Type": "application/json"})
        try:
            with self.client.open(req, timeout=5) as response:
                raw = response.read()
                return response.status, __import__("json").loads(raw) if raw else None
        except urllib.error.HTTPError as error:
            raw = error.read()
            return error.code, __import__("json").loads(raw) if raw else None

    def login(self, username="mohab"):
        passwords = {"mohab": "student-demo-26", "yassin": "student5-demo-26", "moamen": "student7-demo-26",
                     "amr.admin": "amr-admin-demo-26", "doaa.admin": "doaa-admin-demo-26",
                     "cherry.officer": "cherry-officer-demo-26"}
        return self.request("POST", "/api/auth/login", {"username": username, "password": passwords[username]})


def before_scenario(context, _scenario):
    context.api = Api(context.base_url)
    context.last = None
    context.event_id = None
