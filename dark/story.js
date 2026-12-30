// The chapter art uses the location and actor on each page. Only the
// first encounter and the confrontation are shown before a boss is beaten.
const chronicle=(()=>{
 const opening=[
  [5,'빛의 서약',
    '황금 결정의 여섯 빛은 열두 땅을 지켜 왔다. 빛과 서약한 전사에게는 금빛 헤일로와 날개가 깃든다. 그들은 빛의 수비대라 불렸다.',
    '열다섯 해 전 공허가 처음 열렸을 때, 당신은 수비대 지휘관으로서 수문을 닫았다. 모든 아이를 구한 리아 선장은 돌아오지 못했다.'],
  [60,'타락한 수호자',
    '열두 수호자 중 가장 강했던 녹스는 누이 리아를 잃은 뒤 공허의 금단의 왕관에 손을 댔다. 사라진 누이를 되찾으려는 욕망이 그를 공허왕으로 바꾸었다.',
    '검은 날개와 붉은 눈을 드러낸 왕은 황금 결정의 여섯 빛을 빼앗았다. 열두 번째 종이 울려도 새벽이 오지 않았다.'],
  [2,'공허의 침식',
    '결정을 집어삼키려던 공허 속에서도 푸른 심장 하나가 살아남았다. 녹스의 왕관이 뻗은 붉은 가시는 열한 수호자의 빛을 뒤틀어 어둠의 군대로 만들었다.',
    '“그들을 죽이는 게 아닙니다. 가시를 끊으면 빛을 되찾을 수 있어요.” 이그나의 금빛 헤일로가 어둠 속에서 타올랐다.'],
  [1,'마지막 빛',
    '이그나는 푸른 결정을 수레에 실었다. “헤일로는 우리가 빛에 맺은 서약입니다. 결정이 살아 있는 한 날개와 권능을 잃지 않아요.”',
    '당신은 지휘봉을 들었다. “마지막 빛을 지킨다. 신의 손길은 강력하지만 범위에 아군이 있으면 한 기를 희생시킨다. 열두 땅을 되찾고 공허왕을 막는다!”']
 ]
 const chapters=[
  [
   [3,'어둠이 삼킨 숲',
    '공허의 물결이 숲을 덮었다. 그네 아래 모인 아이들에게 이그나가 손을 내밀었다. 금빛 헤일로가 비추자 어둠이 물러났다.',
    '“겁내지 마. 빛은 아직 살아 있어.” 이그나는 수레를 숲의 신단으로 이끌었다.',75],
   [5,'타락한 고목왕',
    '오르목의 뿌리에 검붉은 가시가 자라났다. 그는 푸른 결정을 향해 뿌리를 내리치면서도 아이들 위에는 천장을 만들어 주었다.',
    '“수호자의 의지는 아직 남아 있어요!” 당신은 붉은 가시를 조준했다. “가시를 부수고 숲의 빛을 되찾는다!”',61],
   [5,'다시 피어난 빛',
    '가시가 깨지자 오르목의 뿌리에서 금빛 새싹이 돋았다. “내가 둑을 받칠 테니 아이들을 지켜 다오.” 그는 숲에 남았다.',
    '세라는 아이들을 보호하겠다는 서약을 맺고 헤일로와 날개를 얻었다. “산의 신단에 공허가 처음 열렸던 날의 기록이 있어요.”',74]
  ],
  [
   [8,'잠든 산의 신단',
    '산맥의 신단 위로 공허의 구름이 내려앉았다. 세라의 빛에 오래된 수문의 문양이 드러났다. 이곳은 과거의 기록을 지키는 곳이었다.',
    '당신은 리아가 아이들을 구하던 날을 떠올렸다. “녹스가 왕관을 택하기 전에는 이 신단을 누구보다 소중히 여겼지.”',74],
   [10,'검은 철벽',
    '수호자 토르가의 갑옷이 검은 쇠로 뒤덮였다. 갑옷 사이에서는 아직 신단의 기록이 빛나고 있었다.',
    '“깃발이 내려갈 때 가시가 드러나요!” 세라가 외쳤다. 당신은 약점을 노리며 푸른 결정을 지켰다.',62],
   [10,'왕관의 기록',
    '정화된 토르가는 산맥을 받치며 기록을 내주었다. ‘공허의 왕관은 죽은 이를 되살리지 못한다. 기억을 붙잡아 빛을 소모할 뿐.’',
    '기록관 렌은 빛의 서약을 맺었다. “왕관이 리아의 기억을 어디서 얻었는지 찾아보죠. 바다의 신단으로 가야 합니다.”',76]
  ],
  [
   [13,'열세 번째 신호',
    '바다의 신단에는 오래된 종의 전설이 남아 있었다. 큰 종 열두 번은 수호자의 빛, 작은 뱃종 한 번은 모두가 무사히 귀환했다는 신호였다.',
    '렌이 물었다. “리아 선장의 배는 마지막 종을 울리지 못했군요. 그 종이 왕관을 깨뜨릴 단서일지도 모릅니다.”',76],
   [15,'검게 물든 여왕',
    '산호 여왕 루벨의 진주에 공허가 파고들었다. 방패 속에서는 리아의 배가 남긴 빛의 기억이 희미하게 울렸다.',
    '“저 빛을 살려야 해요!” 이그나가 외쳤다. 당신은 진주가 열리는 순간 가시를 겨눴다.',63],
   [15,'침묵한 뱃종',
    '루벨의 가시가 꺾이자 바다의 신단에 빛이 돌아왔다. 여왕이 건넨 뱃종에는 소리를 내는 추가 없었다.',
    '“공허가 삼킨 난파선에 추가 남아 있겠군.” 잠수부 바론은 빛의 서약을 맺고 수비대에 합류했다.',73]
  ],
  [
   [16,'심연의 잔광',
    '빛의 날개를 펼친 바론이 공허가 삼킨 난파선을 찾아냈다. 푸른 결정이 비추자 배에 남은 열두 아이의 이름이 보였다.',
    '이그나는 그중 하나를 가리켰다. “저도 그 배에 타고 있었어요. 리아 선장님은 우리를 모두 구했어요.”',75],
   [20,'심연의 사슬',
    '모르카가 난파선을 촉수로 붙들고 있었다. 공허의 가시는 그를 결정을 공격하도록 몰아붙였다.',
    '바론이 닻줄을 잡았다. “우리가 배를 붙들 테니 가시를 노려요. 더는 수호자를 공허에 빼앗기지 맙시다!”',64],
   [20,'되찾은 종추',
    '모르카의 붉은 가시가 사라지자 심연의 물길이 깨끗해졌다. 난파선에서 건진 종추에 수문의 쇠사슬 조각이 박혀 있었다.',
    '도선사 아린은 불꽃 문양을 알아보고 빛에 서약했다. “횃불 마을의 제단에서 벼린 쇠예요. 그곳으로 안내하겠습니다.”',77]
  ],
  [
   [24,'꺼지지 않은 등잔',
    '횃불 마을의 빛은 거의 꺼져 있었다. 이그나가 작은 등잔 하나를 밝히자 아이들이 새벽의 전사 곁에 모여들었다.',
    '“이건 리아가 우리에게 남긴 약속이에요. 아무리 어두워도 서로의 빛을 지키라고 했죠.”',75],
   [25,'공허의 불꽃',
    '용암뿔 바르칸의 뿔에 감긴 쇠사슬이 어둠을 뿜었다. 리아의 종추에 박힌 조각과 같은 금단의 문양이었다.',
    '당신은 알아보았다. “수문 사슬을 왕관에 사용했군. 저 가시를 제거해야 화염 신단의 빛이 돌아온다!”',65],
   [25,'검은 왕관의 재료',
    '정화된 바르칸이 용암을 막았다. 설휘가 사슬을 얼리자 왕실 용광로의 인장이 모습을 드러냈다.',
    '설휘는 빛의 서약을 맺고 창을 들었다. “녹스가 왕관을 만든 곳을 알아냈어요. 그곳에서 왕관의 약점을 찾읍시다.”',78]
  ],
  [
   [27,'왕관을 벼린 자',
    '왕실 용광로에는 녹스가 보낸 은등과 쇠사슬의 기록이 남아 있었다. 그는 공허의 힘으로 누이의 마지막 기억을 붙잡으려 했다.',
    '왕관은 여섯 빛을 빼앗아 그 기억을 되살리는 대신 열두 땅의 생명을 삼키고 있었다.',78],
   [30,'어둠의 대장간',
    '용광로왕 브론의 가슴에 가시가 박혔다. 녹스의 금단의 왕관을 벼린 신단의 수호자마저 공허에 속박된 것이다.',
    '“그것은 왕이 쓴 것이 아니라 왕을 삼킨 왕관이다!” 브론이 외쳤다. 당신은 불길을 뚫고 가시를 노렸다.',66],
   [30,'빛의 균열',
    '브론에게 빛이 돌아오자 그는 왕관의 이음매를 그려 보였다. “신성한 흰 벼락으로 틈을 열고 푸른 결정을 대야 공허를 끊을 수 있다.”',
    '옛 기사단장 아우렐이 금빛 헤일로를 밝혔다. “리아를 잃은 날의 책임을 나도 지겠소. 이제 마지막 빛을 위해 함께 싸웁시다.”',99]
  ],
  [
   [32,'천상의 벼락',
    '아우렐이 번개 신단으로 수레를 이끌었다. 공허의 왕관을 벼릴 때 떨어진 흰 벼락은 폭풍 수호자 볼타가 간직하고 있었다.',
    '렌이 두 검을 맞댔다. “이 벼락이야말로 공허왕의 왕관을 열 열쇠입니다.”',99],
   [35,'검은 폭풍',
    '볼타는 가시가 뿜는 번개에 휩싸여 아군의 빛을 빼앗고 있었다. 날개 안쪽에는 아직 흰 벼락이 살아 있었다.',
    '“볼타를 구해야 합니다. 날개가 접히면 붉은 가시를 부수세요!” 금빛 헤일로의 수비대가 폭풍 속에 진을 쳤다.',67],
   [35,'정화된 날개',
    '가시가 타 버리자 볼타가 흰 벼락을 렌에게 맡겼다. “이제 공허가 아닌 빛을 지키겠다.”',
    '푸른 결정이 그의 서약에 응답했다. 금빛 헤일로와 신성한 날개가 나타났다. 빛의 영웅 볼타가 합류했다.',100]
  ],
  [
   [37,'멈춰 버린 새벽',
    '시간의 광장에서는 같은 밤이 끝없이 반복되고 있었다. 공허왕이 리아의 마지막 순간을 되돌릴 때마다 아이들의 내일도 사라졌다.',
    '푸른 결정이 비추는 곳에서만 시간은 앞으로 흘렀다. “우리가 지키는 빛은 살아 있는 모두의 내일이에요.”',75],
   [40,'거꾸로 도는 시간',
    '시계부엉이 티크의 톱니마다 왕관의 붉은 명령이 새겨져 있었다. ‘누이가 대답할 때까지.’',
    '티크가 가시에 맞서 버텼다. “저 아이들이 내일을 보게 해 줘!” 당신은 시계탑을 겨누는 어둠의 가시부터 끊었다.',68],
   [40,'내일을 지키는 영웅',
    '티크의 가시가 사라지고 시간 신단의 빛이 돌아왔다. 아이들이 처음으로 밤을 넘어 아침을 맞았다.',
    '“더는 누군가의 내일이 사라지지 않게 하겠다.” 티크의 머리 위로 헤일로가 떠올랐다. “실피르가 공허의 시작을 기억하고 있어.”',101]
  ],
  [
   [44,'잊힌 바람의 목소리',
    '바람의 신단에서 불어온 바람에는 리아의 마지막 목소리가 섞여 있었다. “오빠, 줄을……”',
    '아린이 빛의 날개를 펼쳤다. “왕관의 환영이 숨긴 진실입니다. 실피르를 구해야 끝까지 들을 수 있어요.”',77],
   [45,'침식된 바람용',
    '실피르의 혀와 날개에는 붉은 가시가 얽혀 폭풍을 일으켰다. 바람 속에서 열두 아이의 등불이 위태롭게 흔들렸다.',
    '아우렐이 외쳤다. “저 폭풍은 공허의 의지다! 수호자의 빛을 꺼뜨리지 말고 가시를 부숴라!”',69],
   [45,'빛의 전령',
    '가시가 떨어지자 실피르가 리아의 말을 풀어 놓았다. “오빠, 줄을 놔! 아이들을 지켜!”',
    '바람용은 헤일로의 서약을 맺었다. “그 말을 왕에게 전하겠다. 이제 라온을 찾아가자. 그날의 빛을 기억하는 수호자다.”',102]
  ],
  [
   [48,'태양의 신단',
    '백금 수도원에는 태양의 빛을 기록한 금판들이 걸려 있었다. 공허왕은 리아의 마지막 순간 뒤에 숨겨진 진실을 왕관으로 지우려 했다.',
    '아우렐이 비어 있는 자리를 가리켰다. “일륜사자 라온이 금판을 숨겼소. 그날의 진실이 거기에 남아 있을 거요.”',99],
   [50,'검게 물든 태양',
    '라온의 황금 갈기에 붉은 가시가 파고들어 모든 빛을 반사했다. 갈기 한 올마다 줄을 붙든 젊은 녹스가 보였다.',
    '그는 누이의 배를 붙잡으려 했다. 하지만 그 발치의 잔교에서는 열두 아이의 불빛이 위태롭게 기울고 있었다.',70],
   [50,'태양의 서약',
    '라온의 가시가 깨지자 갈기에 태양의 빛이 돌아왔다. “왕이 기억을 빼앗기 전에 니벨에게 금판을 맡겼다.”',
    '그는 빛의 영웅으로 서약하는 순간 금빛 헤일로를 얻었다. “내가 너희와 함께 가겠다. 겨울의 신단으로!”',103]
  ],
  [
   [52,'얼음 속 진실',
    '겨울 신단 아래에는 열두 개의 불씨와 금판이 얼어 있었다. 빛의 서약을 맺은 이그나가 가장 작은 불씨를 알아보았다.',
    '“제 등불이에요. 리아 선장님이 구해 주신 아이들, 그중 하나가 저였어요.”',75],
   [55,'공허의 얼음',
    '니벨의 두 뿔을 붉은 가시가 죄어 금판까지 얼려 버렸다. 신단이 부서지면 공허에 저항할 마지막 증거도 사라진다.',
    '설휘가 창으로 얼음막을 만들었다. “빛을 보존하면서 가시만 깨야 합니다. 지금 공격하세요!”',71],
   [55,'겨울의 영웅',
    '니벨이 정화되자 금판에 리아가 비쳤다. 그녀는 아이들을 살리기 위해 손수 줄을 끊을 준비를 하고 있었다.',
    '니벨에게 헤일로가 떠올랐다. “이 기억을 왕에게 직접 보여 주겠다. 빛을 지키는 서약에 나도 함께하겠다.”',104]
  ],
  [
   [58,'공허왕의 성채',
    '녹스의 성채에는 열두 아이의 등불과 꺼진 리아의 은등이 놓여 있었다. 마왕의 왕관은 여섯 빛을 빼앗아 그날의 기억을 되풀이했다.',
    '“내가 마지막 빛까지 얻으면 리아가 돌아올 것이다!” 왕관의 가시가 성채를 뒤덮었다. 당신은 푸른 결정을 지켰다.',72],
   [60,'타락한 수호자의 최후',
    '검은 갑옷과 붉은 눈, 가시 날개를 드러낸 녹스가 대검을 휘둘렀다. 빛의 영웅들은 금빛 헤일로를 밝히며 마지막 전열을 갖췄다.',
    '“그 왕관은 누이를 돌려주는 것이 아니라 당신과 세계를 삼키고 있습니다!” 당신은 흰 벼락과 푸른 결정의 힘을 모았다.',72],
   [60,'왕관을 깨는 빛',
    '왕의 검이 떨어졌다. 볼타의 흰 벼락으로 왕관의 틈을 열고 푸른 결정을 맞대자, 공허의 가시들이 하나씩 타 버렸다.',
    '니벨이 금판을 녹이고 실피르가 바람을 풀었다. 리아는 아이들 발밑의 잔교를 지키기 위해 스스로 배의 줄을 끊었다.',104],
   [60,'잊지 말아야 할 서약',
    '“오빠, 줄을 놔. 아이들을 지켜.” 리아는 아이들이 무사히 내린 것을 확인하고, 추가 빠진 종을 입에 대고 마지막 신호를 보냈다.',
    '“나는 너를 구하려다 네가 구한 세계를 파괴하고 말았구나.” 왕은 검은 왕관을 벗어 들었다. 공허가 그의 날개에서 물러났다.',72],
   [59,'열세 번째 종소리',
    '세라가 종추를 매달고 이그나가 뱃종을 건넸다. 녹스는 누이 리아의 이름을 부르며 열세 번째 종을 울렸다.',
    '여섯 빛이 푸른 심장으로 돌아가 황금 결정을 되살렸다. 열두 신단의 공허가 닫히고, 마지막 빛은 새로운 새벽이 되었다.',0],
   [5,'새로운 빛의 서약',
    '녹스는 왕좌를 내놓고 자신이 무너뜨린 숲과 둑을 지키기로 했다. 어둠의 날개 대신 남은 빛으로 죄를 갚겠다고 서약했다.',
    '오르목은 수비대에 합류했다. 금빛 헤일로와 날개를 받은 그는 아이들에게 손을 내밀었다. “빛은 우리가 함께 지키는 약속이란다.”',105]
  ]
 ]
 // Each line also appears beside the rewards when a player skips the full scene.
 const endings=[
  '오르목이 숲의 빛을 되찾았다. 세라는 빛의 서약을 맺고 산맥으로 향한다.',
  '토르가가 정화되었다. 렌은 금단의 왕관이 품은 기억의 출처를 찾아 합류했다.',
  '루벨이 바다의 빛을 회복했다. 바론은 난파선에서 종추를 찾기로 했다.',
  '모르카가 심연의 신단을 되찾았다. 아린은 왕관의 쇠사슬을 추적한다.',
  '바르칸이 화염 신단을 정화했다. 설휘는 왕실 용광로로 향한다.',
  '브론이 왕관의 약점을 밝혔다. 아우렐이 마지막 빛을 위한 서약에 합류했다.',
  '볼타가 정화되어 금빛 헤일로와 날개를 얻었다. 흰 벼락을 확보했다.',
  '티크가 시간의 빛을 회복하고 수비대에 합류했다.',
  '실피르가 바람의 빛을 되찾았다. 리아의 마지막 말을 왕에게 전하러 합류했다.',
  '라온이 태양의 빛을 되찾고 수비대에 합류했다.',
  '니벨이 겨울의 빛을 회복했다. 진실의 금판을 들고 왕의 성채로 향한다.',
  '공허의 왕관을 깨뜨리고 여섯 빛을 되찾았다. 오르목이 마지막으로 수비대에 합류했다.'
 ]
 // The briefing stays short enough to read in the field menu. A replay
 // can put the same guardian on both sides without undoing their rescue.
 const missions=[
  '빛의 수비대 지휘관으로서 푸른 결정을 사수하고, 오르목을 침식한 붉은 가시를 깨뜨리세요.',
  '산맥의 신단을 해방하고 토르가가 지키던 금단의 왕관 기록을 찾아내세요.',
  '공허에 물든 루벨을 정화하고 리아의 뱃종을 되찾으세요.',
  '심연의 수호자 모르카를 구하고, 난파선에 남은 종추를 확보하세요.',
  '바르칸의 가시를 끊어 화염 신단을 정화하고 왕관의 재료를 추적하세요.',
  '브론을 해방하고 공허왕의 왕관을 깨뜨릴 방법을 알아내세요.',
  '폭풍의 수호자 볼타를 정화하고 신성한 흰 벼락을 확보하세요.',
  '티크의 가시를 깨뜨려 시간 신단에 새벽을 되돌려 주세요.',
  '실피르를 정화하고 공허왕이 듣지 못한 리아의 마지막 말을 찾아내세요.',
  '라온을 어둠에서 해방해 리아의 기억이 담긴 금판을 찾아내세요.',
  '니벨의 가시를 제거하고 진실의 금판을 보존하세요.',
  '빛의 영웅들과 푸른 결정을 사수하고 공허왕의 왕관을 깨뜨려 열두 땅에 새벽을 되찾으세요.'
 ]
 const echo='푸른 결정이 지난 전투를 비춥니다. 길 위의 적은 그날의 잔상입니다. 구해 낸 수호자와 함께 맞서세요.'
 const reenacting=()=>run.cycle>1||!!clears[chapterOf(stage.wave)*5]
 const briefing=()=>reenacting()?echo:missions[chapterOf(stage.wave)-1]
 function bossCaption(id){
  return reenacting()?'결정 속 잔상':id===72?'타락한 공허왕':'공허에 잠식된 수호자'
 }
 const dialog=$('story'),picker=$('storyBook'),art=$('storyArt').getContext('2d'),key='dark-defense-prologue-v1'
 const colors=['#ffc56a','#6cf7ff','#ff7338','#e0a0ff','#7fffaf','#a3baff']
 const books=[opening,...chapters]
 let book=0,page=0,age=0,land=null,replay=false
 const voice=sound.narration,listen=$('listenStory'),guide=$('listenGuide')
 const clip=()=>String(book).padStart(2,'0')+'-'+(page+1)
 // The bonus oath page belongs only to the current written edition.
 const toAudio=i=>book===12&&i>=3?Math.max(2,i-1):i
 const toText=i=>book===12&&i>=3?i+1:i
 let audioBook=false,following=false,timerId
 const pagesOpen=()=>accessible(book)-(audioBook&&book===12&&accessible(book)===6?1:0)
 function paintSpeech(){
  const story=voice.id===clip(),button=story?listen:guide
  const pos=voice.current
  const line=story&&['playing','paused'].includes(voice.status)?NARRATION[voice.id].starts.filter(t=>t<=pos).length-1:-1
  for(const [i,p] of Array.from($('storyLines').children).entries())p.classList.toggle('spoken',line===i)
  const part=voice.status==='ended'?1:voice.duration?pos/voice.duration:0
  button.style.setProperty('--read',Math.min(1,part))
 }
 function showVoice(){
  clearInterval(timerId)
  for(const [btn,id,title] of [[listen,clip(),'이야기 듣기'],[guide,'guide','첫 전투 안내']]){
   const phase=voice.id===id?voice.status:'idle'
   btn.dataset.phase=phase
   btn.textContent=({loading:'불러오는 중',playing:btn===guide?'안내 멈춤':'일시정지',paused:btn===guide?'안내 계속':'계속 듣기',ended:btn===guide?'안내 다시 듣기':'다시 듣기',error:'다시 시도'})[phase]||
    (voice.muted?'소리 켜고 듣기':title)
   btn.style.setProperty('--read',0)
  }
  guide.hidden=!(stage?.wave===1&&run?.cycle===1&&state==='ready'||sound.guiding)
  $('menuGuide').textContent=voice.muted?'소리 켜고 첫 전투 안내 듣기':'첫 전투 안내 듣기'
  $('guideAudio').textContent=voice.muted?'소리 켜고 첫 전투 안내 듣기':'첫 전투 안내 듣기 · 35초'
  if(voice.status==='playing')timerId=setInterval(paintSpeech,100)
  paintSpeech()
 }
 document.addEventListener('readingchange',showVoice)
 showVoice()
 function narrate(){
  voice.listen(clip(),()=>{
   if(!dialog.open||voice.id!==clip())return
   if(page+1<pagesOpen())location(page+1,book,true)
  })
 }
 listen.onclick=()=>{
  following=!voice.playing
  if(!audioBook){
   audioBook=true
   location(toAudio(page),book,true)
  }else narrate()
 }
 $('writtenStory').onclick=()=>{
  audioBook=following=false
  location(toText(page),book,false)
 }
 guide.onclick=$('menuGuide').onclick=()=>voice.listen('guide')
 // Use earned wave stars, even after starting a new campaign. Do not unlock by map roll.
 function accessible(j){
  if(j===0||clears[j*5])return books[j].length
  const here=chapterOf(stage.wave)===j
  if(clears[j*5-1]||(here&&stage.boss))return 2
  return j===1||here||clears[(j-1)*5]||chapterStars(j)?1:0
 }
 function location(index,j=book,continueAudio=voice.playing){
  if(!books[j]||index<0||index>=accessible(j))return
  if(audioBook&&j===12&&index>=5)return
  voice.stop()
  lighting.transition(art.canvas)
  book=j;page=index;age=0
  const pages=books[j],count=pagesOpen()
  const [n,title,line1,line2]=pages[audioBook?toText(index):index]
  const recording=audioBook?NARRATION[clip()]:null
  $('writtenStory').hidden=!audioBook
  const scene=waves[n-1]
  picker.value=String(j)
  if(land?.n!==n)land=buildLand(scene)
  const part=!j?'서막':index===0?'도착':index===1?'대치':index===2?'승리':'종장'
  $('storyLocation').textContent=(audioBook?'낭독판 · ':'')+part+'　·　'+scene.map
  $('storyTitle').textContent=recording?.title||title
  $('storyLines').replaceChildren(...(recording?.lines||[line1,line2]).map(line=>{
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
  const length=pages.length-(audioBook&&book===12?1:0)
  $('storySteps').replaceChildren(...pages.slice(0,length).map((_,i)=>{
   const dot=document.createElement('i')
   dot.className=i===index?'now':i>=count?'locked':''
   return dot
  }))
  $('storySteps').setAttribute('aria-label',(index+1)+' / '+length)
  $('storyHint').textContent=count===length?'':count===1?'WAVE 5에서 계속':'승리 후 계속'
  dialog.scrollTop=0
  frame(0)
  showVoice()
  if(continueAudio)narrate()
 }
 function open(again,j=0,index=0){
  if(dialog.open||index<0||index>=accessible(j))return
  replay=again;audioBook=following=false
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
 function close(completed=false){
  const teach=completed&&!replay&&!book&&following&&voice.id===clip()&&!voice.muted&&stage.wave===1&&run.cycle===1&&state==='ready'
  voice.stop()
  if(!book)try{localStorage.setItem(key,'1')}catch{}
  land=null;dialog.close()
  if(teach)voice.listen('guide')
 }
 function next(){
  if(page===pagesOpen()-1)return close(true)
  location(page+1)
  if(!voice.playing)sound.cue(page===1?'shield':'up',480,.28,.82)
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
 $('chapterStory').onclick=()=>open(true,chapterOf(stage.wave))
 $('epilogue').onclick=()=>open(true,chapterOf(stage.wave))
 picker.onchange=()=>location(0,Number(picker.value))
 $('skipStory').onclick=()=>close()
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
  if(hash==='#play'||run.cycle>1||run.continuing||stage.wave!==1)return
  try{if(localStorage.getItem(key)==='1')return}catch{}
  open(false)
 }
 function result(won){
  const line=$('epilogue')
  line.hidden=!won||!stage.boss
  line.replaceChildren()
  if(line.hidden)return
  const link=document.createElement('span')
  link.textContent=stage.wave===waves.length?'결말 읽기　›':'이야기 읽기　›'
  const ending=run.cycle>1?battleMap.map+'에 드리운 공허의 잔상이 사라졌다.':endings[chapterOf(stage.wave)-1]
  line.append(ending,' ',link)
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
  const id=chapters[book-1][audioBook?toText(page):page][4],clash=page===1,last=book===12,light=zones[book-1][2]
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
   // Twelve corrupted seals surround each guardian bound by the crown.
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
