export const currencies=[['CNY','人民币 RMB'],['USD','美元 USD'],['BYN','白俄罗斯卢布 BYN']];
export const carBrands=['丰田','本田','日产','马自达','三菱','斯巴鲁','铃木','雷克萨斯','英菲尼迪','讴歌','宝马','奔驰','奥迪','大众','保时捷','斯柯达','沃尔沃','路虎','捷豹','标致','雪铁龙','雷诺','欧宝','菲亚特','福特','雪佛兰','别克','凯迪拉克','吉普','道奇','现代','起亚','捷尼赛思','吉利','领克','极氪','比亚迪','奇瑞','长城','哈弗','坦克','长安','红旗','一汽','东风','五菱','宝骏','荣威','名爵','广汽传祺','埃安','理想','蔚来','小鹏','特斯拉','LADA','GAZ','UAZ','其他品牌'];
export function currencyCode(value){const code=value==='RMB'?'CNY':value||'CNY';if(!currencies.some(([c])=>c===code))throw Error('仅支持人民币、美元、白俄罗斯卢布');return code}
const categories=[
 ['灯具照明',/大灯|尾灯|雾灯|车灯|转向灯|刹车灯|灯泡|headlight|tail\s*light|lamp|фара|фонарь|лампа/i],
 ['保养件',/滤芯|滤清|机滤|空滤|火花塞|机油(?!泵|压力)|air\s*filter|oil\s*filter|fuel\s*filter|spark\s*plug|фильтр|свеч/i],
 ['刹车系统',/刹车|制动|手刹|brake|тормоз|колод/i],
 ['底盘件',/减震|避震|悬挂|摆臂|控制臂|球头|衬套|拉杆|转向|轮毂|轴承|shock|strut|suspension|control\s*arm|bearing|амортиз|подвес|рычаг|подшипник/i],
 ['变速传动',/变速|离合|传动|半轴|分动|clutch|gearbox|transmission|drive\s*shaft|сцеплен|коробк|привод/i],
 ['灯具照明',/大灯|尾灯|雾灯|车灯|转向灯|灯泡|headlight|tail\s*light|lamp|фара|фонарь|лампа/i],
 ['空调冷却',/空调|压缩机|冷凝器|蒸发器|散热器|水箱|风扇|冷却|暖风|radiator|compressor|condenser|cooling|кондиционер|радиатор|компрессор/i],
 ['电气件',/传感器|发电机|起动机|启动机|电瓶|电池|继电器|保险丝|线束|点火线圈|sensor|alternator|starter|battery|датчик|генератор|стартер|аккумулятор/i],
 ['发动机件',/发动机|缸垫|缸盖|活塞|曲轴|凸轮|气门|正时|皮带|水泵|油泵|涡轮|节气门|进气|排气|engine|piston|crankshaft|timing|water\s*pump|oil\s*pump|turbo|двигател|порш|помпа|насос/i],
 ['车身件',/保险杠|翼子板|叶子板|车门|机盖|引擎盖|后备箱|后视镜|玻璃|雨刮|门把|座椅|bumper|fender|door|mirror|windshield|wiper|бампер|крыло|двер|зеркал|стекл/i]
];
export function classifyPart(name){return categories.find(([,test])=>test.test(String(name||'')))?.[0]||'其他配件'}
export function convertedMinor(amount,currency='CNY',rates={CNY:1},quantity=1){const code=currencyCode(currency),rate=code==='CNY'?1:rates?.[code];if(!Number.isFinite(amount)||amount<0||!Number.isInteger(quantity)||quantity<1)throw Error('金额或数量有误');if(!Number.isFinite(rate)||rate<=0)throw Error('请填写 '+code+' 折算人民币汇率');const amountMinor=Math.round(amount*100),scaledRate=Math.round(rate*1000000);if(!Number.isSafeInteger(amountMinor)||!Number.isSafeInteger(scaledRate)||scaledRate<=0)throw Error('金额或汇率超出范围');const result=(BigInt(amountMinor)*BigInt(quantity)*BigInt(scaledRate)+500000n)/1000000n;if(result>BigInt(Number.MAX_SAFE_INTEGER))throw Error('折算金额超出安全范围');return Number(result)}
export function calculateOrder(o){const rates=o.exchangeRates||{CNY:1};let goods=0,cost=0;for(const i of o.items){goods+=convertedMinor(i.price,i.priceCurrency,rates,i.qty);cost+=convertedMinor(i.cost,i.costCurrency,rates,i.qty)}const freight=convertedMinor(o.freight,o.freightCurrency,rates),shipping=convertedMinor(o.shipping,o.shippingCurrency,rates),received=convertedMinor(o.prepay,o.prepayCurrency,rates)+convertedMinor(o.paidLater||0,o.paidLaterCurrency,rates);const amount=goods+freight,totalCost=cost+shipping;if(![goods,cost,received,amount,totalCost].every(Number.isSafeInteger))throw Error('折算金额超出安全范围');return{goods:goods/100,cost:cost/100,amount:amount/100,totalCost:totalCost/100,profit:(amount-totalCost)/100,logProfit:(freight-shipping)/100,balance:(amount-received)/100,received:received/100}}
