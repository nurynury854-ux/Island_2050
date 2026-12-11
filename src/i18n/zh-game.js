// ─────────────────────────────────────────────────────────────
//  繁體中文: the game's content (policies, events, story, SDGs,
//  citizens). Key = the English text exactly as it is in the data
//  files in src/game/. If you change an English text there, change
//  its key here too (npm run i18n-check finds the ones you missed).
// ─────────────────────────────────────────────────────────────

export default {
  // ── Stats, categories, difficulty ──
  Economy: "經濟",
  Emissions: "碳排放",
  Renewables: "再生能源",
  Water: "水資源",
  "Air quality": "空氣品質",
  Ecosystem: "生態系",
  Resilience: "韌性",
  Energy: "能源",
  Cities: "城市",
  Nature: "自然",
  Relaxed: "輕鬆",
  "More money, gentler storms. Good for a first try.": "錢比較多，風暴比較溫和。適合第一次玩。",
  Standard: "標準",
  Hard: "困難",
  "Already enacted": "已經通過",
  "Not enough budget": "預算不足",
  "Max {n} policies per term": "每期最多 {n} 項政策",

  // ── Citizens ──
  "Your Chief Advisor": "你的首席顧問",
  "Chief Advisor": "首席顧問",
  "Ah-Hai": "阿海",
  Fisherman: "漁夫",
  "healthy seas": "健康的海洋",
  Mei: "小美",
  "University student": "大學生",
  "the climate & clean air": "氣候與乾淨的空氣",
  Wei: "阿偉",
  "Factory worker": "工廠工人",
  "jobs & wages": "工作與薪水",
  "Grandma Lin": "林阿嬤",
  "Rice farmer": "稻農",
  "water & land": "水與土地",
  Kai: "阿凱",
  "Chip engineer": "晶片工程師",
  "the economy & tech": "經濟與科技",

  // ── SDGs ──
  "Affordable & Clean Energy": "可負擔的潔淨能源",
  "Share of energy from renewables (80% or more = full score).": "再生能源占能源的比例（80% 以上即滿分）。",
  "Most of an island’s emissions come from burning coal and gas for electricity.":
    "一座島大部分的碳排放，來自燒煤和天然氣發電。",
  Climate: "氣候",
  "Climate Action": "氣候行動",
  "Low emissions (70%) plus readiness for climate disasters (30%).": "低碳排放（70%）加上氣候災害的防備程度（30%）。",
  "Cut emissions so things don’t get worse, and prepare for the changes already coming.":
    "減少碳排放，讓情況不再惡化，並為已經到來的改變做好準備。",
  "Sustainable Cities & Communities": "永續城市與社區",
  "Disaster resilience (50%) plus air quality (50%).": "防災韌性（50%）加上空氣品質（50%）。",
  "A good city is safe from storms and floods, and has air you can breathe.":
    "好的城市不怕風暴和淹水，空氣也可以安心呼吸。",
  "Clean Water & Sanitation": "潔淨水與衛生",
  "Water reserves.": "水資源存量。",
  "Islands can’t import rivers. Farms, homes and factories all share the same rain.":
    "島嶼沒辦法進口河流。農田、家庭和工廠都靠同一場雨。",
  "Decent Work & Economic Growth": "尊嚴就業與經濟成長",
  "The economy index.": "經濟指數。",
  "People need jobs, and a broke government can’t pay for green projects.":
    "人們需要工作，而沒錢的政府也付不起綠色建設。",
  "Life Below Water & On Land": "海洋與陸域生態",
  "Ecosystem health: fish stocks, wetlands, forests.": "生態系健康：魚群、濕地、森林。",
  "Fishermen, farmers and tourists all depend on healthy seas and land.":
    "漁民、農民和遊客都依賴健康的海洋與土地。",

  // ── Island scenes (Home) ──
  "2026 · Today": "2026 · 今天",
  "Coal smoke, a shrinking reservoir, and typhoons that get stronger every year.": "燃煤的濃煙、越來越小的水庫，還有一年比一年強的颱風。",
  "2050 · If we act": "2050 · 如果我們行動",
  "Wind in the strait, clean air over the city, and wetlands that hold back the sea.": "海峽上的風、城市上空的乾淨空氣，還有擋住海水的濕地。",
  "2050 · If we don’t": "2050 · 如果我們不行動",
  "Thick smog, a dry reservoir, dying forests and flooded coasts.": "濃厚的霧霾、乾涸的水庫、枯死的森林和淹水的海岸。",

  // ── Story ──
  "Chapter 1": "第一章",
  "The Inauguration": "就職典禮",
  "Congratulations, Leader. The people of {island} have chosen you.": "恭喜你，領導人。{island}的人民選擇了你。",
  "Chapter 2": "第二章",
  "The Turning Point": "轉捩點",
  "It’s 2036. Ten years in, {island} is becoming a model for the region. Delegations from other islands come to study your policies.":
    "現在是 2036 年。十年過去，{island}正成為這個區域的典範。其他島嶼的代表團紛紛前來研究你的政策。",
  "But the second half will be harder: the climate keeps changing no matter what one island does. Stay the course.":
    "但下半場會更難：不管一座島做了什麼，氣候都會繼續改變。請堅持下去。",
  "It’s 2036. Ten years in, {island} is holding on, but only just. For every step forward there has been a step back.":
    "現在是 2036 年。十年過去，{island}還撐著，但只是勉強撐住。每前進一步，就後退一步。",
  "Scientists say the choices of the next decade will decide the island’s future. There is still time to change direction.":
    "科學家說，接下來十年的選擇將決定這座島的未來。現在改變方向還來得及。",
  "It’s 2036. Ten years in, {island} is in trouble. The air is thick, the reservoirs are shallow, and people are losing faith.":
    "現在是 2036 年。十年過去，{island}陷入了困境。空氣混濁，水庫見底，人民正在失去信心。",
  "Your advisors are blunt: if nothing changes, the 2050 your citizens inherit will be a hard one. It’s not too late, but it’s close.":
    "你的顧問們說得很直白：如果什麼都不改變，人民將繼承一個艱難的 2050。現在還不算太晚，但已經很接近了。",

  // ── Endings ──
  "Voted Out": "被選下台",
  "The people of {island} have chosen a new leader. Sustainable change only works if you bring people along with you. Policies that nobody supports don’t last.":
    "{island}的人民選出了新的領導人。永續的改變，只有在你帶著人民一起前進時才會成功。沒有人支持的政策，是走不長久的。",
  "Green Haven": "綠色天堂",
  "In 2050, {island} runs on clean energy, its reefs are recovering, and its cities stood firm through the storms. Other nations now ask how a small island did it. Your answer: one hard choice at a time.":
    "2050 年，{island}靠潔淨能源運轉，珊瑚礁正在恢復，城市也挺過了一場又一場風暴。其他國家都在問，一座小島是怎麼做到的。你的答案是：一次一個艱難的選擇。",
  "Rich but Burning": "富裕卻在燃燒",
  "{island} is wealthy. The chips sell, the towers rise. But the summers are unbearable, the air is grey, and every typhoon season brings new damage. Growth was bought with the future.":
    "{island}很富有。晶片賣得好，高樓一棟棟蓋起來。但夏天熱得受不了，空氣灰濛濛，每個颱風季都帶來新的災損。成長，是拿未來換來的。",
  "Sinking Island": "沉沒之島",
  "The seas rose and the storms grew, and {island} wasn’t ready. Coastal towns have been abandoned. The children of 2050 ask why nobody acted when there was still time.":
    "海平面上升，風暴越來越強，而{island}還沒準備好。沿海的城鎮已經被遺棄。2050 年的孩子們問：為什麼明明還有時間，卻沒有人行動？",
  "Balanced Future": "平衡的未來",
  "{island} isn’t perfect, but it’s better. Cleaner power, steadier water, and an economy that still works. You didn’t win every battle, but you left the island more prepared than you found it.":
    "{island}並不完美，但變得更好了。更乾淨的電力、更穩定的水源，經濟也依然運作。你沒有贏下每一場仗，但你留下的島，比你接手時準備得更充分。",
  "Struggling Island": "掙扎之島",
  "{island} made it to 2050, but it is tired. Water is rationed, the air is heavy, and the economy sputters. The goals were within reach, and the island didn’t quite reach them.":
    "{island}撐到了 2050 年，但已經疲憊不堪。用水要限量，空氣沉重，經濟也搖搖晃晃。目標明明就在眼前，這座島卻差了那麼一點。",

  // ── Policies ──
  "Offshore Wind Farm": "離岸風場",
  "Wind turbines built at sea, where winds are stronger and steadier than on land.": "蓋在海上的風力發電機，那裡的風比陸地上更強、更穩定。",
  "The Taiwan Strait has some of the best offshore wind conditions in the world. Formosa 1, Taiwan’s first commercial offshore wind farm, began full operation in 2019, and offshore wind is a core part of Taiwan’s net-zero plan.":
    "台灣海峽擁有全世界數一數二的離岸風況。台灣第一座商業離岸風場「海洋風電」在 2019 年全面運轉，離岸風電也是台灣淨零計畫的核心之一。",
  "Takes years to build and costs a lot up front. Construction can disturb marine life and fishing grounds.": "要花好幾年興建，前期成本很高。施工可能干擾海洋生物和漁場。",
  "Stable green power? Chip customers abroad are going to love this.": "穩定的綠電？國外的晶片客戶一定會愛死。",
  "Those turbines better not scare away my fish…": "那些風機最好不要把我的魚嚇跑…",

  "Rooftop Solar Subsidy": "屋頂太陽能補助",
  "Pay families and businesses to put solar panels on their roofs.": "補助家庭和企業在屋頂裝太陽能板。",
  "Subsidies make it cheaper for ordinary people to install solar panels on their own buildings.": "補助讓一般人在自己的房子裝太陽能板變得更便宜。",
  "Taiwan has used feed-in tariffs (guaranteed prices for solar electricity) to encourage rooftop solar on homes, factories and schools. Rooftops avoid using up scarce farmland.":
    "台灣用躉購費率（保證收購太陽能電力的價格）鼓勵住家、工廠和學校裝設屋頂太陽能。用屋頂發電，就不會占用珍貴的農地。",
  "Solar only works when the sun shines. Without storage, it can’t fully replace power plants.": "太陽能只有出太陽時才能發電。沒有儲能，就無法完全取代發電廠。",
  "My farmhouse roof makes money now! Who knew?": "我家農舍的屋頂現在會賺錢了！誰想得到？",

  "Phase Out Coal": "淘汰燃煤",
  "Needs at least 30% renewables (or nuclear power), or the lights go out.": "需要至少 30% 的再生能源（或核電），否則會停電。",
  "Closing coal power plants, the single biggest source of carbon emissions and air pollution in many countries.": "關閉燃煤電廠。在許多國家，燃煤是碳排放和空氣污染最大的單一來源。",
  "Taichung Power Plant is one of the largest coal-fired power plants in the world, and air pollution in central Taiwan has long been a public concern. Taiwan’s 2050 net-zero plan moves away from coal and, in the long run, keeps coal plants only as a backup.":
    "台中火力發電廠是全世界最大的燃煤電廠之一，中台灣的空氣污染長期以來都是民眾關心的議題。台灣的 2050 淨零計畫會逐步減少燃煤，長期只把燃煤電廠留作備用。",
  "Coal plants employ many workers, and closing them before enough clean power exists risks blackouts. A “just transition” means retraining those workers.":
    "燃煤電廠雇用了很多工人，而在潔淨電力還不夠之前就關閉，會有停電的風險。「公正轉型」指的是讓這些工人重新接受訓練。",
  "Thirty years I worked at that plant. What am I supposed to do now?": "我在那間電廠做了三十年。現在我要怎麼辦？",
  "Finally! I can see the mountains from campus again.": "終於！我在校園裡又看得到山了。",

  "Carbon Tax": "碳稅",
  "A fee on each ton of greenhouse gas a company emits, so polluting costs money and clean options become cheaper by comparison.":
    "對企業排放的每一噸溫室氣體收費，讓污染要付出代價，乾淨的選擇相對變得更便宜。",
  "Taiwan introduced a carbon fee for its largest emitters, starting with 2025 emissions. In 2026, the World Bank counted 87 carbon pricing policies around the world, including the EU’s emissions market.":
    "台灣從 2025 年的排放量開始，對最大的排放源徵收碳費。世界銀行統計，2026 年全世界有 87 項碳定價政策，包括歐盟的碳排放交易市場。",
  "Raises costs for businesses and consumers and is usually unpopular, though the money can fund green projects.": "會提高企業和消費者的成本，通常也不受歡迎，但收來的錢可以用在綠色建設上。",
  "The factory says the tax means no raises this year. Thanks a lot.": "工廠說因為這個稅，今年不加薪了。真是謝謝喔。",
  "Polluters paying for pollution. That’s only fair.": "污染的人為污染付錢。這很公平。",

  "MRT Expansion": "捷運擴建",
  "Extend the metro so people can leave their scooters and cars at home.": "延伸捷運，讓大家可以把機車和汽車留在家裡。",
  "Public transport moves many more people per unit of energy than private cars and scooters.": "用同樣的能源，大眾運輸能載運的人比私人汽機車多得多。",
  "Taipei Metro opened in 1996 and is known as one of Asia’s most reliable metro systems. Cities around Taiwan, including Kaohsiung and Taichung, have since built their own.":
    "台北捷運在 1996 年通車，被公認是亞洲最可靠的捷運系統之一。之後台灣各地的城市，包括高雄和台中，也都蓋了自己的捷運。",
  "Very expensive to build and maintain, and it only helps if the network goes where people actually need to go.": "興建和維護都非常昂貴，而且路網要真的通往大家需要去的地方才有用。",
  "No more 40-minute scooter rides in the rain to get to class!": "再也不用冒雨騎 40 分鐘的機車去上課了！",

  "Chip Fab Expansion": "晶圓廠擴建",
  "Semiconductor fabs make the chips inside phones, cars and computers, and they bring high-paying jobs.": "晶圓廠生產手機、汽車和電腦裡的晶片，也帶來高薪的工作。",
  "Taiwan makes most of the world’s most advanced chips. Chip fabs use huge amounts of ultra-pure water and electricity. During the 2021 drought, water for the fabs became a national issue.":
    "全世界最先進的晶片大多是台灣製造的。晶圓廠需要大量的超純水和電力。2021 年大旱時，晶圓廠的用水成了全國關注的議題。",
  "Big economic boost, but more pressure on water and energy, two things an island has in limited supply.": "大幅推動經濟，但會增加用水和用電的壓力，而這兩樣都是島嶼有限的資源。",
  "A new fab means my whole team gets promoted. Let’s go!": "新廠代表我們整個團隊都要升官了。衝啊！",
  "Where is the water for my rice going to come from now?": "那我種稻的水以後要從哪裡來？",

  "Wetland & Mangrove Restoration": "濕地與紅樹林復育",
  "Restoring wetlands and mangrove forests along the coast, which absorb storm waves and shelter young fish.": "復育沿海的濕地和紅樹林，它們能吸收風暴巨浪，也能庇護幼魚。",
  "Taiwan passed a Wetland Conservation Act, and places like the Tamsui River mangrove reserve protect coastal habitats. Scientists call this kind of protection a “nature-based solution”.":
    "台灣通過了《濕地保育法》，淡水河紅樹林自然保留區等地保護著海岸棲地。科學家把這種保護方式稱為「基於自然的解方」。",
  "Cheap and good for nature, but uses coastal land that developers or farmers might want.": "便宜又對自然有益，但會用掉開發商或農民可能想要的海岸土地。",
  "The crabs are back near the river mouth. That’s a good sign.": "河口附近的螃蟹回來了。這是好兆頭。",

  "Water Recycling Plants": "再生水廠",
  "Treating wastewater until it is clean enough to reuse, especially for industry.": "把污水處理到乾淨得可以再利用，特別是給工業使用。",
  "Taiwan has built reclaimed-water plants, such as Fengshan in Kaohsiung, that supply treated water to industrial parks, which reduces pressure on reservoirs.":
    "台灣已經蓋了再生水廠，例如高雄的鳳山再生水廠，把處理過的水供應給工業區，減輕水庫的壓力。",
  "Costs money and energy to run, but makes the island far less vulnerable to droughts.": "運作要花錢也要耗能，但能讓島嶼大大降低乾旱帶來的衝擊。",
  "If the factories use recycled water, maybe there’s enough left for us farmers.": "如果工廠用再生水，也許就能留夠多的水給我們農民了。",

  "Sea Wall": "海堤",
  "Hard engineering that blocks waves and flooding from reaching the coast.": "用硬體工程擋住海浪和淹水，不讓它們衝上海岸。",
  "More than half of Taiwan’s coastline is already hardened with structures like concrete sea walls and tetrapods. They protect towns but can destroy beaches and habitats, so researchers suggest combining them with natural barriers like dunes and wetlands.":
    "台灣有一半以上的海岸線已經被混凝土海堤、消波塊等人工設施覆蓋。它們保護了城鎮，卻可能摧毀沙灘和棲地，所以研究者建議把它們和沙丘、濕地等天然屏障結合。",
  "Strong, fast protection for people, but bad for coastal ecosystems.": "能快速、有力地保護人們，但對海岸生態不好。",
  "Safer, sure. But I can’t see the sea from my house anymore.": "是比較安全啦。但我在家裡再也看不到海了。",

  "Grid Battery Storage": "電網儲能電池",
  "Needs working solar or wind power to store first.": "需要先有運作中的太陽能或風電可以儲存。",
  "Large battery systems connected to the power grid that charge when there is extra clean power and release it later.": "連接電網的大型電池系統，在潔淨電力有剩時充電，之後再放電。",
  "Taiwan has been adding grid-scale battery systems to keep its grid stable as solar grows. Solar output drops every evening, right when electricity demand is still high.":
    "隨著太陽能增加，台灣持續加裝電網級的儲能系統來維持電網穩定。太陽能發電每到傍晚就會下降，而那時的用電需求還很高。",
  "Batteries are expensive and need minerals like lithium, and mining those has its own environmental and social costs.": "電池很貴，而且需要鋰之類的礦物，開採這些礦物本身也有環境和社會成本。",
  "No more flicker in the fab’s power supply. Batteries are underrated.": "晶圓廠的電力再也不會閃了。電池真的被低估了。",

  "Offshore Wind Phase 2": "離岸風電第二期",
  "Finish the first offshore wind farm first.": "要先完成第一座離岸風場。",
  "Expanding offshore wind in a later “round”, usually bigger and farther from the coast in deeper water.": "在之後的「階段」擴大離岸風電，通常規模更大，離岸更遠，水也更深。",
  "Taiwan builds its offshore wind in several rounds. The shallow water near the coast is filling up, so newer projects are looking at deeper water and floating turbines, which are harder and more expensive to build.":
    "台灣的離岸風電分成好幾個階段開發。近岸的淺水區已經快要用完，所以新的計畫開始考慮更深的海域和浮動式風機，但施工更困難也更昂貴。",
  "Each round is bigger and costs more, and conflicts with fishing grounds, shipping lanes and marine life grow.": "每個階段規模都更大、花費更多，和漁場、航道及海洋生物的衝突也越來越多。",
  "Another wind farm? My fishing grounds get smaller every year.": "又一座風場？我的漁場一年比一年小。",

  "Electric Scooter & EV Subsidy": "電動機車與電動車補助",
  "Subsidies that make electric scooters and cars cheaper than petrol ones, plus charging and battery-swap stations.": "用補助讓電動機車和電動車比燃油車便宜，再加上充電站和換電站。",
  "Taiwan has about 63 scooters for every 100 people, one of the highest rates in the world. Electric scooters with battery-swapping stations have become a common sight in its cities.":
    "台灣平均每 100 人就有大約 63 輛機車，是全世界持有率最高的地方之一。搭配換電站的電動機車，已經是城市裡常見的風景。",
  "Electric vehicles are only as clean as the electricity that charges them. On a coal-heavy grid, the climate benefit is much smaller.": "電動車的乾淨程度，取決於充電用的電。如果電網大量依賴燃煤，對氣候的好處就小得多。",
  "Traded my old two-stroke scooter for an electric one. My lungs say thanks.": "我把老舊的二行程機車換成電動的了。我的肺說謝謝。",

  "Nuclear Restart Referendum": "核電重啟公投",
  "Restarting a retired nuclear power plant after a public vote. Nuclear power produces almost no carbon emissions, but it is not renewable.":
    "經過公投後重新啟用已除役的核電廠。核電幾乎不排碳，但它不是再生能源。",
  "Taiwan’s last reactor was shut down in May 2025. In a referendum in November 2026, about 62% of voters chose to end the “nuclear-free homeland” policy. That doesn’t switch a reactor back on by itself: a restart still needs safety work and government decisions.":
    "台灣最後一座反應爐在 2025 年 5 月停機。在 2026 年 11 月的公投中，約 62% 的選民選擇終止「非核家園」政策。但這不代表反應爐會自動重啟：重啟還需要安全工程和政府的決定。",
  "Supporters point to steady, low-carbon power that doesn’t depend on the weather. Opponents point to earthquake risk, the lack of a permanent site for nuclear waste, and the cost of safety upgrades. Both sides want a low-carbon future. They disagree on how to get there.":
    "支持者強調核電是穩定、低碳，而且不看天氣的電力。反對者則指出地震風險、核廢料沒有永久處置場，以及安全升級的成本。雙方都想要低碳的未來，只是對怎麼走到那裡意見不同。",
  "Steady, low-carbon power day and night. The fabs need exactly that.": "日夜都穩定的低碳電力。晶圓廠需要的就是這個。",
  "A reactor on an island full of earthquakes? And where does the waste go?": "在一座地震這麼多的島上放核反應爐？而且核廢料要放哪裡？",

  Reforestation: "植樹造林",
  "Planting native trees on deforested land so forests can recover.": "在被砍伐的土地上種植原生樹種，讓森林恢復。",
  "Forests cover roughly 60% of Taiwan, almost twice the world average of 32%. Mountain forests soak up rainwater, feed rivers and reservoirs, and help prevent landslides during typhoons.":
    "森林覆蓋了台灣約 60% 的土地，幾乎是世界平均 32% 的兩倍。山上的森林吸收雨水、補充河川和水庫，也能在颱風時減少山崩。",
  "Trees take decades to grow, and planting the wrong species in the wrong place can actually harm biodiversity.": "樹要長好幾十年，而且在錯的地方種錯的樹種，反而會傷害生物多樣性。",
  "My grandson planted trees on the hill behind the farm. The stream runs clear again.": "我孫子在農場後面的山坡種了樹。溪水又變清澈了。",

  "Green Building Code": "綠建築規範",
  "Require new buildings to be insulated, shaded and energy-efficient.": "要求新建築要隔熱、遮陽，並且節能。",
  "Building rules that cut the energy buildings need for cooling, lighting and water.": "減少建築在冷氣、照明和用水上所需能源的建築規範。",
  "Taiwan has a green building certification system (EEWH) for energy- and water-saving buildings. On peak summer days, air conditioning uses more than 40% of Taiwan’s electricity.":
    "台灣有節能、節水建築的綠建築標章制度（EEWH）。在夏季用電高峰時，冷氣占了台灣超過 40% 的用電量。",
  "Makes new buildings more expensive, which can push up already high housing prices.": "會讓新建築更貴，可能進一步推高已經很高的房價。",
  "New rules for insulation and green roofs. More work for builders, at least.": "隔熱和綠屋頂的新規定。至少營造業有更多工作了。",

  "Fishing Quotas": "漁獲配額",
  "Scientific catch limits and protected zones that stop fish from being caught faster than they can reproduce.": "用科學訂定的捕撈上限和保護區，避免魚被捕的速度比繁殖還快。",
  "Taiwan has one of the world’s largest distant-water fishing fleets. Worldwide, the UN Food and Agriculture Organization estimates that more than a third of fish stocks are overfished.":
    "台灣擁有全世界規模最大的遠洋漁船隊之一。聯合國糧農組織估計，全世界超過三分之一的魚群遭到過度捕撈。",
  "Fishing communities lose income in the short term, even though healthy fish stocks help them in the long run.": "漁村短期內會失去收入，即使健康的魚群長期來說對他們有利。",
  "Quotas? Fine. But if the fish come back, I want my boat to still be here.": "配額？好吧。但如果魚回來了，我希望我的船還在。",

  "Smart Irrigation": "智慧灌溉",
  "Upgrading irrigation with sensors, lined canals and better scheduling to cut water waste on farms.": "用感測器、內襯水圳和更好的排程升級灌溉，減少農田的水資源浪費。",
  "Agriculture uses most of Taiwan’s water, more than homes and industry combined, so even small efficiency gains on farms free up a lot of water.":
    "農業用掉台灣大部分的水，比家庭和工業加起來還多，所以農田上就算只提升一點效率，也能省下很多水。",
  "Farmers need training and up-front money, and older farmers may be slow to trust new technology.": "農民需要訓練和前期資金，年長的農民也可能不太容易信任新科技。",
  "A little sensor tells me when the paddies need water. Less waste, same rice.": "一個小小的感測器就會告訴我稻田什麼時候需要水。浪費更少，米一樣多。",

  // ── Events: short names (Hall stats) ──
  Typhoon: "颱風",
  Drought: "乾旱",
  Heatwave: "熱浪",
  "Energy price spike": "能源價格飆漲",
  "Youth climate march": "青年氣候遊行",
  "Tech boom": "科技熱潮",
  "Fish stock collapse": "魚群崩潰",
  Earthquake: "地震",
  "Air pollution crisis": "空污危機",
  "World climate summit": "世界氣候峰會",
  "Giant factory offer": "大工廠進駐",
  "Sea level warning": "海平面警訊",
  "Quiet term": "平靜的一期",

  // ── Event: typhoon ──
  "Typhoon {name} makes landfall": "{name}颱風登陸",
  // Typhoon names (the {name} above), written the way Taiwan's weather bureau writes them
  Kalo: "卡洛",
  Meari: "米雷",
  Haitang: "海棠",
  Lanni: "蘭妮",
  Sora: "索拉",
  Tapah: "塔巴",
  Nanmo: "南茂",
  Kujira: "鯨魚",
  Fung: "鳳",
  Ampil: "安比",
  "Wind and rain lash the island for two days. Your {protections} absorbed the worst of the storm surge.": "狂風暴雨侵襲全島兩天。你的{protections}擋下了最猛烈的暴潮。",
  "sea wall": "海堤",
  "restored wetlands": "復育的濕地",
  "sea wall and restored wetlands": "海堤和復育的濕地",
  "Wind and rain lash the island for two days. Storm surge floods the coastal districts of the capital.": "狂風暴雨侵襲全島兩天。暴潮淹沒了首都的沿海地區。",
  "Fund emergency relief": "撥款緊急救災",
  "Shelters, repairs and cash for families who lost homes.": "為失去家園的家庭提供避難所、修繕和現金。",
  "Leave it to local governments": "交給地方政府處理",
  "Saves money. People will remember who didn’t show up.": "省錢。但人們會記得誰沒有出現。",
  "My boat survived. The coast held up better than I expected.": "我的船撐過來了。海岸比我想的還耐得住。",
  "The harbor is wrecked. Every year these storms get worse.": "港口全毀了。這些風暴一年比一年嚴重。",

  // ── Event: drought ──
  "The rains don’t come": "雨遲遲不來",
  "The plum rain season was the driest in decades and the reservoirs are running low. {detail} (Inspired by Taiwan’s real 2021 drought.)":
    "今年的梅雨季是幾十年來最乾的一次，水庫水位越來越低。{detail}（靈感來自台灣 2021 年真實的大旱。）",
  "The chip fabs and the rice farms both need water, and there isn’t enough for both.": "晶圓廠和稻田都需要水，而水不夠兩邊用。",
  "Factories and farms are both asking for water.": "工廠和農田都在要水。",
  "Cut water to the chip fabs": "限制晶圓廠用水",
  "Ration industrial water": "工業用水限量",
  "Farms keep irrigating. Industry slows down.": "農田繼續灌溉，工業放慢腳步。",
  "We had to halt a production line. Customers are furious.": "我們不得不停掉一條產線。客戶氣炸了。",
  "Suspend farm irrigation": "農田停灌",
  "Industry keeps running. Rice fields go dry for a season.": "工業照常運轉，稻田休耕一季。",
  "My fields are cracked like old pottery. They paid us to not farm, but that’s not the point.": "我的田乾裂得像舊陶器一樣。他們是有付錢叫我們不要種，但重點不是這個。",
  "Truck in emergency water": "派水車緊急送水",
  "Expensive, but nobody has to lose out.": "很貴，但沒有人需要犧牲。",
  "In my day we prayed for rain. Now we pray and check the reservoir website.": "我年輕的時候是求雨。現在是求雨，再順便查水庫網站。",

  // ── Event: heatwave ──
  "Record-breaking heatwave": "破紀錄的熱浪",
  "Temperatures hit 40°C. Everyone turns on their air conditioning at once, and your solar and wind keep the grid steady.":
    "氣溫飆到 40°C。大家同時開冷氣，而你的太陽能和風電讓電網保持穩定。",
  "Temperatures hit 40°C. Everyone turns on their air conditioning at once and the power grid is close to collapse.": "氣溫飆到 40°C。大家同時開冷氣，電網瀕臨崩潰。",
  "Keep calm and stay cool": "保持冷靜，保持涼爽",
  "Clean energy paid off.": "潔淨能源值回票價了。",
  "Rolling blackouts": "輪流停電",
  "Turn off power district by district.": "一區一區輪流斷電。",
  "Fire up the old gas turbines": "啟動老舊的燃氣機組",
  "Keeps the lights on, at a cost to the air.": "燈是亮著了，代價是空氣。",
  "Library AC still running. Thank you, solar panels!": "圖書館的冷氣還開著。謝謝你，太陽能板！",
  "It’s 38 degrees inside the factory. People are fainting.": "工廠裡面 38 度。有人熱到昏倒了。",

  // ── Event: energy prices ──
  "Global energy prices spike": "全球能源價格飆漲",
  "A crisis overseas doubles the price of imported coal and gas. {detail}": "海外的一場危機，讓進口煤炭和天然氣的價格翻倍。{detail}",
  "Luckily, much of your power is now homegrown.": "幸好你現在有很多電是自己發的。",
  "The island imports almost all of its fuel.": "這座島的燃料幾乎全靠進口。",
  "Subsidize household bills": "補貼家庭電費",
  "Protect families from the price shock.": "保護家庭不受物價衝擊。",
  "Let prices rise": "讓價格上漲",
  "People will feel it in their wallets.": "大家的荷包會有感。",
  "My electricity bill is higher than my rent this month.": "我這個月的電費比房租還貴。",

  // ── Event: climate march ──
  "Tens of thousands of students march to the Presidential Office. Their signs read: “It’s OUR 2050.”": "數萬名學生遊行到總統府。他們的標語寫著：「這是我們的 2050。」",
  "Meet the marchers": "和遊行群眾見面",
  "Listen, and promise action.": "傾聽，並承諾行動。",
  "They actually listened. Now they’d better deliver.": "他們真的有在聽。現在最好說到做到。",
  "Ignore them": "不理他們",
  "They’ll go home eventually.": "他們遲早會回家的。",
  "We’ll remember this at the next election.": "下次選舉我們會記得這件事。",
  "I skipped my exam for this. It had better matter.": "我為了這個翹了考試。最好有用。",

  // ── Event: tech boom ──
  "Global tech boom": "全球科技熱潮",
  "AI companies around the world are desperate for chips, and your new fab is running day and night.": "全世界的 AI 公司都在搶晶片，你的新晶圓廠日夜趕工。",
  "AI companies around the world are desperate for chips. The island’s tech sector grows, though it could have grown more.": "全世界的 AI 公司都在搶晶片。島上的科技業成長了，雖然本來可以成長更多。",
  Celebrate: "慶祝一下",
  "Good news, for once.": "難得的好消息。",
  "Bonus season! Dinner’s on me tonight.": "分紅季到了！今晚我請客。",

  // ── Event: fish stocks ──
  "Fish stocks collapse": "魚群崩潰",
  "Fishing boats come back to harbor nearly empty. Scientists warn that years of overfishing and coastal damage have pushed the sea to its limit.":
    "漁船回港時幾乎空無一物。科學家警告，多年的過度捕撈和海岸破壞，已經把海洋逼到了極限。",
  "Ban fishing for a season": "禁漁一季",
  "Painful now, but the fish can recover.": "現在很痛，但魚群可以恢復。",
  "A whole season with no income… I hope this works.": "一整季都沒有收入…希望這真的有用。",
  "Keep the boats going out": "讓漁船繼續出海",
  "Fishermen need to eat. The sea will get worse.": "漁民也要吃飯。海洋會變得更糟。",
  "My grandfather fished these waters. I may be the last one.": "我阿公就在這片海捕魚。我可能是最後一代了。",

  // ── Event: earthquake ──
  "A strong earthquake hits the east coast": "強烈地震襲擊東海岸",
  "Buildings sway, roads crack, and landslides cut off mountain villages. {detail}(Taiwan sits on the Pacific “Ring of Fire”. A magnitude 7.2 quake struck Hualien in 2024.)":
    "建築物劇烈搖晃，道路龜裂，山崩切斷了山區村落的對外交通。{detail}（台灣位在太平洋「火環帶」上。2024 年花蓮發生了規模 7.2 的地震。）",
  "The nuclear plant shut down automatically, as designed, and inspectors are on their way.": "核電廠依照設計自動停機，檢查人員正在趕過去。",
  "Rebuild stronger": "重建得更堅固",
  "Stricter building codes and retrofits. Costly, but safer next time.": "更嚴格的建築規範和耐震補強。很花錢，但下次會更安全。",
  "Quick repairs only": "只做快速修補",
  "Patch things up and move on.": "修修補補，繼續過日子。",
  "The factory shook like a boat in a storm. Everyone got out, thank goodness.": "工廠晃得像暴風雨裡的船。還好大家都逃出來了。",

  // ── Event: air pollution ──
  "Purple air alert": "空品紫爆警報",
  "The air quality index hits “hazardous”. Schools close, and hospitals fill with children and elderly people who can’t breathe properly.":
    "空氣品質指標達到「危害」等級。學校停課，醫院擠滿了呼吸困難的孩子和長者。",
  "Order factories to cut output": "下令工廠減產",
  "Clears the air quickly, but hurts the economy.": "空氣很快變乾淨，但會傷害經濟。",
  "Half shifts for two weeks. That’s half my paycheck.": "連續兩週只上半班。我的薪水少了一半。",
  "Hand out masks and wait for the wind": "發口罩，等風來",
  "Cheap. Doesn’t fix anything.": "很便宜。但什麼都沒解決。",
  "I can taste the air. That can’t be normal.": "我嚐得到空氣的味道。這不可能正常。",

  // ── Event: climate summit ──
  "The world climate summit": "世界氣候峰會",
  "World leaders praise the island as a climate leader. Green investors are lining up to fund your next projects.": "各國領袖稱讚這座島是氣候行動的領頭羊。綠色投資人排隊要資助你的下一個建設。",
  "The island is named as a climate laggard. Trading partners announce carbon border taxes on your exports. (The EU has started a real one, called CBAM.)":
    "這座島被點名為氣候行動的落後者。貿易夥伴宣布要對你的出口品課徵碳邊境稅。（歐盟真的已經開始實施，叫做 CBAM。）",
  "Accept the green investment": "接受綠色投資",
  "Your reputation pays off.": "你的好名聲帶來了回報。",
  "Help exporters pay the tax": "幫出口商繳稅",
  "Protects jobs for now. Doesn’t cut emissions.": "暫時保住工作，但沒有減少碳排放。",
  "Accept the hit": "接受衝擊",
  "Exporters will be angry.": "出口商會很生氣。",
  "Customers abroad want “green chips” now, and we can actually deliver.": "國外客戶現在要「綠色晶片」，而我們真的做得到。",
  "Two big customers just switched to cleaner suppliers overseas.": "兩個大客戶剛剛改找國外更乾淨的供應商了。",

  // ── Event: giant factory ──
  "A giant company wants to move in": "一家大企業想要進駐",
  "A global electronics company offers to build a huge factory complex on the west coast. Thousands of jobs, but it will need water, land and power.":
    "一家跨國電子公司提議在西海岸蓋一座巨大的工廠園區。數千個工作機會，但它需要水、土地和電力。",
  "Welcome them, no conditions": "無條件歡迎",
  "Jobs and tax money now. The island pays later.": "現在有工作和稅收，島嶼以後再付代價。",
  "Thousands of jobs! My son might finally move back home.": "幾千個工作機會！我兒子說不定終於可以搬回家了。",
  "Only with clean power and recycled water": "只接受使用綠電和再生水",
  "You have the green infrastructure to make this demand.": "你有足夠的綠色基礎建設，可以提出這個要求。",
  "Without enough renewables and water recycling, they’ll probably walk away.": "沒有足夠的再生能源和再生水，他們大概會轉身離開。",
  "Turn them down": "拒絕他們",
  "Protect the land. Lose the jobs.": "保護土地，失去工作機會。",
  "Factories come and go. The land stays, if we let it.": "工廠來來去去。土地會留下來，只要我們讓它留下。",

  // ── Event: sea level ──
  "Seas are rising faster than expected": "海平面上升得比預期還快",
  "Scientists confirm that sea levels around the island are rising faster than predicted. Thanks to your coastal defences, most of the coast is safe for now.":
    "科學家證實，島嶼周圍的海平面上升得比預測還快。多虧你的海岸防護，大部分的海岸目前還算安全。",
  "Scientists confirm that sea levels around the island are rising faster than predicted. High tides now flood coastal streets every month.":
    "科學家證實，島嶼周圍的海平面上升得比預測還快。現在每個月的大潮都會淹沒沿海的街道。",
  "Keep monitoring": "持續監測",
  "Your earlier choices bought you time.": "你先前的選擇為你爭取到了時間。",
  "Fund a coastal adaptation plan": "資助海岸調適計畫",
  "Raise roads, protect key buildings.": "墊高道路，保護重要建築。",
  "Help families move inland": "協助家庭遷往內陸",
  "Cheaper, but people don’t want to leave their homes.": "比較便宜，但人們不想離開家園。",
  "The water’s higher at the harbor, but the wetlands take the worst of it.": "港口的水位是變高了，但濕地擋下了最糟的部分。",
  "High tide reached my front door last week. My front door!": "上禮拜大潮淹到我家門口。我家門口耶！",

  // ── Event: quiet term ──
  "A quiet term": "平靜的一期",
  "No storms, no crises. Life on the island goes on, and your projects make progress.": "沒有風暴，沒有危機。島上的生活照常，你的建設也持續進展。",
  "Enjoy the calm": "享受平靜",
  "It won’t last.": "不會持續太久的。",
  "A good harvest this year. Come over for some rice.": "今年收成很好。來我家吃飯吧。",

  // ── Shorter texts (session 12) ──
  "Turbines in the strait. Slow and expensive, but lots of clean power.":
    "在海峽蓋風機。又慢又貴，但能帶來大量的乾淨電力。",
  "Close the old coal plant. Big climate win, but jobs are lost.":
    "關閉老舊的燃煤電廠。對氣候是大勝利，但有人會失業。",
  "Polluters pay for their CO₂. Earns money, but nobody likes new taxes.":
    "讓汙染者為碳排放付錢。能賺錢，但沒有人喜歡新的稅。",
  "Attract a new chip factory. Great for the economy, but very thirsty.":
    "吸引新的晶圓廠進駐。對經濟很好，但非常耗水。",
  "Bring back coastal wetlands: a storm barrier and a nursery for fish.":
    "恢復海岸濕地：既能擋風暴，也是小魚的家。",
  "Clean used water so factories can use it again.":
    "把用過的水處理乾淨，讓工廠再次使用。",
  "A concrete barrier against storm surges and rising seas.":
    "用水泥堤防擋住暴潮和上升的海水。",
  "Giant batteries that save solar and wind power for later.":
    "用巨型電池把太陽能和風電存起來，之後再用。",
  "A bigger wind farm farther out at sea. More power, more cost.":
    "在更遠的海上蓋更大的風場。電更多，花費也更多。",
  "Help people switch to electric scooters and cars.":
    "幫助民眾換成電動機車和電動車。",
  "Vote on restarting the old plant. Steady low-carbon power, but a divided island.":
    "公投決定是否重啟舊核電廠。穩定的低碳電力，但全島意見分歧。",
  "Replant native forest. Slow to grow, but good for water and wildlife.":
    "重新種植原生林。長得慢，但對水源和野生動物都好。",
  "Limit the yearly catch so fish stocks don’t collapse.":
    "限制每年的捕撈量，避免魚群崩潰。",
  "Sensors and modern canals so farms waste less water.":
    "用感測器和現代化渠道，讓農田少浪費水。",
  "Our power comes from burning coal, the reservoirs are shrinking, and the typhoons keep getting stronger.":
    "我們的電靠燒煤，水庫越來越小，颱風越來越強。",
  "You have until 2050 to turn that around. Every choice has a cost, and the people will judge you at each election.":
    "你有時間到 2050 年扭轉這一切。每個選擇都有代價，而人民會在每次選舉時評斷你。",
  "Tough but fair.":
    "有挑戰，但很公平。",
  "Tight budget, brutal climate.":
    "預算吃緊，氣候嚴酷。",

  // ── An-An and Auntie Fen (session 12) ──
  "Please keep the turbines out of the dolphins’ way.":
    "拜託，風機別擋到海豚的路。",
  "I released three rescued herons there this morning.":
    "今天早上我在那裡放走了三隻救回來的鷺鷥。",
  "Pangolins need forest. Give it a few years and they’ll come back.":
    "穿山甲需要森林。給牠們幾年時間，牠們就會回來。",
  "Fewer nets means fewer turtles for me to cut loose.":
    "漁網少了，要我剪網去救的海龜也會變少。",
  "Turtles nest on that beach. They can’t climb concrete.":
    "海龜會在那片沙灘產卵，牠們爬不上水泥牆。",
  "I rent my place. Nobody asks tenants about solar panels.":
    "我是租房子的。裝太陽能這種事，沒有人會問房客。",
  "Gas for my stove costs more now, so my noodles will too.":
    "爐子的瓦斯變貴了，我的麵也只好跟著漲價。",
  "A station right by the night market! I’ll need a second wok.":
    "捷運站就在夜市旁邊！我得多買一個炒鍋了。",
  "Fewer fumes around my stall. My noodles smell like noodles again.":
    "攤子旁邊的廢氣少了，我的麵終於又有麵的香味了。",
  "A cooler building sounds nice. Will my rent go up?":
    "房子涼一點是很好，但我的房租會漲嗎？",
  "The relief money got my stall open again in a week.":
    "有了救助金，我的攤子一個星期就重新開張了。",
  "We cleaned up the whole street ourselves. Nobody came.":
    "整條街都是我們自己清的，沒有人來幫忙。",
  "I can keep the lights on at my stall. Thank you.":
    "我攤子的燈可以繼續亮著了，謝謝。",
  "I turned off my fridge to pay the bill. I sell food!":
    "為了付電費，我把冰箱關了。我可是賣吃的！",
  "There’s still a crack above my kitchen. They just painted over it.":
    "我廚房上面還有一道裂縫，他們只是漆過去而已。",
  "I found two starving seabirds today. There’s nothing left for them to catch.":
    "我今天發現兩隻餓壞的海鳥。海裡已經沒有東西讓牠們抓了。",
  "Nobody makes masks for birds.":
    "可沒有人幫小鳥做口罩。",
  "An-An":
    "安安",
  "Animal rescuer":
    "動物救援員",
  "wildlife & habitats":
    "野生動物與棲息地",
  "Auntie Fen":
    "阿芬姨",
  "Night market vendor":
    "夜市攤販",
  "a safe, affordable city":
    "安全又住得起的城市",
  "Renewable energy": "再生能源",
  "Low emissions": "低碳排放",
};
