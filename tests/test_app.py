import os
import unittest

from app import app


class LadderAppTest(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()

    def test_index_ok(self):
        response = self.client.get("/")
        body = response.get_data(as_text=True)

        self.assertEqual(response.status_code, 200)
        self.assertIn("사다리타기 게임", body)
        self.assertIn("/static/style.css", body)
        self.assertIn("/static/script.js", body)

    def test_static_files_served(self):
        css = self.client.get("/static/style.css")
        js = self.client.get("/static/script.js")

        self.assertEqual(css.status_code, 200)
        self.assertEqual(css.mimetype, "text/css")
        self.assertEqual(js.status_code, 200)
        self.assertIn(js.mimetype, ("text/javascript", "application/javascript"))
        css.close()
        js.close()

    def test_static_folder_is_public(self):
        # Vercel은 public/ 폴더의 파일만 정적 파일로 서빙한다.
        expected_end = os.path.join("public", "static")
        self.assertTrue(
            os.path.normpath(app.static_folder).endswith(expected_end),
            app.static_folder,
        )


if __name__ == "__main__":
    unittest.main()
