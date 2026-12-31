# 交接：D 世界数据线

## 做了什么
`src/data/{families,people,buildings,investors,map,text}.ts` 与自检 `tests/data-world.test.ts`（22 项全过；`tsc` 对我的文件零错误，当前仅有他人文件 `src/ui/map/terrain.ts` 的 `isLandish` 未使用告警）。

- 35 户（30 + qishen/laolai/akai/lanjie/lilaoshi），每户 3-5 个诉求、2-3 句小传、三段五年后镜头；陈姓 6 户在东头、2 户（陈有财、陈金宝）在西头新村。
- 13 位关键人物，33 个建筑（id 与 CONTRACT 完全一致），8 个投资商，RUMORS 每档 8 条、CHAT_LINES 每类 6 条。
- 注意：`lilaoshi` 户主名是「李明远」，`akai` 户主是「许凯」，`laolai` 是「赖永福」，`qishen` 户主姓吴；人物卡里仍叫李老师/阿凯/老赖/七婶。`zhang_shu` 户主叫「张叔」。

## 地图草图（48×32，1 格≈10 米）
图例：`H` 省道 `=` 土路 `#` 石桥(paved) `W` 柳溪河 `,` 河滩 `Y` 无字母的宅基地(预留) `P` 集体建设用地 `h` 荒坡 `f` 林地 `g` 坟山 `K` 旧窑厂 `o` 鱼塘 `~` 水田 `.` 旱地；大小写字母=35 户民居（3×3，对照下表）。

```
   012345678901234567890123456789012345678901234567
 0 HHhhhhhhhhhhffffffff,WW,hhhhggggggggffhhhhhhhhhf
 1 HHhhhhhhhhhhffffffff,WW,hhhhggggggggffhhhhhhhhhf
 2 HHhhhhhhhhhhKKKKKKKK,WW,hhhhggggggggffhhhhhhhhhf
 3 HHhhhhhhhhhhKKKKKKKK,WW,ffffggggggggffhhhhhhhhhf
 4 HHhhhhhhhhhhKKKKKKKK,WW,fffPPPPPPPPPPPPfPPPPPPPf
 5 HHhhhhhhhhhhKKKKKKKK,WW,fffPPPPPPPPPPPPfPPPPPPPf
 6 HHhhhhhhhhhhKKKKKKKKf,WW,ffPPPPPPPPPPPPfPPPPPPPf
 7 HH...=...=PPPPPPPPPPP,WW,..PPPPPPPPPPPP.PPPPPPP.
 8 HHHHH=LLL=PPPPPPPPPPP,WW,eeePPP.=======.=CCC=FFF
 9 HHHHH=LLL=PPPPPPPPPPP,WW,eeePPP========.=CCC=FFF
10 HHHHH=LLL=PPPPPPPPPPP,WW,eeePPP========.=CCC=FFF
11 HHPP======PPPPPPPPPPP,WW,.======================
12 HHPP.=hhh======.===PPPWW,UUU=III=AAA=BBB=DDD=EEE
13 HH====hhh======.===PPPWW,UUU=III=AAA=BBB=DDD=EEE
14 HH====hhh======.===PPP##,UUU=III=AAA=BBB=DDD=EEE
15 HH====================##========================
16 HHWWW=========iii=GGG,##,aaa=bbb=XXX=MMM=PPP=YYY
17 HHWWW=========iii=GGG,WW,aaa=bbb=XXX=MMM=PPP=YYY
18 HHWWW=========iii=GGG,WW,aaa=bbb=XXX=MMM=PPP=YYY
19 HH...=========...=...,WW,...=...=...=...=...=...
20 HH===================,WW,.==============PPPPP===
21 HHggg=NNN=JJJ=ccc=SSS,WW,VVV=QQQ=TTT=YYYPPPPPYYY
22 HHggg=NNN=JJJ=ccc=SSS,WW,VVV=QQQ=TTT=YYYPPPPPYYY
23 HHggg=NNN=JJJ=ccc=SSS,WW,VVV=QQQ=TTT=YYYPPPPPYYY
24 HH===================~,WW,======================
25 HHKKK=ZZZ=OOO=RRR=YYY~,WW,=======~ddd~~~~~~~~~~~
26 HHKKK=ZZZ=OOO=RRR=YYY~,WW,=======~ddd~ooooooooo~
27 HHKKK=ZZZ=OOO=RRR=YYY~,WW,=======~ddd~ooooooooo~
28 HH~~~=~~~=~~~=~~~=~~~~,WW,PPPPPPPPPPPPooooooooo~
29 HHPPPPYYY~~~~~~~~~~~~~,WW,PPPPPPPPPPPPooooooooo~
30 HHPPPPYYY~~~~~~~~~~~~~,WW,PPPPPPPPPPPPooooooooo~
31 HHPPPPYYY~~~~~~~~~~~~~,WW,PPPPPPPPPPPP~~~~~~~~~~
```

