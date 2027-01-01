"""Run against the local web client with Python Playwright. No providers required."""
import os
import unittest

from playwright.sync_api import expect, sync_playwright

URL = os.environ.get("PRACTICE_URL", "http://localhost:3000/mock")


class Practice(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.playwright = sync_playwright().start()
        cls.browser = cls.playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.playwright.stop()

    def setUp(self):
        self.p = self.browser.new_page(viewport={"width": 360, "height": 800})
        self.errors = []
        self.p.on("pageerror", lambda error: self.errors.append(str(error)))
        self.p.set_default_timeout(8000)
        self.p.add_init_script("""
          window.sent = [];
          window.getMic = 0;
          navigator.mediaDevices.getUserMedia = async () => { window.getMic++; throw Error(); };
          const RealSocket = window.WebSocket;
          window.WebSocket = class Socket {
            static OPEN = 1;
            constructor(url) {
              if (String(url).includes("_next")) return new RealSocket(url);
              window.socket = this;
              this.readyState = 1;
              setTimeout(() => this.onopen(), 0);
            }
            send(data) { window.sent.push(JSON.parse(data)); }
            close() { this.readyState = 3; }
            receive(data) { this.onmessage({data: JSON.stringify(data)}); }
          };
        """)
        self.p.goto(URL, timeout=90000)
        self.p.wait_for_load_state("networkidle")
        self.button = lambda name: self.p.get_by_role("button", name=name)

    def tearDown(self):
        self.p.close()
        self.assertEqual(self.errors, [])

    def fits(self):
        self.assertTrue(self.p.evaluate("document.documentElement.scrollWidth <= innerWidth"))

    def test_local_round_and_print(self):
        for width in (320, 390, 768, 1280, 320):
            self.p.set_viewport_size({"width": width, "height": 800})
            self.fits()
        self.button("Behavioral").click()
        self.p.locator("#role").fill("Lead <Engineer>")
        self.button("Start local").click()
        for n in range(4):
            self.fits()
            if n == 1:
                expect(self.p.locator("h1")).to_contain_text("disagreement")
            advance = self.button("Next question" if n < 3 else "Review answers")
            expect(advance).to_be_disabled()
            self.p.locator("#answer").fill("My example <test> " + str(n))
            advance.click()
        expect(self.p.locator("article")).to_have_count(4)
        self.fits()
        self.p.emulate_media(media="print")
        expect(self.p.locator("footer")).to_be_hidden()
        expect(self.p.locator("article").last).to_contain_text("My example <test> 3")
        self.assertGreater(len(self.p.pdf()), 1000)
        self.assertEqual(self.p.evaluate("[sent.length, getMic, !!window.socket]"), [0, 0, False])

    def test_cancel_and_late_microphone_permission(self):
        self.button("Start AI").click()
        self.p.wait_for_function("sent.length === 1")
        self.p.evaluate("window.oldSocket = socket")
        self.button("Back to setup").click()
        self.p.evaluate("oldSocket.receive({type:'mock-questions',questions:['Late question']})")
        expect(self.p.locator("#role")).to_be_visible()
        self.p.evaluate("""() => { navigator.mediaDevices.getUserMedia = () => new Promise(resolve => {
            window.allow = () => resolve({getTracks: () => [{stop: () => window.stopped = true}]});
        }); }""")
        self.button("Start AI").click()
        self.p.wait_for_function("sent.length === 2")
        self.p.evaluate("socket.receive({type:'mock-questions',questions:['First?','Second?']})")
        self.button("Start microphone").click()
        expect(self.button("Cancel microphone")).to_be_visible()
        self.p.locator("#answer").fill("One")
        self.button("Next question").click()
        self.p.evaluate("allow()")
        self.p.wait_for_function("window.stopped")
        self.p.evaluate("socket.receive({type:'transcript',isFinal:true,text:'late words'})")
        expect(self.p.locator("#answer")).to_have_value("")
        expect(self.button("Start microphone")).to_be_visible()

    def test_retry_without_losing_answers(self):
        self.p.locator("#jd").fill("Experience with React")
        self.button("Start AI").click()
        self.p.wait_for_function("sent.length === 1")
        self.p.evaluate("socket.onclose()")
        expect(self.p.locator("#jd")).to_have_value("Experience with React")
        self.button("Start AI").click()
        self.p.wait_for_function("sent.length === 2")
        self.p.evaluate("socket.receive({type:'mock-questions',questions:[]})")
        expect(self.p.locator("main").get_by_role("alert")).to_contain_text("Questions unavailable")
        self.button("Start AI").click()
        self.p.wait_for_function("sent.length === 3")
        self.p.evaluate("socket.receive({type:'mock-questions',questions:['What did you build?']})")
        self.p.locator("#answer").fill("A calendar")
        self.button("Get AI feedback").click()
        self.p.wait_for_function("sent.length === 4")
        self.p.evaluate("socket.receive({type:'error',source:'mock'})")
        expect(self.p.locator("article")).to_contain_text("A calendar")
        expect(self.p.locator("main")).not_to_contain_text("/100")
        self.button("Retry feedback").click()
        self.p.wait_for_function("sent.length === 5")
        self.assertTrue(self.p.evaluate("JSON.stringify(sent[3]) === JSON.stringify(sent[4])"))
        self.p.evaluate("""socket.receive({type:"mock-report",report:{
          overallScore:8, feedback:"Explain the implementation.", questionFeedback:[]}})""")
        expect(self.p.locator("main")).to_contain_text("8/100")
        expect(self.p.locator("main")).to_contain_text("A calendar")
        self.fits()
        self.assertEqual(self.p.evaluate("getMic"), 0)
        self.button("Practice again").click()
        expect(self.p.locator("#role")).to_be_visible()


if __name__ == "__main__":
    unittest.main()
