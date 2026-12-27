// Each scene uses a painted campaign location. The last field chooses the foreground actor.
const chronicle=(()=>{
 const opening=[
  [5,'새벽을 세는 아이들',
   '첫잎의 숲 아이들은 아침마다 그네를 열두 번 탔다. 마지막 발길질에 맞춰 황금 결정이 환하게 빛났다.',
   '그 빛은 열두 땅을 돌며 흙을 덥히고 물을 깨웠다. 불과 번개, 바람과 서리도 거기서 힘을 얻었다.'],
  [60,'열두 번에서 멎은 밤',
   '열다섯 해 만에 다시 해가 가려졌다. 공허왕 녹스가 황금 결정의 여섯 빛을 왕관에 가두자 온 대륙의 시계가 거꾸로 돌았다.',
   '“한 번만 더 울리면 돼, 리아. 이번엔 문을 열어 둘게.” 바람 한 점 없는 옥좌 곁에서 불 꺼진 은등이 흔들렸다.'],
  [2,'돌아선 수호자들',
   '빛을 잃은 결정 속에서 푸른 심장이 뛰었다. 뛸 때마다 왕관에 금이 갔다. 녹스는 빼앗은 빛으로 붉은 가시를 빚어 수호자들을 옭아맸다.',
   '“저 심장을 부숴라. 아침이 오기 전에.” 붉은 문이 열렸다. 아이들을 그네에 태워 주던 오르목이 숲을 짓밟았다.'],
  [1,'불씨를 맡은 사람',
   '“지휘관님, 이 크리스탈이 깨지면 여섯 빛은 영영 갇혀요. 심장을 녹스의 왕관에 가까이 대면 금이 더 커질 거예요.”',
   '이그나가 수레에 등불을 걸었다. 심장의 박자를 따라 붉은 문이 열렸다. 당신은 첫 명령을 내렸다. “길목에 장치를 세워라!”']
 ]
 const chapters=[
  [
   [3,'그네 아래의 등불',
    '도토리 고개에 작은 신발 수십 켤레가 흩어져 있었다. 이그나가 횃불을 낮추자 땅속에서 노랫소리가 들렸다.',
    '“숫자를 세고 있어요. 저도 어릴 때 저렇게 배웠어요. 무서울 땐 열둘까지 세고, 그래도 무서우면 처음부터.”',75],
   [5,'두 가지 명령',
    '고목왕 오르목의 잎이 떨리자 뿌리 꼬마 넷이 흙을 뚫고 튀어나왔다. 그 아래, 더 굵은 뿌리들은 아이들을 감싸고 있었다.',
    '“포구를 위로! 왕관에 걸린 붉은 가시만 쏜다.” 당신이 외치자 오르목의 한쪽 눈이 천천히 감겼다.',61],
   [5,'물에 젖은 매듭',
    '가시가 부서지자 오르목이 뿌리를 풀었다. 세라가 아이들을 안고 올라와 그네 줄을 한참 들여다봤다.',
    '“이 매듭, 리아 선장님이 가르쳐 주신 거예요.” 세라가 줄을 수레에 묶었다. “강의 상류로 안내할게요.”',74]
  ],
  [
   [8,'산속의 수위표',
    '폐광 벽에 새긴 물금이 머리보다 높았다. 열다섯 해 전 대홍수 때 당신이 밤새 지켜본 눈금이었다.',
    '세라가 맨 위의 흠을 짚었다. “그날 마지막 배를 기다리던 수문병이 정말 지휘관님이었어요?”',74],
   [10,'사라진 한 줄',
    '걸어 다니는 성 토르가가 깃발을 올리자 철판이 맞물렸다. 장갑 뒤로 옛 수문 일지가 얼핏 보였다.',
    '깃발이 내려간 여섯 초. 당신은 낯익은 글씨를 읽었다. ‘열두 번째 종에 수문 폐쇄.’ 그 밑은 칼로 긁혀 있었다.',62],
   [10,'번개가 읽은 글씨',
    '렌이 손끝에서 가느다란 번개를 튀겼다. 종이 뒷면에 눌린 글씨가 푸르게 떠올랐다. ‘뱃종 응답 없음. 선장 리아 실종.’',
    '“제 스승님은 바다 밑에서도 종소리를 들었대요.” 렌은 번개 창을 들고 토르가가 열어 준 길로 앞장섰다.',76]
  ],
  [
   [13,'열세 번째 소리',
    '등대지기의 수첩을 펼쳤다. 큰 종이 열두 번 울리면 뱃사람은 배를 비우고 작은 뱃종으로 한 번 답한다.',
    '“마지막 사람까지 내렸다. 문을 닫아도 좋다.” 당신은 외운 대로 읊었다. 그날 끝내 듣지 못한 열세 번째 소리였다.',76],
   [15,'열두 겹의 진주',
    '산호 여왕 루벨이 집게를 부딪쳤다. 진주 막이 포탄을 하나씩 삼킬 때마다 바닷속에서 아이의 목소리가 났다.',
    '열두 번째 막이 벗겨지자 이그나가 사격을 멈췄다. “저 애, 지금 제 이름을 부르고 있어요.”',63],
   [15,'혀가 없는 종',
    '루벨은 침몰한 배에서 건진 뱃종을 돌려주었다. 종 안쪽엔 쇠고리만 달랑 남아 있었다.',
    '바론이 손으로 바다 밑을 짚었다. “종을 울리는 추가 저 멀리 끌려가고 있어. 배 한 척이 밤새 같은 자리를 맴도는군.”',73]
  ],
  [
   [16,'열두 명의 승객',
    '바론이 부두 밑에서 끌어 올린 판자에 아이들 이름이 새겨져 있었다. 열두 번째 이름 옆에 작은 불꽃이 그려져 있었다.',
    '“글씨를 몰라서 제가 그렸어요.” 이그나가 판자에 손을 얹었다. “선장님이 제 신발을 벗겨 얼어붙은 손에 끼워 주셨어요.”',75],
   [20,'선장의 당직',
    '모르카가 먹물 고리를 던졌다. 가장 무거운 포대가 묶였다. 바다 위로 떠오른 난파선에 젖은 밧줄이 팽팽했다.',
    '“줄을 놓으면 떠내려가. 누가 좀 받아 줘!” 당신은 그네 줄을 던졌다. “교대하러 왔습니다, 선장.”',64],
   [20,'안개를 걷는 숨',
    '모르카가 놓은 줄 끝에 종의 추가 매달려 있었다. 붉은 쇠가 추를 감싸고 있었다. 불에 녹은 흔적이었다.',
    '아린이 돛에 바람을 불어넣었다. “그날 물에 잠기지 않은 불이 딱 하나 있었죠. 화산의 봉화예요. 제가 키를 잡을게요.”',77]
  ],
  [
   [24,'강 건너의 봉화',
    '횃불 마을의 봉화는 바다 쪽을 향했다. 아린이 재를 날리자 철제 거울에 아이들의 작은 손자국이 드러났다.',
    '이그나가 손을 포갰다. “여기서 불을 피웠어요. 우리가 다 내린 걸 배에 남은 선장님한테 보여 드리려고요.”',75],
   [25,'불 속에 박힌 쇠',
    '바르칸이 앞발로 땅을 두 번 긁었다. 용암뿔이 돌진해 오는 순간, 종의 추가 수레 안에서 벌겋게 달아올랐다.',
    '당신은 뿔에 감긴 쇠와 추의 무늬를 알아봤다. 강철 도시의 문장. 수문을 내릴 때 끊어진 왕실 사슬이었다.',65],
   [25,'얼음 속의 지문',
    '설휘가 뜨거운 쇠를 식히자 사슬 두 토막이 딱 맞았다. 낡은 고리 하나에 최근에 찍은 대장장이의 인장이 있었다.',
    '“누군가 그날의 사슬을 건져다 다시 벼렸군요.” 설휘는 녹기 쉬운 자국을 얼음으로 싸서 품에 넣었다.',78]
  ],
  [
   [27,'왕관의 주문서',
    '검댕 골목에서 설휘가 찾아낸 주문서에는 녹스의 서명이 있었다. ‘물건이 마지막으로 기억하는 밤을 되살려 주시오.’',
    '뒷장에는 왕관을 만드는 데 든 재료가 적혀 있었다. 수문 사슬, 선장의 은등에서 긁어낸 은가루, 그리고 열두 땅을 깨울 빛 전부.',78],
   [30,'식지 않는 망치',
    '브론이 망치로 제 가슴을 두드릴 때마다 갈라진 쇠가 달아붙었다. 세라의 물이 닿자 시뻘건 불꽃이 잦아들었다.',
    '“왕께 말씀드렸어. 쇠에 남은 건 그날의 메아리뿐이라고. 그랬더니 그분이 그러시더군. 그 안에서 살겠다고.”',66],
   [30,'빛의 기사가 내민 것',
    '브론이 왕관의 이음매를 그려 주었다. “벼락으로 틈을 벌려. 그때 심장이 뛰면 여섯 빛이 빠져나올 게야.”',
    '빛의 기사 아우렐이 칼자루를 당신에게 내밀었다. “열두 번째 종에 문을 닫으라 명한 건 나였소. 이번엔 함께 가겠소.”',99]
  ],
  [
   [32,'명령을 내린 사람',
    '번개 나루에서 당신은 아우렐에게 물었다. “한 번만 더 기다렸다면 어땠을까요?”',
    '“그날 물이 내 턱까지 찼소. 늦었다면 아랫마을이 잠겼겠지.” 기사는 한참 뒤에 덧붙였다. “나도 매일 그걸 묻소.”',99],
   [35,'번개를 삼키는 날개',
    '볼타의 날개가 빛날 때마다 렌의 번개가 방패로 변했다. 날개 아래로 작은 흰 번개 하나가 계속 같은 길을 달렸다.',
    '“홍수가 나던 밤의 벼락이에요. 왕관이 저것까지 불러냈어요.” 렌은 창을 거꾸로 꽂아 내려올 길을 터 주었다.',67],
   [35,'구름에 새긴 지도',
    '붉은 가시가 타 버렸다. 볼타가 날개를 낮추자 렌의 창끝에 흰 번개가 옮겨 앉았다. 하늘에는 시계탑의 그림자가 맺혔다.',
    '“저길 봐요. 번개가 칠 때마다 바늘이 뒤로 가요.” 볼타는 일행이 올라탈 때까지 낮게 떠서 기다렸다.',100]
  ],
  [
   [37,'끝나지 않는 빵 한 조각',
    '종소리 광장에서 한 소년이 빵을 반으로 쪼개 동생에게 건넸다. 동생의 손이 닿기 직전 빵은 도로 하나가 됐다.',
    '이그나가 두 아이 사이에 앉아 자기 몫을 나눠 주었다. 소년의 손에는 여전히 따뜻한 빵 한 덩이가 남아 있었다.',75],
   [40,'시계공의 실수',
    '티크가 눈을 깜빡이자 쓰러지기 직전의 호위병들이 멀쩡히 일어났다. 톱니마다 녹스가 남긴 같은 말이 새겨져 있었다.',
    '“누이가 대답할 때까지만.” 티크의 부리에서 작은 나사가 떨어졌다. “기다리는 동안 저 아이들은 한 살도 못 먹어.”',68],
   [40,'한 입',
    '당신은 뱃종의 추로 거꾸로 돌던 톱니를 멈췄다. 광장 아래에서 와삭, 빵 껍질 깨지는 소리가 났다.',
    '티크가 남은 태엽을 감았다. “소리는 바람에 남아. 실피르가 그날 불던 바람을 붙잡고 있어. 내가 길을 알려 줄게.”',101]
  ],
  [
   [44,'연을 날리는 법',
    '연날리기 고개에 매인 연들은 모두 하늘에서 땅으로 꼬리를 내렸다. 아린이 실을 당기자 젖은 목소리가 쏟아졌다.',
    '“오빠, 잘 봐. 매듭은 이렇게.” 세라가 그네 줄을 펼쳤다. 리아가 오빠에게 가르쳐 준 바로 그 매듭이었다.',77],
   [45,'돌아오는 바람',
    '실피르가 날숨을 뿜었다. 뒤에 있던 적들이 녹색 회오리를 타고 단숨에 다가왔다. 바람 속에서 이번엔 당신의 목소리가 들렸다.',
    '“수문 내립니다!” 이그나가 당신의 팔을 붙들었다. “잠깐만요. 그 뒤에도 누가 말하고 있어요.”',69],
   [45,'종이 울리지 않은 이유',
    '“추가 빠졌어, 오빠! 불을 봐!” 실피르가 놓아준 바람이 가라앉았다. 리아가 마지막으로 남긴 말은 봉화를 보라는 부탁이었다.',
    '“그날을 본 눈이 하나 더 있다.” 실피르가 등을 내주었다. “세상에서 가장 늦게 눈을 감는 태양이지.”',102]
  ],
  [
   [48,'빛이 머문 자리',
    '백금 수도원의 벽에는 해가 질 때마다 그날의 마지막 풍경이 남았다. 홍수가 난 날의 금판 한 장만 비어 있었다.',
    '아우렐이 빈자리에 손을 댔다. “녹스가 이 판을 달라 했을 때 라온이 처음으로 왕명을 거역했소.”',99],
   [50,'갈기 사이로 본 얼굴',
    '라온의 황금 갈기가 포화를 되비췄다. 반짝이는 털 한 올 한 올에 수문 위의 녹스가 비쳤다.',
    '그는 왕관도 쓰지 않은 청년이었다. 누이의 이름을 부르느라 목이 쉬고, 끊어진 사슬을 맨손으로 잡아 피를 흘리고 있었다.',70],
   [50,'한낮에도 녹지 않는 곳',
    '라온이 갈기에서 빈 금테를 꺼냈다. “녹스는 그날의 햇살을 태워서라도 누이를 꺼내겠다 했다. 그래서 니벨에게 맡겼지.”',
    '“이제 돌려주러 가자. 이번엔 그 녀석 옆에 서 줄 사람이 이만큼이나 있으니.” 사자가 눈길에 첫 발자국을 냈다.',103]
  ],
  [
   [52,'얼음 아래의 불꽃',
    '고드름 호수 아래 열두 개의 불씨가 보였다. 그중 가장 작은 하나가 이그나의 손끝을 따라 움직였다.',
    '“제 불이에요. 저날은 처음이라 손가락만 한 불밖에 못 냈는데.” 이그나가 얼음 위에 엎드렸다. “저 멀리서도 보였구나.”',75],
   [55,'둘씩 얼어붙는 까닭',
    '니벨의 뿔에서 푸른 선이 뻗어 나와 나란히 선 장치 둘을 얼렸다. 얼음 속엔 수문 양쪽에 선 남매가 마주 보고 있었다.',
    '“한쪽만 녹이면 다시는 서로를 볼 수 없단다.” 설휘가 사슴의 이마에 손을 댔다. “그럼 같이 보게 해 줘요.”',71],
   [55,'마지막 햇살',
    '니벨의 뿔이 금테에 닿았다. 금판 속 리아는 아이들의 불을 하나씩 세더니 추가 빠진 뱃종을 내려놓고 두 팔을 가슴에 포갰다.',
    '수문에서 쓰던 맨손 신호. 당신이 떨리는 목소리로 읽었다. “전원 하선. 문을 닫아라.” 니벨이 금판을 등에 실었다.',104]
  ],
  [
   [58,'불이 붙지 않는 은등',
    '열두 아이의 등불이 보물고를 밝혔다. 녹스가 다시 불씨를 옮겼다. ‘리아’라는 이름을 새긴 은등에서만 불꽃이 사그라졌다.',
    '“나도 그 신호를 봤다, 지휘관. 전원 하선이라니. 아이들은 다 세어 놓고 왜 자기는 빼놓은 거지?”',72],
   [60,'한 사람을 더 기다리는 밤',
    '장갑이 깨지고 마지막 호위병까지 사라지자 녹스가 심장을 향해 달렸다. “내가 이 밤을 놓으면 누이는 두 번 죽는다!”',
    '당신은 수레의 빗장을 풀었다. “그날 문을 닫은 사람이 접니다. 오늘은 여기 남겠습니다. 같이 끝까지 봅시다.”',72],
   [60,'닫힌 문 너머',
    '렌의 창에서 흰 벼락이 튀었다. 왕관이 벌어진 찰나, 니벨이 금판에 빛을 비췄다. 수문이 닫힌 뒤에도 그림은 계속됐다.',
    '리아가 빈 종을 입가에 대고 우스꽝스럽게 볼을 부풀렸다. “땡!” 녹스가 울다 웃었다. “어릴 때도 꼭 저렇게 했어.”',104],
   [59,'열세 번째 종소리',
    '당신은 부러진 추를 그네 줄로 매달아 뱃종을 녹스에게 건넸다. “이번엔 선장님까지 세어 주십시오.”',
    '“열셋. 내 누이, 리아.” 녹스가 종을 울리자 왕관이 깨졌다. 여섯 빛이 심장에 돌아오고 리아의 은등에 불이 켜졌다.',0],
   [5,'한 번 더',
    '녹스는 무너진 수문을 고치러 떠났다. 숲에선 오르목이 새 가지를 내밀었다. 그네가 열두 번 흔들리자 아침이 왔다.',
    '아이 하나가 그네에서 내리지 않고 당신을 돌아봤다. “한 번만 더 타도 돼요?” 당신은 소매를 걷고 그네를 힘껏 밀었다.',105]
  ]
 ]
 const endings=[
  '오르목의 그네 줄에 세라가 알아본 매듭이 있었다.',
  '토르가의 일지에서 지워진 문장이 번개에 드러났다.',
  '루벨이 돌려준 뱃종에는 추가 없었다.',
  '모르카가 지키던 밧줄 끝에서 붉은 쇠가 발견됐다.',
  '바르칸의 뿔에 감긴 사슬에서 왕실 인장이 나왔다.',
  '브론이 왕관의 약점을 그렸다. 아우렐이 칼을 내밀었다.',
  '볼타가 품었던 벼락이 거꾸로 도는 시계탑을 비췄다.',
  '광장에서 드디어 빵을 베어 무는 소리가 났다.',
  '실피르가 놓아준 바람에 리아의 목소리가 실려 왔다.',
  '라온이 빈 금테를 들고 눈길에 첫 발자국을 냈다.',
  '니벨이 지켜 낸 햇살에 그날의 신호가 보였다.',
  '녹스가 왕관을 놓았다. 숲으로 돌아온 아이가 그네에 올랐다.'
 ]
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
    next.textContent=total===1?'WAVE 5 도달 시 다음 장면 공개':'보스 처치 시 다음 장면 공개'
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
  if(last&&page===3){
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
   return
  }
  const home=last&&page===4,arrival=page===0
  const actorX=arrival?350:602
  if(last&&arrival){
   for(let i=0;i<12;i++)lantern(62+i*76,73+44*sin(i*PI/11),.49,t,true)
   lantern(708,194,1.83,t,false)
  }
  else if(home||book===1&&page===2)swing(320,14,t)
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
 return {intro,frame,result,archive,accessible}
})()
