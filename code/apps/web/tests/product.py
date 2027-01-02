"""Test the built app in a disposable browser with no external provider traffic."""
import re
import os
import unittest
from playwright.sync_api import sync_playwright, expect

BASE = os.getenv("REV_TEST_URL", "http://localhost:3000")


class Product(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()

    def setUp(self):
        self.p = self.browser.new_page(viewport={"width": 360, "height": 800})
        self.errors = []
        self.p.on("pageerror", lambda e: self.errors.append(str(e)))
        self.p.on("dialog", lambda d: d.accept())
        self.p.route("**/*", lambda r: r.continue_() if r.request.url.startswith(BASE+"/") else r.abort())
        self.p.set_default_timeout(10000)
        self.button = lambda label: self.p.get_by_role("button", name=label, exact=True)

    def tearDown(self):
        self.p.close()
        self.assertEqual(self.errors, [])

    def go(self, route):
        self.p.goto(BASE+route, wait_until="networkidle")

    def test_responsive_and_legal(self):
        for path in ["/", "/dashboard", "/terms", "/privacy", "/mock", "/session"]:
            self.go(path)
            for width in [320, 360, 390, 768, 1280]:
                self.p.set_viewport_size({"width":width,"height":800})
                self.assertEqual(self.p.evaluate("document.documentElement.scrollWidth"),width,path)
            expect(self.p.locator('a[href="/privacy"]').first).to_be_visible()
            expect(self.p.locator('a[href="/terms"]').first).to_be_visible()

    def test_history_review_retake_and_delete(self):
        self.go("/dashboard")
        expect(self.p.get_by_text("Plan: Free Trial", exact=True)).to_be_visible()
        expect(self.p.locator("article")).to_have_count(0)
        self.go("/mock?round=hr")
        expect(self.p.get_by_role("button",name="Behavioral")).to_have_attribute("aria-pressed","true")
        self.p.get_by_label("Save completed answers").check()
        self.p.get_by_role("button",name="Start local").click()
        for i in range(4):
            self.p.locator("#answer").fill("Personal example #"+str(i))
            self.p.get_by_role("button",name="Next question" if i<3 else "Review answers").click()
        expect(self.p.locator("main")).to_contain_text("Saved on this device")
        self.go("/dashboard")
        expect(self.p.locator("article")).to_have_count(1)
        expect(self.p.locator("article")).to_contain_text("Unscored")
        self.button("Review").click()
        expect(self.p.locator("article").last).to_contain_text("Personal example #3")
        self.p.get_by_role("link",name="Retake same questions").click()
        self.p.get_by_role("button",name="Retake same questions").click()
        expect(self.p.locator("#answer")).to_have_value("")
        self.go("/dashboard")
        self.button("Delete device copy").click()
        expect(self.p.locator("article")).to_have_count(0)
        self.go("/dashboard")
        expect(self.p.locator("article")).to_have_count(0)

    def test_retake_keeps_original_role_and_round_after_setup_edits(self):
        self.go("/mock")
        record_id = "00000000-0000-4000-8000-000000000001"
        self.p.evaluate("""id => localStorage.setItem("rev:history:guest:"+id, JSON.stringify({
            id, date:Date.now()-10000, role:"Designer", mode:"hr", local:true,
            entries:[{question:"Describe a disagreement.", answer:"First attempt", durationSeconds:12}],
            report:null
        }))""", record_id)
        self.go("/mock?retake="+record_id)
        self.p.locator("#role").fill("Developer")
        self.p.get_by_role("button", name="Technical").click()
        self.p.get_by_label("Save completed answers").check()
        self.p.get_by_role("button", name="Retake same questions").click()
        expect(self.p.locator("h1")).to_have_text("Describe a disagreement.")
        expect(self.p.locator("#answer")).to_have_value("")
        expect(self.p.locator("main")).to_contain_text("Local practice · Behavioral")
        self.p.locator("#answer").fill("Another attempt")
        self.p.get_by_role("button", name="Review answers").click()
        expect(self.p.locator("main")).to_contain_text("Saved on this device")
        self.go("/dashboard")
        self.p.locator("#roundFilter").select_option("hr")
        expect(self.p.locator("article h3")).to_have_text(["Designer", "Designer"])
        self.button("Review").first.click()
        expect(self.p.locator("#history")).to_contain_text("Another attempt")

    def test_demo_profile_does_not_report_a_paid_subscription(self):
        self.go("/")
        self.p.get_by_label("Aapka Naam").fill("Demo User")
        self.p.get_by_label("Email ya WhatsApp number").fill("demo@example.com")
        self.p.get_by_role("button", name="Unlock Dashboard").click()
        self.p.wait_for_url(BASE+"/dashboard")
        expect(self.p.get_by_text("Plan: Unverified", exact=True)).to_be_visible()
        expect(self.p.locator("body")).not_to_contain_text("Pro Unlimited")

    def test_resume_and_keyword_matching(self):
        self.p.set_content("<p>React and JavaScript developer with five years of experience building applications.</p>")
        pdf = {"name":"resume.pdf","mimeType":"application/pdf","buffer":self.p.pdf()}
        self.go("/session")
        self.p.locator('input[accept*=".pdf"]').first.set_input_files(pdf)
        expect(self.p.get_by_placeholder("Ya resume")).to_have_value(re.compile("React"), timeout=15000)
        self.go("/mock")
        self.p.locator("summary").click()
        self.p.locator("#jd").fill("Java and React")
        self.p.locator("#resumeFile").set_input_files(pdf)
        expect(self.p.locator("main")).to_contain_text("Shared keywords · React",timeout=15000)
        expect(self.p.locator("main")).to_contain_text("missing from résumé · Java")
        self.button("Remove résumé").click()
        expect(self.p.locator("#resume")).to_have_value("")

if __name__=="__main__":
    unittest.main()
