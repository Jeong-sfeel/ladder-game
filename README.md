# 🎉 사다리타기 게임

참여자 인원수와 이름을 입력하면 사다리를 만들어 주고, 이름을 누르면 사다리를 타고 내려가 결과를 알려 주는 웹 게임입니다.
결과가 정해지는 순간 팝업과 함께 팡파레 소리, 트로피, 꽃가루 효과가 나옵니다.

- 배포 주소: https://ladder-game-nu.vercel.app

![사다리타기 게임 결과 화면](https://raw.githubusercontent.com/Jeong-sfeel/ladder-game/main/docs/screenshot.jpg)

## 주요 기능

- 참여 인원수 입력 (2명 ~ 10명)
- 참여자별 이름 입력 (빈 이름·중복 이름 확인)
- 무작위 사다리 생성 후 캔버스로 그리기
- 이름을 누르면 공이 사다리를 따라 내려가는 애니메이션
- 최종 결과 팝업 + 팡파레 효과음(Web Audio로 직접 생성, 음원 파일 없음) + 트로피·꽃가루 애니메이션
- 처음부터 다시하기

## 기술 스택

- Python 3 / Flask 3.1
- HTML, CSS, JavaScript (Canvas, Web Audio API)
- 배포: Vercel

## 폴더 구조

```
ladder_game/
├── app.py                # Flask 앱 (Vercel 진입점)
├── requirements.txt      # 필요한 Python 패키지
├── templates/
│   └── index.html        # 게임 화면
├── public/
│   └── static/
│       ├── style.css     # 화면 꾸미기
│       └── script.js     # 사다리 생성·애니메이션·팝업·효과음
├── tests/
│   └── test_app.py       # 페이지·정적 파일 확인 테스트
└── .vscode/              # VS Code 실행 설정
```

> 정적 파일(CSS, JS)을 `public/static/`에 두는 이유: Vercel은 `public/` 폴더의 파일을 정적 파일로 서빙합니다.
> `app.py`에서 `static_folder="public/static"`으로 지정해 로컬과 Vercel 모두 같은 `/static/...` 주소를 씁니다.

## VS Code에서 실행하기

1. VS Code에서 `ladder_game` 폴더를 엽니다. (Python 확장 설치 필요)
2. 터미널(``Ctrl+` ``)에서 가상환경을 만들고 Flask를 설치합니다.

   ```bash
   python -m venv .venv
   .venv\Scripts\activate        # macOS/Linux: source .venv/bin/activate
   pip install -r requirements.txt
   ```

3. 실행합니다. 둘 중 편한 방법을 쓰면 됩니다.
   - **F5** → `Flask: 사다리타기 게임 실행` 선택
   - 터미널에서 `python app.py`
4. 브라우저에서 http://127.0.0.1:5000 을 엽니다.

## 테스트

```bash
python -m unittest -v
```

## 배포 (Vercel)

1. 이 저장소를 GitHub에 올립니다.
2. [vercel.com](https://vercel.com)에 GitHub 계정으로 로그인 → **Add New → Project** → 이 저장소 **Import** → **Deploy**.
3. 별도 설정은 필요 없습니다. Vercel이 `requirements.txt`의 Flask와 `app.py`의 `app`을 자동으로 찾아 배포합니다.
4. 이후 `main` 브랜치에 push하면 자동으로 다시 배포됩니다.