| 字母 | id | 户主 | 片区 | home(x,y) |
|---|---|---|---|---|
| A | chen_laoer | 陈老二 | east | 33,12 |
| B | chen_dagen | 陈大根 | east | 37,12 |
| C | chen_shuifa | 陈水发 | east | 41,8 |
| D | chen_guiying | 陈桂英 | east | 41,12 |
| E | chen_ermao | 陈二毛 | east | 45,12 |
| F | chen_xiuzhi | 陈秀芝 | east | 45,8 |
| G | chen_youcai | 陈有财 | west | 18,16 |
| H | chen_jinbao | 陈金宝 | west | 2,8 |
| I | lin_da | 林大壮 | east | 29,12 |
| J | lin_ermei | 林二妹 | west | 10,21 |
| K | lin_shan | 林山 | south | 2,25 |
| L | lin_qiaoyun | 林巧云 | west | 6,8 |
| M | zhang_shu | 张叔 | east | 37,16 |
| N | zhang_hu | 张虎 | west | 6,21 |
| O | zhang_lanfang | 张兰芳 | south | 10,25 |
| P | wang_tiezhu | 王铁柱 | east | 41,16 |
| Q | wang_cuihua | 王翠花 | east | 29,21 |
| R | wang_xiaolong | 王小龙 | south | 14,25 |
| S | li_fugui | 李富贵 | west | 18,21 |
| T | li_mei | 李梅 | east | 33,21 |
| U | li_laogen | 李老根 | east | 25,12 |
| V | zhao_dongsheng | 赵东升 | east | 25,21 |
| W | zhao_juan | 赵娟 | west | 2,16 |
| X | liu_changshun | 刘长顺 | east | 33,16 |
| Y | liu_yan | 刘燕 | south | 18,25 |
| Z | huang_bo | 黄波 | south | 6,25 |
| a | huang_sinian | 黄思年 | east | 25,16 |
| b | he_wenhua | 何文化 | east | 29,16 |
| c | zhou_xiaoqin | 周小琴 | west | 14,21 |
| d | sun_laosi | 孙老四 | south | 34,25 |
| e | qishen | 七婶 | east | 25,8 |
| f | laolai | 赖永福 | north | 24,3 |
| g | akai | 许凯 | west | 2,21 |
| h | lanjie | 兰姐 | west | 6,12 |
| i | lilaoshi | 李明远 | west | 14,16 |

| 地标 id | 名称 | x,y | w×h |
|---|---|---|---|
| ancestral_hall | 陈氏宗祠 | 33,8 | 6×3 |
| old_tree | 老槐树 | 31,9 | 2×2 |
| village_office | 村部 | 10,12 | 5×3 |
| school | 柳溪村小 | 6,16 | 7×4 |
| clinic | 卫生室 | 16,12 | 3×3 |
| shop | 兰姐小卖部 | 2,13 | 3×2 |
| stone_bridge | 石桥 | 22,14 | 2×3 |
| old_kiln | 旧窑厂 | 12,2 | 8×5 |
| threshing | 晒谷场 | 26,25 | 7×3 |

