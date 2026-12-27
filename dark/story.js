// The chapter art uses the location and actor on each page. Only the
// first encounter and the confrontation are shown before a boss is beaten.
const chronicle=(()=>{
 const opening=[
  [5,'열두 번의 종',
   '아침 종이 열두 번 울리면 황금 결정의 여섯 빛이 열두 땅을 깨웠다. 오늘은 마지막 종이 울려도 해가 뜨지 않았다.',
   '당신은 수문을 지키던 시절을 떠올렸다. 열다섯 해 전 대홍수 때도 열두 번째 종에 맞춰 당신이 문을 닫았다. 그날 리아 선장이 돌아오지 못했다.'],
  [60,'줄을 놓지 않는 왕',
   '열다섯 해 만의 일식. 공허왕 녹스가 여섯 빛을 빼앗아 왕관에 담자 성채 안에 그날의 강물이 차올랐다. 밧줄 끝에 누이 리아의 배가 있었다.',
   '“이번엔 내가 끌어 올릴게.” 왕이 줄을 당기자 배가 조금 다가왔다. 열두 번째 종이 울리자 배는 다시 먼 물살 한가운데로 돌아갔다.'],
  [2,'붉은 가시',
   '빛을 잃은 황금 결정에서 푸른 심장이 뛰었다. 그때마다 왕관 속 누이의 모습이 흐려졌다. “저 심장을 부숴라. 이 밤이 끝나면 리아를 잃는다.”',
   '왕관에서 뻗어 나온 붉은 가시가 열한 수호자의 몸을 휘감았다. 숲을 지키던 오르목이 제 뿌리로 숲길을 뜯어내며 맨 앞에 섰다.'],
  [1,'길 끝의 푸른 결정',
   '“지휘관님, 왕관에 닿으면 이 심장이 여섯 빛을 되찾을 거예요.” 이그나가 푸른 결정을 수레에 실었다. 성채까지 열두 땅을 건너야 했다.',
   '옛 수문병들이 당신의 명령을 기다렸다. “길목마다 수레를 세우고 결정을 지킨다. 수호자들 몸에 박힌 붉은 가시를 겨눠라!”']
 ]
 const chapters=[
  [
   [3,'그네 아래',
    '왕관 속 홍수가 성채 밖으로 넘쳐 나와 숲의 둑이 갈라졌다. 텅 빈 그네 밑에 작은 신발들이 흩어져 있었다. 이그나가 횃불을 낮추자 땅속에서 아이들이 수를 세는 소리가 났다.',
    '“열하나, 열둘. 다시 하나, 둘…….” 이그나의 입술도 같이 움직였다. “나도 저렇게 배웠어요. 무서울 땐 열둘까지 세라고.”',75],
   [5,'두 갈래로 뻗은 뿌리',
    '고목왕 오르목이 뿌리를 내리쳤다. 잔뿌리들은 결정을 향해 달려들었다. 굵은 뿌리들은 떨어지는 돌을 받아 아이들 머리 위에 지붕을 만들었다.',
    '“가시가 몸을 움직여도 아이들을 지키고 있어요!” 당신은 포구를 높였다. 오르목이 이마의 가시를 포구 쪽으로 내밀었다.',61],
   [5,'숲에 남은 약속',
    '가시가 부러지자 오르목이 아이들을 내려놓았다. “물이 빠질 때까지 내가 둑을 받치마. 해가 뜨면 내가 너희를 찾아가겠다.”',
    '아이들을 돌보던 세라가 수레에 그네 줄을 묶었다. “리아 선장님께 배운 매듭이에요. 그날의 수문 일지가 산에 있어요. 제가 안내할게요.”',74]
  ],
  [
   [8,'물금',
    '폐광 입구의 물금이 당신의 턱에 닿았다. 그날도 여기까지 물이 찼을 때 기사단장 아우렐이 명령했다. 열두 번째 종에 문을 내리라고.',
    '“배에서 신호가 왔나요?” 세라가 물었다. 당신은 고개를 저었다. “기다리면 아랫마을이 잠겼을 거야. 난 대답을 듣지 못하고 문을 닫았어.”',74],
   [10,'기록을 지키는 성',
    '산맥의 기록을 등에 싣고 다니는 토르가가 깃발을 올렸다. 철판이 빈틈없이 맞물렸다. 그 사이에서 종이 한 장이 펄럭였다.',
    '깃발이 내려간 여섯 초. 토르가가 가시 박힌 어깨를 돌려 기록 보관실을 포화에서 비켜 냈다. “지금이다. 어깨를 노려!”',62],
   [10,'빗물에 씻긴 글씨',
    '풀려난 토르가는 무너진 갱도를 등으로 받치고 있었다. 기록관 렌이 일지에 번개를 흘리자 물에 번진 마지막 줄이 떠올랐다.',
    '‘뱃종 응답 없음. 선장 리아 실종.’ 렌이 일지를 갈무리했다. “바다에서 그 배의 종이 발견됐어요. 제가 직접 기록을 마치겠습니다.”',76]
  ],
  [
   [13,'열세 번째 소리',
    '등대 벽에 신호 규칙이 적혀 있었다. 큰 종이 열두 번 울리면, 승객을 모두 내린 배는 작은 뱃종을 한 번 울릴 것.',
    '렌이 물었다. “녹스는 어디 있었죠?” 당신은 물 건너 잔교를 가리켰다. “저기서 배를 끌어당기고 있었어. 맨손으로.”',76],
   [15,'열두 겹의 진주',
    '산호 여왕 루벨이 집게를 맞부딪쳤다. 진주 막이 포탄을 삼킬 때마다 아이들 이름이 하나씩 들렸다. “열하나, 다온. 열둘, 이그나.”',
    '여왕의 가슴에 종이 매달려 있었다. “저 목소리 알아요.” 이그나가 두 손으로 입을 감쌌다. “선장님이 우리를 세던 목소리예요.”',63],
   [15,'울릴 수 없던 종',
    '붉은 가시가 떨어져 나가자 루벨이 뱃종을 건넸다. 안쪽의 고리만 흔들렸다. 종을 칠 추가 없었다. “배가 가라앉기 전부터 이랬단다.”',
    '루벨이 산호로 뱃길을 막아 파도를 가르는 동안 잠수부 바론이 닻을 올렸다. “추가 떨어진 자리까지 저 밧줄을 따라가 봅시다.”',73]
  ],
  [
   [16,'열두 번째 이름',
    '바론이 건져 온 승객 명부 맨 아래엔 서명 대신 새까만 불꽃이 그려져 있었다. 이그나가 손톱으로 그을린 자국을 따라갔다.',
    '“글씨를 몰라서 이렇게 했어요. 열두 명 다 잔교에 내렸죠. 그런데 배가 물살에 밀리면서 우리가 딛고 선 판자가 한 장씩 들리기 시작했어요.”',75],
   [20,'물속의 당직',
    '모르카의 촉수 하나가 먹물로 포대를 묶었다. 나머지는 난파선을 붙들고 있었다. 배가 조금씩 밀릴 때마다 부두의 기둥이 흔들렸다.',
    '“저 배가 떠내려가면 부두까지 뜯겨 나간다!” 당신은 수레의 그네 줄을 풀어 바론에게 던졌다. “우리가 배를 맬 테니 이쪽으로 몸을 돌려!”',64],
   [20,'끊어진 사슬',
    '가시에서 벗어난 모르카가 난파선을 바닥에 단단히 고정했다. 갑판에서 찾은 종추에는 쇠사슬 한 토막이 박혀 있었다.',
    '도선사 아린이 사슬의 불꽃 문양을 짚었다. “횃불 마을에서 벼린 쇠예요. 저기 봉화가 보이죠? 제가 키를 잡을게요.”',77]
  ],
  [
   [24,'살아 있다는 신호',
    '횃불 마을의 잔교에 열두 개의 작은 등잔이 남아 있었다. 이그나가 가장 작은 심지에 불을 붙였다.',
    '“뱃종이 안 울려서 우리가 대신 불을 켰어요. 한 사람에 하나씩. 선장님이 저걸 세고 계셨는데 갑자기 큰 소리가 났어요.”',75],
   [25,'뿔에 걸린 쇠',
    '용암뿔 바르칸이 앞발로 두 번 땅을 긁었다. 돌진하는 뿔에 감긴 사슬이 불길 속에 드러났다. 추에 박힌 쇠와 똑같은 문양이었다.',
    '“수문을 매달았던 사슬이야.” 당신은 그날의 굉음을 기억해 냈다. “문을 내리기 직전 사슬 하나가 끊어져 배를 때렸어. 그때 종의 추가 떨어진 거야.”',65],
   [25,'다시 벼린 흔적',
    '가시가 꺾이자 바르칸은 제 몸으로 용암을 막아 마을로 내려갈 길을 냈다. 설휘가 뿔에 감긴 쇠를 식히자 새로 찍힌 인장이 나타났다.',
    '“어제 왕실 용광로를 떠난 물건이에요. 누가 옛 수문 사슬을 다시 벼렸을까요?” 설휘가 얼음으로 인장을 본뜨고 수레에 올라탔다.',78]
  ],
  [
   [27,'왕관의 주문서',
    '검댕 골목 끝, 대장간 문 위에 설휘가 본뜬 인장과 같은 문양이 있었다. 모루 위에 녹스의 편지가 놓여 있었다.',
    '‘브론, 누이의 은등에서 떼어 낸 손잡이와 수문 사슬을 보낸다. 저 쇠붙이가 기억하는 마지막 한 순간만이라도 내게 돌려다오.’',78],
   [30,'대장장이의 경고',
    '용광로왕 브론의 가슴에 박힌 가시가 달아붙었다. 물을 끼얹자 틈이 벌어졌다. 브론이 그제야 입을 열었다.',
    '“왕관에 비치는 건 쇠에 남은 기억뿐이야. 사슬이 끊긴 뒤는 볼 수 없지. 그런데 왕은 배를 끌어 올리겠다며 여섯 빛을 쏟아부었어. 홍수까지 되살아날 줄 모르고.”',66],
   [30,'두 사람이 진 빚',
    '브론이 풀려난 손으로 왕관의 이음매를 그렸다. “난 여기 남아 가시를 녹이겠네. 벼락으로 이 틈을 열고 푸른 결정을 대게.”',
    '용광로 앞에 한 기사가 기다리고 있었다. “문을 닫으라 명한 건 나였소.” 아우렐이 당신 옆에 섰다. “녹스를 만날 땐 나도 함께 가겠소.”',99]
  ],
  [
   [32,'번개 나루',
    '아우렐이 나루 한가운데 피뢰침을 세웠다. “왕관을 벼리던 날 떨어진 벼락이라야 그 이음매를 다시 열 수 있소. 볼타가 그걸 삼켰지.”',
    '“명령을 내린 걸 후회하십니까?” 기사는 젖은 밧줄을 감으며 답했다. “명령은 다시 내려도 같을 거요. 다만 그날 자네 혼자 녹스를 만나게 두진 않겠지.”',99],
   [35,'번개를 삼키는 날개',
    '폭풍가오리 볼타의 날개에 닿은 번개가 모조리 방패로 변했다. 날개 안쪽에 흰 벼락 하나가 매번 같은 이음매를 그리며 달렸다.',
    '렌이 두 검을 땅에 꽂아 번개가 빠져나갈 길을 냈다. “날개가 접히면 붉은 가시가 드러납니다. 저 흰 줄기는 건드리지 마세요!”',67],
   [35,'스스로 내준 날개',
    '가시가 타 버렸다. 볼타는 흰 벼락을 렌의 두 검 사이에 걸었다. “이건 내가 붙들어 줄게. 놓치면 나루가 통째로 타.”',
    '“나도 결정을 지키겠어.” 맹세를 들은 결정이 볼타에게 금빛 고리와 새 날개를 주었다. “타. 저 시계가 거꾸로 도는 한 우린 이 나루를 벗어날 수 없어.”',100]
  ],
  [
   [37,'빵 한 조각',
    '종소리 광장에서 한 소년이 빵을 반으로 쪼개 동생에게 건넸다. 동생의 손이 닿기 직전 빵은 도로 한 덩이가 됐다.',
    '이그나가 수레에서 자기 빵을 꺼냈다. 아이의 손에 쥐여 주자 사라지지 않았다. 푸른 결정이 비추는 곳에서만 시간이 앞으로 흘렀다.',75],
   [40,'누이가 대답할 때까지',
    '시계부엉이 티크가 눈을 감았다 뜨자 다친 호위병들의 상처가 아물었다. 거꾸로 도는 톱니마다 한 줄의 명령이 새겨져 있었다.',
    '‘누이가 대답할 때까지.’ 티크가 부리로 가시를 뜯어내려 애썼다. “저 애들이 빵 한 조각도 다 못 먹었어. 벌써 몇백 번이나!”',68],
   [40,'한 입',
    '마지막 가시가 빠졌다. 티크가 태엽을 바로 감았다. 아래에서 와삭, 빵 껍질 깨지는 소리가 났다. 잠시 뒤 한 번 더.',
    '“내일도 저 소릴 듣고 싶어. 나도 결정을 지킬래.” 티크가 수레에 내려앉았다. “실피르에게 물어보자. 그날의 바람을 간직하고 있으니 리아의 대답도 들었을 거야.”',101]
  ],
  [
   [44,'열다섯 해 묵은 바람',
    '연날리기 고개에 이르자 수레의 밧줄이 저절로 팽팽해졌다. 아린이 연줄 하나를 당기자 오래전 물소리가 한꺼번에 쏟아졌다.',
    '“오빠, 줄을…….” 세라가 숨을 삼켰다. “선장님이 오빠를 부를 때 꼭 저렇게 끝을 길게 끄셨어요.”',77],
   [45,'삼킨 말',
    '바람용 실피르가 숨을 내뿜을 때마다 뒤처진 병사들이 회오리에 실려 앞으로 쏟아졌다. 바람 끝에 당신의 목소리가 섞였다. “수문 내립니다!”',
    '실피르가 입을 열었다. 혀를 꿰뚫은 가시 때문에 말 대신 피가 흘렀다. 이그나가 손짓했다. “숨을 들이쉴 때예요!”',69],
   [45,'줄을 놔',
    '가시가 빠지자 실피르가 삼켰던 말이 터져 나왔다. “오빠, 줄을 놔! 애들 발밑을 봐!” 당신은 잔교에서 들렸던 나무 쪼개지는 소리를 떠올렸다.',
    '“그날 저 말을 녹스에게 전하지 못했다. 이번엔 내가 직접 전하마.” 실피르가 등을 내주었다. “라온에게 가자. 그날을 눈으로 본 이가 필요해.”',102]
  ],
  [
   [48,'비어 있는 하루',
    '백금 수도원에는 해 질 무렵의 풍경을 새긴 금판들이 걸려 있었다. 홍수가 난 날의 자리만 비어 있었다.',
    '아우렐이 나사 자국을 짚었다. “녹스가 그날의 빛까지 왕관에 녹여 넣으려 했소. 라온이 금판을 숨겨 버렸지. 가시가 돋기 직전이었소.”',99],
   [50,'갈기에 비친 손',
    '일륜사자 라온의 황금 갈기가 정면에서 날아온 포탄을 튕겨 냈다. 갈기 한 올마다 잔교에 서 있던 젊은 녹스가 비쳤다.',
    '그는 기둥에 묶인 줄을 맨손으로 끌어당기고 있었다. 손에서 피가 났다. 그 발치에서 열두 개의 불빛이 위태롭게 기울었다.',70],
   [50,'빈 금테',
    '가시가 부서지자 라온이 갈기 속에서 빈 금테를 꺼냈다. “니벨에게 금판을 맡겼다. 저 빛마저 녹이면 그날을 끝까지 본 사람은 하나도 남지 않으니까.”',
    '라온이 금테를 목에 걸었다. “왕명을 거역했으니 까닭도 내 입으로 말씀드려야겠지. 내 뒤로 와라. 눈길은 내가 열겠다.”',103]
  ],
  [
   [52,'얼음 아래의 불꽃',
    '고드름 호수 아래 열두 개의 불씨가 보였다. 가장 작은 하나가 이그나의 손끝을 따라 움직였다. 금판이 얼음 깊은 곳에서 빛을 내고 있었다.',
    '“제 불이에요. 손가락 한 마디만 해서 선장님 눈엔 안 보일까 봐 얼마나 조마조마했는데.” 이그나는 얼음 위에 엎드려 한참을 들여다봤다.',75],
   [55,'두 겹의 얼음',
    '겨울사슴 니벨의 두 뿔 사이로 푸른 선이 뻗었다. 나란히 선 장치 둘이 얼어붙었다. 뿔을 죄던 붉은 가시가 호수 밑 금판까지 파고들었다.',
    '“얼음을 먼저 깨면 금판도 깨져요.” 설휘가 가시 둘레에 얇은 얼음막을 한 겹 더 입혔다. “이제 쏘세요!”',71],
   [55,'선장의 칼',
    '가시가 얼음막과 함께 떨어졌다. 니벨이 건넨 금판에 리아가 보였다. 아이들 발밑에서 뽑히는 기둥을 보자 선장은 허리에서 칼을 빼 들었다.',
    '금판이 다시 얼어붙었다. “내 뿔을 떠나면 이 빛은 금세 바래.” 니벨이 금판을 등에 실었다. “녹스 앞에서 마지막 얼음을 녹이마.”',104]
  ],
  [
   [58,'열세 번째 등',
    '성채 안에는 열두 아이의 등불이 켜져 있었다. 녹스는 불이 붙지 않는 은등을 품에 안고 있었다. 은등엔 손잡이를 떼어 낸 자국이 선명했다.',
    '“네가 문을 닫았을 때 줄이 내 손에서 빠져나갔다. 이 성채 안에서만은 아직 내가 그 줄을 쥐고 있어. 그런데 네가 또 끝내러 왔구나.”',72],
   [60,'성문을 나선 왕',
    '렌이 두 검을 맞대자 흰 벼락이 창처럼 솟았다. 푸른 결정이 답하자 왕관 속 밧줄이 한 올씩 풀렸다. 녹스가 성문을 열고 직접 수레를 향해 돌진했다.',
    '“이번엔 내가 먼저 부순다!” 당신은 수레 앞을 막아섰다. “문을 닫은 건 접니다. 원망은 제게 하십시오. 하지만 선장님이 왜 칼을 꺼냈는지는 보셔야 합니다.”',72],
   [60,'사슬이 기억하지 못한 순간',
    '왕의 검이 땅에 떨어졌다. 볼타가 붙들고 있던 벼락을 놓자 렌이 왕관의 이음매를 꿰뚫었다. 당신이 그 틈에 푸른 결정을 대자 열두 번째 종이 울려도 배가 되돌아가지 않았다.',
    '니벨이 금판을 녹였다. 실피르가 바람을 풀었다. “오빠, 줄을 놔! 애들 발밑을 봐!” 리아가 밧줄을 끊었다. 배가 떠밀려 가고 잔교가 제자리로 돌아왔다.',104],
   [60,'입으로 울린 종',
    '리아는 열두 등불을 하나씩 세고 수문을 향해 두 팔을 교차했다. 문을 닫으라는 신호였다. 그러고는 추가 빠진 종을 입에 대고 볼을 부풀렸다. “땡!”',
    '녹스가 울면서 웃었다. “어릴 때도 저렇게 했어.” 왕이 손을 폈다. “내가 배를 끌어올렸다면 저 아이들도 강물에 빠졌겠구나.”',72],
   [59,'열세 번째 종소리',
    '세라가 그네 줄로 추를 매달았다. 이그나가 뱃종을 건넸다. “그날 선장님은 우리 열둘만 세셨어요. 오늘은 선장님까지 세어 주세요.”',
    '“열셋. 내 누이, 리아.” 녹스가 제 손으로 왕관을 벗고 종을 울렸다. 여섯 빛이 푸른 심장으로 돌아갔다. 열두 땅에 아침이 왔다.',0],
   [5,'열세 번까지',
    '녹스는 왕좌를 내놓고 숲으로 돌아와 갈라진 둑을 제 손으로 고쳤다. “내가 불러온 물이니, 앞으로는 내가 수문을 지키겠다.” 흙 묻은 뿌리가 그의 어깨를 두드렸다.',
    '“이제 둑은 자네에게 맡기지. 약속대로 나도 수비대에 들겠다.” 오르목이 새 가지를 내밀었다. 그네에 앉은 아이가 외쳤다. “이번엔 열세 번까지요!”',105]
  ]
 ]
 // Each line also appears beside the rewards when a player skips the full scene.
 const endings=[
  '오르목은 숲의 둑을 지키러 남았다. 세라가 수문 일지를 찾아 길을 나섰다.',
  '토르가는 갱도를 받쳤다. 렌은 울리지 않은 뱃종의 행방을 좇았다.',
  '루벨이 돌려준 뱃종에는 추가 없었다. 바론이 바닷속 수색을 맡았다.',
  '모르카가 지킨 배에서 종추를 찾았다. 아린이 쇠의 출처를 찾아 키를 잡았다.',
  '바르칸이 용암을 막는 동안 설휘는 사슬에 찍힌 인장을 본떴다.',
  '왕관은 같은 기억만 되풀이한다. 옛 수문 폐쇄를 명한 아우렐이 동행을 청했다.',
  '가시에서 풀려난 볼타가 왕관을 열 흰 벼락을 지키려 합류했다.',
  '아이들에게 내일을 돌려주려 티크가 스스로 수레에 올랐다.',
  '실피르는 그날 전하지 못한 리아의 말을 녹스에게 직접 전하기로 했다.',
  '라온이 왕명을 어기고 숨긴 금판을 찾아 일행을 눈길로 이끌었다.',
  '그날의 마지막 빛을 녹스에게 보여 주러 니벨이 금판을 등에 실었다.',
  '녹스가 왕관을 벗고 둑을 맡았다. 숲을 떠날 수 있게 된 오르목이 약속을 지켰다.'
 ]
 // The briefing stays short enough to read in the field menu. A replay
 // can put the same guardian on both sides without undoing their rescue.
 const missions=[
  '당신은 수비대 지휘관입니다. 녹스의 군대로부터 푸른 결정을 지키고, 오르목을 조종하는 붉은 가시를 깨뜨리세요.',
  '세라를 따라 산맥을 건너세요. 토르가가 지키던 일지에 수문을 닫은 날의 기록이 남아 있습니다.',
  '렌이 리아의 뱃종을 찾고 있습니다. 산호 여왕이 가시에서 풀려나야 그날의 이야기를 들을 수 있습니다.',
  '바론과 함께 난파선으로 가세요. 모르카가 붙잡은 배에 뱃종의 추가 남아 있을지 모릅니다.',
  '아린이 횃불 마을로 향합니다. 바르칸의 뿔에 감긴 사슬에 낯익은 문양이 보입니다.',
  '설휘가 찾아낸 인장의 주인은 브론입니다. 왕관을 벼린 그가 빛을 되찾을 방법을 압니다.',
  '왕관의 이음매를 열 흰 벼락을 찾아야 합니다. 볼타의 날개에 박힌 붉은 가시를 깨뜨리세요.',
  '왕관 때문에 시계탑이 거꾸로 돕니다. 티크를 풀어 주고 광장에 갇힌 아이들에게 내일을 돌려주세요.',
  '실피르가 홍수 나던 날의 바람을 품고 있습니다. 목소리를 가로막은 가시를 깨뜨리세요.',
  '리아의 마지막 말이 무슨 뜻인지 알아내야 합니다. 그날의 풍경을 간직한 금판을 라온에게 물어보세요.',
  '니벨이 금판을 얼음 속에 숨겼습니다. 금판이 깨지기 전에 니벨을 구하세요.',
  '녹스는 누이가 살아 있는 마지막 순간을 지키려 합니다. 결정을 지켜 왕관의 힘을 끊고 그날의 진실을 보여 주세요.'
 ]
 const echo='푸른 결정이 지난 전투를 비춥니다. 길 위의 적은 그날의 잔상입니다. 구해 낸 수호자와 함께 맞서세요.'
 const reenacting=()=>run.endless||!!clears[chapterOf(stage.wave)*5]
 const briefing=()=>reenacting()?echo:missions[chapterOf(stage.wave)-1]
 function bossCaption(id){
  return reenacting()?'결정 속 잔상':id===72?'성채를 나선 왕':'가시에 묶인 수호자'
 }
 const dialog=$('story'),picker=$('storyBook'),art=$('storyArt').getContext('2d'),key='dark-defense-prologue-v1'
 const colors=['#ffc56a','#6cf7ff','#ff7338','#e0a0ff','#7fffaf','#a3baff']
 const books=[opening,...chapters]
 let book=0,page=0,age=0,land=null,replay=false
 // Use earned wave stars, even after starting a new campaign. Do not unlock by map roll.
 function accessible(j){
  if(j===0||clears[j*5])return books[j].length
  const here=!run.endless&&chapterOf(stage.wave)===j
  if(clears[j*5-1]||(here&&stage.boss))return 2
  return j===1||here||clears[(j-1)*5]||chapterStars(j)?1:0
 }
 function location(index,j=book){
  if(!books[j]||index<0||index>=accessible(j))return
  book=j;page=index;age=0
  const pages=books[j],count=accessible(j)
  const [n,title,line1,line2]=pages[index]
  const scene=waves[n-1]
  picker.value=String(j)
  if(land?.n!==n)land=buildLand(scene)
  const part=!j?'서막':index===0?'도착':index===1?'대치':index===2?'승리':'종장'
  $('storyLocation').textContent=part+'　·　'+scene.map
  $('storyTitle').textContent=title
  $('storyLines').replaceChildren(...[line1,line2].map(line=>{
   const p=document.createElement('p')
   for(const span of line.split(/(“[^”]+”)/)){
    if(span.startsWith('“')){
     const quote=document.createElement('span');quote.textContent=span;p.append(quote)
    }else p.append(span)
   }
   return p
  }))
  $('prevStory').disabled=index===0
  $('nextStory').textContent=index<count-1?'다음　›':replay?'돌아가기':'전투 준비'
  $('storySteps').replaceChildren(...pages.map((_,i)=>{
   const dot=document.createElement('i')
   dot.className=i===index?'now':i>=count?'locked':''
   return dot
  }))
  $('storySteps').setAttribute('aria-label',(index+1)+' / '+pages.length)
  $('storyHint').textContent=count===pages.length?'':count===1?'WAVE 5에서 계속':'승리 후 계속'
  dialog.scrollTop=0
  frame(0)
 }
 function open(again,j=0,index=0){
  if(dialog.open||index<0||index>=accessible(j))return
  replay=again
  sound.stop()
  $('skipStory').textContent=again?'닫기　×':'건너뛰기  »'
  $('storyBrand').hidden=again
  picker.hidden=!again
  if(again)picker.replaceChildren(...books.map((_,i)=>{
   const title=i?String(i).padStart(2,'0')+' · '+waves[i*5-1].region:'서막 · The Last Light'
   const locked=!accessible(i)
   const option=new Option(title+(locked?' (잠김)':''),String(i))
   option.disabled=locked
   return option
  }))
  location(index,j)
  dialog.showModal()
 }
 function close(){
  if(!book)try{localStorage.setItem(key,'1')}catch{}
  land=null;dialog.close()
 }
 function next(){
  if(page===accessible(book)-1)return close()
  location(page+1)
  sound.cue(page===1?'shield':'up',480,.28,.82)
 }
 function archive(region){
  const shelf=$('archive'),list=$('volumes')
  if(!stage||shelf.open||dialog.open)return
  sound.stop()
  const count=books.reduce((sum,_,j)=>sum+accessible(j),0)
  $('archiveCount').textContent='The Last Light　·　'+count+' / '+books.flat().length+' 장면'
  list.replaceChildren()
  for(const [j,scenes] of books.entries()){
   const total=accessible(j)
   if(!total)continue
   const block=document.createElement('section'),title=document.createElement('h3')
   block.dataset.region=j
   title.textContent=j?String(j).padStart(2,'0')+'　'+waves[j*5-1].region:'서막'
   block.append(title)
   for(let i=0;i<total;i++){
    const [n,name]=scenes[i]
    const row=button('',()=>open(true,j,i))
    const place=document.createElement('small')
    place.textContent=waves[n-1].map
    const number=document.createElement('i')
    number.textContent=String(i+1).padStart(2,'0')
    row.append(number,name,place)
    block.append(row)
   }
   if(total<scenes.length){
    const next=document.createElement('p')
    next.textContent=total===1?'WAVE 5 도달 시 다음 장면 공개':'보스전 승리 시 다음 장면 공개'
    block.append(next)
   }
   list.append(block)
  }
  shelf.showModal()
  const target=list.querySelector('[data-region="'+region+'"]')
  list.scrollTop=target?target.offsetTop:0
 }
 $('archiveClose').onclick=()=>$('archive').close()
 $('readStory').onclick=$('storyShelf').onclick=()=>archive(0)
 $('chapterStory').onclick=()=>open(true,run.endless?chapterCount:chapterOf(stage.wave))
 $('epilogue').onclick=()=>open(true,chapterOf(stage.wave))
 picker.onchange=()=>location(0,Number(picker.value))
 $('skipStory').onclick=close
 $('nextStory').onclick=next
 $('prevStory').onclick=()=>location(page-1)
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onkeydown=e=>{
  if(e.repeat||e.target===picker)return
  if(e.key==='ArrowRight'){e.preventDefault();next()}
  if(e.key==='ArrowLeft'){e.preventDefault();location(page-1)}
 }
 function intro(){
  const hash=window.location.hash
  if(hash==='#story')return open(false)
  if(hash==='#play'||run.continuing||stage.wave!==1)return
  try{if(localStorage.getItem(key)==='1')return}catch{}
  open(false)
 }
 function result(won){
  const line=$('epilogue')
  line.hidden=!won||run.endless||!stage.boss
  line.replaceChildren()
  if(line.hidden)return
  const link=document.createElement('span')
  link.textContent=stage.wave===waves.length?'결말 읽기　›':'이야기 읽기　›'
  line.append(endings[chapterOf(stage.wave)-1],' ',link)
 }
 function heart(x,y,s,t){
  begin(x,y,0,s)
  shadow(0,12,50,.69)
  fieldPiece('garrison',0,0,0,78,55)
  const f=sin(2.6*t)
  halo(0,-31,54,'#24d9ff',.57+.14*f)
  fieldPiece('garrison',1,0,-32+f*3,68,76)
  star(4,-53+3*f,3+f,'#83ffff',t)
  end()
 }
 function dawn(t){
  begin(480,408)
  halo(0,-140,348,'#eb9736',.72)
  sigil(230,t*.17,'#ffcd63',12)
  fieldPiece('garrison',0,0,0,350,207)
  begin(0,-151+9*sin(1.5*t))
  for(let i=0;i<22;i++){
   begin(0,0,i*TAU/22+t*.075)
   ln('#ffc25585',2,0,105,0,130+(i%2)*47)
   gem(0,142,4.5,cream,1.6);end()
  }
  halo(0,0,141,'#fef9a0',.9)
  const points=[[0,-134],[-67,-13],[-55,46],[0,118],[55,46],[67,-13]]
  const shades=['#fffbc1','#ff9d2a','#af531f','#ffb227','#ffe980','#ffc348']
  for(let i=0;i<6;i++){
   const a=points[i],b=points[(i+1)%6]
   const facet=c.createLinearGradient(a[0],a[1],b[0],b[1])
   facet.addColorStop(0,shades[i]);facet.addColorStop(.62,shades[(i+1)%6]);facet.addColorStop(1,shades[i])
   poly(facet,...a,...b,-10,1)
   poly('#fff2b144',...a,...b,12,-30)
   ln(cream,2,...a,...b,-10,1)
  }
  poly('#ffe78e',0,-134,-10,1,0,118,22,0)
  poly('#fffce2',0,-134,22,0,38,-24)
  begin()
  c.globalCompositeOperation='lighter'
  for(let i=0;i<30;i++){
   const y=(i*59+t*18)%178-96,x=(1-abs(y)/120)*41*cos(i*91)
   star(x,y,1.5+1.45*sin(i+t*2),gold,i)
  }
  end()
  star(-10,1,26+7*sin(3*t),cream,t*.25)
  star(0,-134,14,gold,t)
  for(let i=0;i<6;i++){
   const a=i*TAU/6+t*.16,x=213*cos(a),y=161*sin(a)
   halo(x,y,57,colors[i],.92)
   begin(x,y,-.06*sin(a));gem(0,0,21,colors[i],1.34);end()
   star(x-4,y-8,6,cream,t)
  }
  end();end()
 }
 // The boat bell is first seen with an empty loop. The repaired clapper only
 // swings during the thirteenth toll. All motion shares the game's motion setting.
 function bell(x,y,s,t,whole){
  begin(x,y,whole?.24*sin(t*2.5):.05*sin(t),s)
  halo(0,43,127,'#ffbd49',.62)
  if(whole){
   for(let i=0;i<3;i++){
    const p=(t*.48+i/3)%1
    begin();c.globalAlpha=.95*(1-p)
    el(0,64,63+132*p,18+45*p,null,cream,2);end()
   }
  }
  el(0,-9,11,17,null,'#4c260e',10)
  el(0,-9,11,17,null,'#fec472',6)
  const g=c.createLinearGradient(-49,0,50,0)
  for(const [p,col] of [[0,'#5b301e'],[.15,'#db7926'],[.28,'#fff2a1'],[.47,'#df922f'],[.79,'#703216'],[1,'#ffe492']])g.addColorStop(p,col)
  path('M-50 62 C-26 44 -48 0 0 0 C48 0 26 44 50 62 L50 69 H-50 Z',g,'#36192a',2)
  path('M-39 47 Q0 34 39 47 M-33 21 Q0 11 33 21',null,'#562222',3)
  path('M-39 45 Q0 32 39 45 M-33 19 Q0 9 33 19',null,cream,1)
  gem(0,29,9,'#5afcfd',1.38)
  el(0,66,53,13,g,'#562728',2);el(0,68,48,10,'#3a1730','#ffe397',2)
  if(whole){
   begin(0,64,-.7*sin(t*2.5-.48))
   ln('#d49748',5,0,0,0,24);el(0,25,10,11,g,'#ffe5a1',1);end()
  }else el(0,67,5,7,null,'#bf8e53',3)
  star(-19,13,5+2*sin(3*t),cream,t);end()
 }
 // The same ship's lantern hangs dark by the throne and lights at the last toll.
 function lantern(x,y,s,t,lit){
  begin(x,y,.062*sin(t*1.56+x),s)
  const silver=c.createLinearGradient(-32,0,32,0)
  for(const [pos,color] of [[0,'#44567e'],[.2,'#ebfcff'],[.48,'#798fb1'],[.62,'#384369'],[.84,'#cfebff'],[1,'#64769a']])silver.addColorStop(pos,color)
  const rim='#14132c',shine='#c1eeff'
  ln(rim,4,0,-y/s-40,0,0);ln('#9bacc8',1.5,0,-y/s-40,0,0)
  for(let i=1;i<=6;i++)el(0,-i*11,i%2?4:1.6,7,'#252745','#b5c9ed',1.5)
  el(0,0,9,10,'#17273e',shine,3)
  const flicker=.88+.07*sin(6*t)+.04*cos(t*11)
  halo(0,62,109,lit?'#ffa92c':'#93beff',lit?flicker:.35)
  path('M-30 35H30L20 95H-20Z',grad('#1b1b37',lit?'#d96a26':'#486897',35,95),rim,5)
  for(const side of [-1,1]){
   begin(0,0,0,side,1)
   poly('#d7faff42',12,37,27,37,18,89,9,89)
   ln(silver,4,30,35,20,95)
   ln(shine,1.6,12,35,8,93)
   path('M31 39Q45 62 25 83L22 76Q37 57 31 39Z',silver,rim,1.2)
   end()
  }
  path('M-36 35Q-15 24 -7 10L0 6L7 10Q15 24 36 35L31 41Q0 32 -31 41Z',silver,rim,2)
  path('M-25 91Q0 85 25 91L22 99L0 113L-22 99Z',silver,rim,2)
  gem(0,26,8,'#3dd8fa',1.42);gem(0,113,5,'#87deff',1.85)
  el(0,83,7,4,'#392838','#eac67e',1)
  if(lit){
   halo(0,68,52,'#ffbe42',flicker)
   flame(0,79,t,1.16,'#ffba35')
   star(0,66,10*flicker,cream,t*.33)
  }else ln('#252031',2,0,83,1,75)
  star(-25,36,3+sin(t),shine,t*.1)
  end()
 }
 function swing(x,y,t){
  begin(x,y,.18*sin(t*1.7))
  for(const side of [-1,1]){
   begin(0,0,0,side,1)
   ln('#371624',8,51,-15,65,290);ln('#daa45b',4,51,-15,65,290)
   for(let k=0;k<4;k++)ln('#ffdc8b',3,59,262+k*5,70,260+k*5)
   path('M64 274 Q92 289 86 262 Q55 239 65 294 L75 310',null,'#d83839',5)
   end()
  }
  path('M-86 283 H86 L76 299 H-76Z','#b56d39','#401922',4)
  ln('#ffd678',4,-85,282,85,282)
  for(let i=0;i<5;i++){
   const a=t*.85+i*3.1
   begin(68+43*sin(a),296-32*cos(a),a)
   path('M0 0 Q10 -20 29 -10 Q25 5 0 0','#c7ec83','#4c752a');end()
  }
  end()
 }
 function drawChapter(t){
  const id=chapters[book-1][page][4],clash=page===1,last=book===12,light=zones[book-1][2]
  c.fillStyle=clash?'#1a061982':page===0?'#0b122361':'#0b0e2545'
  c.fillRect(0,0,960,540)
  if(last&&id===0){
   begin(170,0,0,.93)
   dawn(t);end()
   bell(282,175,2.08,t,true)
   lantern(824,160,1.26,t,true)
   return
  }
  if(clash){
   halo(480,254,296,light,.59)
   // A broken clock face around each bewitched guardian.
   begin(480,256,-t*.055)
   el(0,0,190,190,'#160b3150','#f8ca7f98',2)
   for(let i=0;i<12;i++){
    begin(0,0,i*TAU/12)
    ln('#ffdea1',3,0,-178,0,-201)
    gem(0,-206,7,'#ff3c67',1.7)
    end()
   }
   end()
   begin(480,425);sigil(241,-t*.12,'#ff6488',12);end()
   unit(id,480,456,id===72?3.49:4.68,t,t*cadence(id),0,-1,-1)
   begin(480,250,0,1.27);bossArt.binding(id,t);end()
   return
  }
  const home=last&&id===105,arrival=page===0
  const actorX=arrival?350:602
  if(last&&arrival){
   for(let i=0;i<12;i++)lantern(62+i*76,73+44*sin(i*PI/11),.49,t,true)
   lantern(708,194,1.83,t,false)
  }
  else if(home||book===1&&page===2)swing(320,14,t)
  else if(last&&id===72)bell(310,201,1.85,t,false)
  else if(ids(book,3,4,8,9))bell(arrival?643:301,202,1.7,t,false)
  else if(!arrival&&book>=7){
   const col=book===7?'#7df2ff':cream
   begin(310,256)
   halo(0,0,169,light,.94)
   for(let k=0;k<12;k++){
    begin(0,0,k*TAU/12+t*.12)
    ln(col,2,0,-88,0,-111);gem(0,-124,5,col,2);end()
   }
   el(0,0,83,83,'#f5a53561',col,4)
   el(0,0,77,77,null,cream,1)
   if(book===7)poly(cream,28,-78,-40,6,-7,5,-26,78,46,-18,11,-18)
   else star(0,0,66+4*sin(t),cream,t*.2)
   end()
  }else heart(arrival?642:310,411,3.15,t)
  halo(actorX,277,226,light,.53)
  begin(actorX,422);sigil(161,t*.23,light);end()
  unit(id,actorX,449,id>=100?4.8:id===72?3.45:3.77,t,t*2,0,-1,arrival?1:-1)
 }
 function paintOpening(t){
  c.fillStyle=['#1a0d1660','#1c082a65','#210d23a0','#09173361'][page]
  c.fillRect(0,0,960,540)
  if(page===0)dawn(t)
  if(page===1){
   halo(481,241,308,'#e755ff',.8)
   begin(480,246);el(0,0,194,194,'#0c0823','#dfafff',4)
   for(let i=0;i<12;i++){
    const a=i*TAU/12+t*.065
    star(194*cos(a),194*sin(a),4+sin(a+t),colors[i%6],a)
   }
   end()
   unit(72,480,468,3.59,t,t*3,0,-1,-1)
   lantern(786,176,1.41,t,false)
  }
  if(page===2){
   fieldPiece('garrison',2,657,269,336,425)
   halo(657,296,201,'#ef132e',.63)
   for(const [id,x,y,s] of [[1,727,411,1.7],[3,774,431,2.3],[2,678,453,2.05],[4,284,407,2.56],[61,463,461,4.7]])
    unit(id,x,y,s,t,t*cadence(id),id===61?.25:.58,-1,-1)
   begin(463,290,0,1.09);bossArt.binding(61,t);end()
  }
  if(page===3){
   halo(361,319,223,'#ff9c41',.44)
   heart(617,416,3.56,t)
   unit(75,350,459,3.93,t,t*2,0,-1,-1)
  }
 }
 function frame(dt){
  if(!land)return
  if(dt&&reducedMotion())return
  age+=dt
  const t=reducedMotion()?0:age
  const prev=c
  c=art;c.setTransform(1.5,0,0,1.5,0,0);c.lineJoin=c.lineCap='round'
  drawLand(land,t,false,[])
  if(book)drawChapter(t)
  else paintOpening(t)
  const edge=c.createRadialGradient(480,270,150,480,270,548)
  edge.addColorStop(0,'#05081500');edge.addColorStop(1,'#050815ca')
  c.fillStyle=edge;c.fillRect(0,0,960,540)
  for(let i=0;i<42;i++){
   const x=(i*2137%947)+12*sin(t+i),y=527-((i*i+124*i)*43+t*(13+i%7))%519
   star(x,y,1.9+sin(t+i),page===1?'#e79bff':cream,t*.86+i)
  }
  c=prev
 }
 return {intro,frame,result,archive,accessible,briefing,bossCaption}
})()
