# Pitch Shift {#pitch-shift}

Pitch Shift 이펙트는 길이는 그대로 둔 채 목소리나 소리의 음높이를 올리거나 내립니다. 단독으로 쓸 수도 있고 원래 소리와 섞을 수도 있습니다. 악마와 괴물(내리기), 외계인과 작은 생명체(올리기), 두 겹으로 겹친 목소리(몇 센트), 신분을 감춘 변조 목소리 같은 소리에 씁니다.

[FX Loader - NexusTools](#doc/nodes/NexusTools_FxLoader) 노드에서 라이브러리의 **FX** 탭을 열고(또는 검색 필드에 이름을 입력하고) **Pitch Shift** 항목을 클릭하면 **CHAIN** 목록 끝에 추가됩니다. **Presets** 탭의 기본 제공 프리셋 여러 개에 이 이펙트가 이미 들어 있습니다([영상 연출 활용](#cinematic-uses), [카탈로그](#doc/guides/fx_catalogue) 참고). 설정은 FX Loader 노드가 연결된 스트립의 **FX** 영역, 즉 [Mixer](#doc/nodes/NexusTools_Mixer) 또는 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드에 있습니다. 이 이펙트의 탭을 열면 그 아래에 컨트롤이 표시되고, 값을 바꾸면 바로 들립니다. **FX** 탭에서 이 이펙트 줄 끝에 있는 **?** 버튼이나 FX 영역 탭 줄 오른쪽 끝의 **?** 버튼을 누르면 이 페이지가 열립니다.

## 사용하는 경우 {#when-to-use-it}

- 더 낮고 묵직하고 위협적인 목소리(악마, 괴물, 거인): 몇 반음에서 한 옥타브까지 내립니다.
- 더 높고 작은 목소리(외계인, 작은 생명체, 만화 캐릭터): 몇 반음 올립니다.
- 두 목소리를 동시에: 원래 소리에 음높이를 바꾼 복사본을 섞습니다(악마는 한 옥타브 아래, 두 겹으로 겹쳐 살짝 비현실적인 목소리는 몇 센트).
- 체인 안에서 다른 이펙트의 앞이나 뒤에 둘 때(예: 링 모듈레이터 앞). 스트립 자체의 **Pitch** 설정으로는 할 수 없는 일입니다.
- 속도를 바꾸는 용도가 아닙니다. 말을 느리게 또는 빠르게 하려면(길이가 바뀌고 음높이는 유지됨) 스트립의 **Speed** 설정을 쓰세요([Speed와 Pitch](#doc/nodes/NexusTools_Mixer#speed-and-pitch)). 흔들리는 목소리 용도도 아닙니다. 그것은 [Modulation](#doc/guides/modulation) 이펙트의 **Vibrato** 타입이 합니다. 한 사람의 목소리를 다른 사람의 목소리로 바꾸는 용도도 아닙니다. 그것은 [Voice Changer](#doc/nodes/NexusTools_VoiceChanger) 노드가 합니다.

## 설정 {#settings}

- **Profile**: **Default**에 이어 이 이펙트를 쓰는 카탈로그 프리셋 이름의 프로필(아래 표)이 표시되고, 그다음 직접 저장한 프리셋이 표시됩니다. 컨트롤을 움직이면 "\<name\> · Modified"(또는 **Custom**)로 표시됩니다. **Save Profile** 버튼은 현재 값을 Profile 목록이나 파일에 저장하고, **Load Profile** 버튼은 저장한 파일을 불러옵니다([FX 프리셋](#doc/nodes/NexusTools_Mixer#fx-presets)).
- **Semitones**(-12 st에서 +12 st까지, 1 단위, 기본값 -3 st): 음높이를 반음(st, 음계의 한 칸) 단위로 바꿉니다. ±12가 한 옥타브입니다. **내리면**: 더 낮고 묵직하고 어두워집니다. **올리면**: 더 높고 작고 가늘어집니다. 길이는 그대로입니다.
- **Cents**(-100 ct에서 +100 ct까지, 1 단위, 기본값 0 ct): 반음의 100분의 1 단위로 음높이를 미세하게 바꾸며, **Semitones** 값에 더해집니다. 10~30센트로 원래 소리와 섞으면 음이 살짝 어긋나게 두 겹으로 겹친 목소리가 됩니다.
- **Mix**(0~100 %, 기본값 100 %, **Semitones** 값이나 **Cents** 값이 0이 아닐 때 활성): 원래 소리에 섞이는, 음높이를 바꾼 목소리의 양입니다. **100 %**: 음높이를 바꾼 목소리만 들립니다. **약 50 %**: 원래 목소리와 바꾼 목소리, 두 목소리가 동시에 들립니다. **0 %**: 원래 소리만 들립니다.

| 프로필 | Semitones | Cents | Mix |
|---|---|---|---|
| Default | -3 st | 0 ct | 100 % |
| Demon | -12 st | 0 ct | 45 % |
| Demon 2 | -5 st | 0 ct | 50 % |
| Alien | +5 st | 0 ct | 50 % |
| Cyborg | -3 st | 0 ct | 50 % |
| Monster | -7 st | 0 ct | 85 % |
| Hallucination | 0 st | +30 ct | 40 % |
| Double Voice | 0 st | +18 ct | 50 % |
| Anonymous | -4 st | 0 ct | 100 % |
| Slow Motion | -5 st | 0 ct | 100 % |

## 설정 간의 관계 {#how-the-settings-work-together}

- 바뀌는 양은 **Semitones** + **Cents** / 100입니다. 합이 0이면(예: -1 st와 +100 ct) 이펙트는 소리를 손대지 않고 그대로 내보내며, **Mix** 값은 아무 일도 하지 않습니다.
- 포먼트(목소리의 개성을 만드는 목과 입안의 공명)는 음높이와 함께 움직입니다. 내리면 덩치 큰 사람처럼 목소리도 더 크게 들리고, 올리면 아이나 만화 캐릭터처럼 더 작게 들립니다. 같은 사람이 높게 또는 낮게 말하는 소리가 아니며, 이 점은 바로잡을 수 없습니다.
- Pitch Shift 이펙트를 두 개 연달아 두면, 두 번째 이펙트는 첫 번째가 내보내는 모든 소리를 원래 소리까지 포함해 다시 바꿉니다. **Demon** 프리셋(-12 st를 45 %로, 이어서 -5 st를 50 %로)은 원래 목소리에 5, 12, 17반음 아래의 목소리를 겹칩니다.
- 섞어 쓸 때(**Mix** 값 100 % 미만) 음높이를 바꾼 목소리와 원래 목소리는 실시간 재생에서도, 실행에서도 서로 싱크가 맞습니다.

## 영상 연출 활용 {#cinematic-uses}

- **Demon**(**Creative**): Pitch Shift 두 개(-12 st를 45 %로, 이어서 -5 st를 50 %로), [Saturation](#doc/guides/saturation), [Tone](#doc/guides/tone), 큰 [Space](#doc/guides/space). **Demon in Cathedral**(**Combination**)은 이것을 대성당 안에 놓습니다.
- **Monster**(-7 st, 85 %)는 낮은 링 모듈레이터([Modulation](#doc/guides/modulation)) 앞에, **Cyborg**(-3 st, 50 %)는 링 모듈레이터, [Device](#doc/guides/device), 짧은 [Echo](#doc/guides/echo) 앞에 둡니다.
- **Alien**(+5 st, 50 %)은 링 모듈레이터와 빠른 비브라토 앞에 둡니다.
- **Double Voice**(+18 ct, 50 %)는 목소리 하나짜리 코러스 앞에, **Hallucination**(+30 ct, 40 %)은 꿈결 같은 체인 안에 있습니다.
- **Slow Motion**(-5 st, 100 %): 느리게 돌린 화면처럼 낮아진 목소리에 이어 [Tone](#doc/guides/tone), 큰 [Space](#doc/guides/space). 길이는 바뀌지 않습니다.
- **Anonymous**(-4 st, 100 %) 뒤에 [Device](#doc/guides/device), [Tone](#doc/guides/tone): 연출용 목소리 변조일 뿐, 익명성을 보장하지는 않습니다(목소리는 여전히 알아볼 수 있습니다).

## 제한 사항 {#limitations}

- 음높이는 소리를 서로 겹치는 짧은 조각으로 잘라 더 빠르게 또는 더 느리게 재생하는 방식으로 바꿉니다(Voice Changer 노드와 같은 방식). 크게 바꿀수록, 특히 올릴수록 자음이나 어택이 강한 순간에 소리가 거칠어지거나, 위상이 꼬인 듯 울렁이거나, 살짝 "두 겹"으로 들릴 수 있습니다. 음악, 노이즈, 여러 사람이 동시에 말하는 소리는 목소리 하나보다 이런 영향을 더 받습니다.
- 실시간 재생에서는 Voice Changer 노드의 실시간 피치 엔진을 쓰며, 소리가 약 30~60 ms 늦어집니다(내릴 때 더 늦어짐). Mixer 노드는 트랙들의 싱크를 맞춰 둡니다. 실행 결과는 실시간으로 들은 소리와 가깝지만, 샘플 하나하나까지 똑같지는 않습니다.
- **Extend** 옵션도, 꼬리도 없습니다. 길이는 절대 바뀌지 않습니다.