| plot id | x,y | w×h |
|---|---|---|
| plot_sq | 10,7 | 6×5 |
| plot_stage | 16,7 | 5×5 |
| plot_bus | 2,11 | 2×2 |
| plot_clinic | 19,12 | 3×3 |
| plot_n1 | 27,4 | 12×4 |
| plot_n2 | 40,4 | 7×4 |
| plot_eb | 28,8 | 3×3 |
| plot_homestay | 40,20 | 5×4 |
| plot_s1 | 26,28 | 12×4 |
| plot_chem | 2,29 | 4×3 |

预留宅基地（yard，3×3）：(45,16) (45,21) (37,21) (6,29)


## 给地图像素线（M）
- 地形全在 `baseMap()`；片区 `zoneAt(x,y)`：y≤6 north，y≥24 south，其余以河为界 x≤22 west、x≥23 east。
- 河道随 y 弯折：`riverX(y)`（y≤5 → 21，y≤23 → 22，其余 23），宽 2 格，两侧各 1 格 bank。
- 地标是**矩形地块**，不是地形：`LANDMARKS`（场地底下是 dirt；`old_kiln` 底下是 kiln；`stone_bridge` 底下是 paved，横跨河道，x=22..23,y=14..16）。
- 主路 y=15 通到省道；`MAIN_ROAD` 常量给出范围。支路是 y=11/20/24 横巷和 x=5/9/13/17、28/32/36/40/44 竖巷，全是 dirt。
- `PLOTS`（plot 地块）与 `SPARE_YARDS`（空宅基地，批新宅基地时用）可以直接导出画虚线框。
- `w=0` 的建筑不占格，也不画图标：network 7 项 + `school_reno` `clinic_reno` `fish_upgrade` `mural`。它们建成后只改 flag 或给现有地标换贴图（学校、卫生室加新屋顶，鱼塘加增氧机，老街墙面加画）。

## 给引擎线（E）
- `village_road` 是 linear、每格 4300 元、max=44，**约定只铺主路 y=15**（44 格≈18.9 万，规划 5.5 的 18-20 万）；底图其余 311 格 dirt 由 `home_paths`（每格 800）覆盖。引擎若让 village_road 铺全部 dirt 会变成 150 万，请限制到 `MAIN_ROAD`。
- `street_lights` linear 每格 1200，max 50 → 共 6 万；`canal` 每格 1500，max 40。
- `once` 里的 `students/residents` 是对 `state.students/residents` 的增量；`levee` 的 once 带 `setFlags: ['levee_done']`，灾害事件可据此减损。
- `monthly` 里有小数（如 `trust: 0.15`），请按浮点累计，最终展示再取整。
- 产业 `income` 为每月集体收入，已含大棚 3000/月、冷库 7500/月、加工厂 14000/月等。`orchard` 引擎可自行加「三年后才挂果」。
- 投资商：`gray.kickback/slip` 是数据，文案没有写手法。`plot` 是示意地块（`needLandMu` 与格数不成比例）。`akai_cold` 与 `kiln_reuse` 共用旧窑厂，引擎可互斥处理。
- 户的 `relations` 键既可能是户 id 也可能是人物 id（chensangong、laohei 等），需要时两边都要查。
- `FamilyDef.zone` 与 `zoneAt(home.x+1, home.y+1)` 一致（测试已校验）。

## 未做 / 风险
- 事件文本里若引用户主名，请用 FAMILIES 里的 `name`，不要自己写（如「李老师」户主是李明远）。
- 没有检查人物 look 的调色序号是否与 A 线调色板对得上：我按 0..5 填的，A 线若调色板少于 6 种请取模。
- 地图草图、坐标均由代码生成，改 `map.ts` 后以代码为准。
