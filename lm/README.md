# '궁금하면'의 언어 모델

'궁금하면'에 적은 말의 뜻을 휴대폰 안에서 알아듣는 작은 모델입니다. 물은 글은 밖으로 나가지 않습니다.

- `b-*.bin` 몸통: 말 조각 9,203개, 웹어셈블리 셈 두 벌(SIMD가 되는 것과 안 되는 것), 12층 384차원 가중치. 한 칸을 4비트로 줄여 약 14.4MB
- `h-*.bin` 머리: 질문 이름표마다 점수표 한 줄(한 칸 1바이트)과 '앱과 상관없는 말' 한 줄, 약 0.2MB
- 이름의 여덟 글자는 내용의 sha256 앞부분입니다. 받다가 깨진 파일을 가려내고, 내용이 바뀔 때만 다시 받게 합니다.

## 출처와 이용 조건

- 바탕 모델: [sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2](https://huggingface.co/sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2), Apache License 2.0(`LICENSE-APACHE-2.0.txt`). 바꾼 것: 한국어에 쓰는 말 조각만 남기고, 이 앱의 질문과 말투로 다시 가르치고, 한 칸을 4비트로 줄였습니다.
- '앱과 상관없는 말'의 본보기: [Amazon MASSIVE 1.1](https://github.com/alexa/massive) 한국어 문장의 일부, CC BY 4.0. 가르칠 때만 쓰고 이 폴더에는 들어 있지 않습니다.
- 앱의 질문과 말투는 `faq.js`에 있는 것과 새로 지은 것입니다. 실제 사용자의 기록이나 금액은 쓰지 않았습니다.
