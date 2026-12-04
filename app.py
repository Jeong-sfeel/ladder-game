from flask import Flask, render_template

# Vercel은 public/ 폴더의 파일을 정적 파일로 서빙한다.
# 로컬에서도 같은 /static/... 주소가 되도록 Flask의 정적 폴더를 public/static으로 둔다.
app = Flask(__name__, static_folder="public/static")


@app.route("/")
def index():
    return render_template("index.html")


if __name__ == "__main__":
    app.run(debug=True)