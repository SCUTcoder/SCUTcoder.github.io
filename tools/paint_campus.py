"""Build the pixel campus and depth-sorted scenery. Python 3 + Pillow.
Pass the full Fusion Pixel 12px SC .ttf, then Ma Shan Zheng .ttf (inscription)."""
from pathlib import Path
import sys, random as R, math as M, json
from PIL import Image,ImageDraw,ImageFont
out=Path(__file__).resolve().parents[1]/'afterschool'
r=R.randint; pick=R.choice
R.seed(911)
font=ImageFont.truetype(sys.argv[1],12)
brush=ImageFont.truetype(sys.argv[2],15)
W,H=2120,1024
world=Image.new('RGB',(W,H),'#9cca65'); layers={};objects=[];walls=[];lights=[]
def use(image):
 global im,d
 im=image;d=ImageDraw.Draw(im);d.fontmode='1'
use(world)
def b(x,y,w,h,c):
 if w>0 and h>0:d.rectangle((x,y,x+w-1,y+h-1),c)
def line(x,y,u,v,c,w=1):d.line((x,y,u,v),c,w)
def oval(x,y,w,h,c):d.ellipse((x-w,y-h,x+w,y+h),c)
def poly(points,c):d.polygon(points,c)
def text(x,y,t,c='#fff6ce',f=font):d.text((x,y),t,c,font=f,anchor='mm')
def wall(x,y,w,h):walls.append([x,y,w,h])
def begin(key,w,h):
 layers[key]=Image.new('RGBA',(w,h));use(layers[key])
def finish():use(world)
def sprite(key,x,y,w=0,h=0):
 objects.append([key,x,y]);
 if w:wall(x-w//2,y-h,w,h)
def shade(x,y,w,h):
 mask=Image.new('L',(w*2+1,h*2+1));ImageDraw.Draw(mask).ellipse((0,0,2*w,2*h),90)
 im.paste('#425672',(x-w,y-h,x+w+1,y+h+1),mask)
ink='#2b4152'; umber='#794240'; warm='#ffebad'
# Textured school paths, dry grass, the sunlit edge of every tile.
for i in range(38000):
 x=r(0,W);y=r(185,H);c=pick(['#88bc56','#c0d965','#add458','#73b461']);b(x,y,r(1,5),r(1,2),c)
 if i%12==0:
  b(x,y-2,1,3,'#6ba551');b(x+2,y-1,1,2,'#6ba551');b(x+1,y,1,2,'#e4e979')
 if i%49==0: b(x,y,2,2,pick(['#fff0bf','#fff9da','#ffd061']))
def pavement(x,y,w,h,stone=False):
 b(x-3,y-3,w+6,h+7,'#74905c');b(x-2,y-2,w+4,h+4,'#fff3c8');b(x,y,w,h,'#cfad89')
 pal=['#edd3aa','#e9c99e','#f3daae','#f0d3a8','#efd1a5'] if not stone else ['#eec58e','#efb986','#f7c991','#efc08f']
 for j in range(y,y+h,12):
  for i in range(x-12*((j//12)%2),x+w,24):
   a=max(i,x);z=min(i+23,x+w);v=min(y+h-j,11)
   b(a,j,z-a,v,pick(pal));b(a,j,z-a,1,'#fce0b0');b(a+r(0,max(0,z-a-3)),j+min(v-1,r(2,7)),2,1,pick(pal))
def stripe(x,y,w,h):
 b(x,y,w,h,'#ac8a78');b(x,y,w-1,h-1,'#bb9a82')
pavement(8,422,2100,69);pavement(1350,184,732,224);pavement(1348,360,735,166)
pavement(940,184,69,801);pavement(530,185,395,196);pavement(559,355,64,122);pavement(999,367,379,45)
pavement(1380,493,396,320);pavement(1794,440,268,478);pavement(1350,782,555,48);pavement(786,757,606,51);pavement(1157,491,76,278)
pavement(624,490,70,473);pavement(91,930,1900,47);pavement(1030,683,327,85);pavement(392,370,65,80)
for xx in [1359,1563,1761,1973]:stripe(xx,197,4,214)
for yy in [219,303,391]:stripe(1351,yy,730,3)
for i in range(0,W,10):b(i,456,5,1,'#fff1c4')
# Sky painted on its own pixel grid. Layered cumulus and distant Xili hills.
for y in range(160):
 f=min(1,y/94); c=tuple(round(a+(z-a)*f) for a,z in zip((61,158,222),(192,237,234)));b(0,y,W,1,c)
for i in range(30):
 x=i*79+r(-30,30);y=r(15,87);s=r(7,22)
 for j in range(9):
  a=x+r(-46,44);h=int(s*(1-abs(x-a)/67));oval(a,y-h//2,h+5,h,'#b0e5ef');oval(a-1,y-h//2-2,h+3,h-1,'#fff9d8');b(a-h,y,h*2,4,'#d7f3ee')
 b(x-54,y+3,112,2,'#dcf6f4');b(x-19,y+7,55,1,'#e8f4e1')
for y0,c in [(103,'#76baba'),(125,'#519fa1'),(138,'#41857d')]:
 for x in range(0,W,2):
  y=y0+round(12*M.sin(x/57)+5*M.cos(x/12)+8*M.sin(x/33))+r(-2,2);b(x,y,2,192-y,c)
for i in range(190):
 x=r(0,W);y=r(93,153);w=r(8,21);b(x,y,w,187-y,'#78a5b1');b(x,y,w//2,187-y,'#add4d3');b(x+3,y-4,3,5,'#9bbec1')
 for j in range(y+3,180,5):b(x+1,j,w-2,1,'#d0e1cf')
# Hand-tiled school facade. Each section has recessed glass, handrails and sun fins.
def glass(x,y,w,h):
 b(x,y,w,h,'#385166');b(x+1,y+1,w-2,h-2,pick(['#5598a9','#609aa8','#438499','#689fa8']))
 b(x+1,y+1,w-2,h//3,'#42617b');b(x+1,y+h-3,w-2,2,'#91caca')
 for i in range(2,w-4,7):
  b(x+i,y+1,1,h-2,'#ecddba');line(x+i+1,y+h-4,x+i+5,y+4,'#91c3c7')
 if r(0,4)==0:b(x+2,y+2,4,h-4,'#c7cfc1')
def building(x,y,w,n,name,k='school'):
 top=y-n*23-13; main=k=='school'; center=x+w//2
 if not main:shade(center,y+2,w//2+15,10)
 b(x-1,top-4,w+3,y-top+6,'#455466'); b(x,top,w,y-top,'#c27a5c');
 for row in range(n):
  yy=y-row*23-23;b(x,yy,w,22,'#565771');b(x,yy+5,w,17,'#93766b')
  for i in range(x+3,x+w-13,20):
   glass(i,yy+3,17,17);b(i-3,yy,3,22,'#e8b58d');b(i-3,yy,1,22,'#ffdfab');
   if row>0: lights.append([i+4,yy+6])
  if row:
   b(x,yy+12,w,1,'#ffedc1');b(x,yy+13,w,1,'#946963');b(x,yy+17,w,1,'#ceb195')
   for i in range(x,x+w,4):b(i,yy+14,1,6,'#ead9b3')
  b(x-2,yy+20,w+4,4,'#a56c5a');b(x-3,yy+19,w+6,3,'#fff1ce');b(x-3,yy+22,w+6,1,'#dca488')
 for i in range(x,x+w,60):
  b(i,top+4,5,y-top-4,'#b67864');b(i,top+4,3,y-top-4,'#ffe5af')
 b(x-2,top-2,w+4,13,'#f9d7a5');b(x-2,top+9,w+4,4,'#9b705f');b(x-5,top-5,w+10,5,'#fff4d3');b(x-5,top,w+10,2,'#d89169')
 for j in range(x+4,x+w-26,48):
  if abs(j-center)>61:
   b(j,top-10,21,5,'#b3baca');b(j,top-11,21,2,'#f5e5c7');b(j+4,top-8,7,2,'#638498')
 if main:
  for s in [-1,1]:
   xx=center+60 if s==1 else center-154
   b(xx-3,top+28,101,65,'#813f3c')
   for a in range(xx,xx+95,4):
    b(a,top+27,3,64,'#db5834');b(a,top+27,1,64,'#ff9a53');b(a+1,top+40,1,50,'#eb723c')
   for j in [center+s*56,center+s*43]:
    b(j-4,top-4,8,y-top+4,'#ad735d');b(j-4,top-3,5,y-top+3,'#fff5cf');b(j-3,top+7,3,11,'#e4bd90')
  b(center-43,top-4,87,26,'#a9ddeb');oval(center,top-2,43,8,'#95c2d0');oval(center,top,37,6,'#a7dae5');b(center-45,top+4,91,6,'#fff1ce');b(center-45,top+10,91,3,'#ddac7f');b(center-38,top+22,76,7,'#934f49');b(center-40,top+20,80,6,'#fff3d3')
  for dx in [-36,30]:
   b(center+dx,top+33,7,y-top-33,'#194d80');b(center+dx,top+33,5,y-top-33,'#149ad4');b(center+dx,top+33,2,y-top-33,'#4accf0')
  b(center-36,top+32,73,6,'#1664a2');b(center-36,top+30,73,4,'#26afe0')
  for dx in [0,168,-170]:
   j=center+dx; b(j-1,top-32,2,29,'#735f5e');b(j,top-32,1,29,'#ffefb3');oval(j,top-33,1,1,'#ffc85a')
   if dx==0:poly([(j+1,top-31),(j+11,top-33),(j+20,top-30),(j+26,top-31),(j+23,top-19),(j+14,top-19),(j+8,top-22),(j+1,top-20)],'#e73a30');b(j+4,top-29,3,3,'#ffde60')
   else:line(j,top-27,j+8,top-28,'#734e47');b(j+1,top-26,7,15,'#fa7950');b(j+4,top-24,1,9,'#ffe79e')
 else:
  c={'dorm':'#d96649','art':'#e47946','lib':'#237679','gym':'#357895'}[k]
  b(center-34,top-9,68,y-top+8,c);b(center-36,top-12,72,5,'#fff1c7');b(center-31,top+10,62,y-top-12,'#486679')
  for a in range(center-29,center+28,10):glass(a,top+11,9,y-top-18);b(a+9,top+10,1,y-top-18,'#ffebba')
  text(center,top+1,name)
 b(center-24,y-24,48,26,'#33405a');b(center-20,y-21,40,20,'#273851');glass(center-21,y-21,8,20);glass(center+13,y-21,8,20)
 b(center-31,y-30,62,9,'#c9815f');b(center-32,y-32,64,6,'#fff0bc');b(center-30,y-29,60,1,'#f5b77b');
 if main:
  b(center-20,y-43,40,13,'#20638b');text(center,y-37,name)
 for i in range(4):b(center-28-2*i,y+2*i,56+i*4,2,'#a47561');b(center-28-2*i,y+2*i,56+i*4,1,'#fff1ca')
 if y>200:wall(x-2,top-4,w+4,y-top+5)
building(524,192,400,4,'宿舍楼','dorm');building(1454,192,420,5,'教学楼');building(1900,192,190,4,'图书馆','lib');building(996,681,320,3,'体育馆','gym');building(1402,697,338,4,'艺术教育基地','art')
# Blue track, pool, basketball courts and garden.
def rounded(x,y,w,h,rad,c):d.rounded_rectangle((x,y,x+w,y+h),rad,c)
rounded(50,510,545,404,192,'#387696');rounded(52,511,541,401,190,'#418ed5')
for a in range(0,65,10):
 d.rounded_rectangle((56+a,515+a,590-a,909-a),188-a,outline='#bfe9ec')
rounded(123,582,400,260,122,'#78bf5d');
for x in range(192,453,20):b(x,594,10,230,'#83c758')
d.rectangle((188,594,458,826),outline='#eff4b3');line(323,594,323,826,'#eff4b3');d.ellipse((283,670,363,750),outline='#eff4b3');
for x in [188,418]:d.rectangle((x,647,x+40,773),outline='#eff4b3')
for j in range(6):text(342,519+j*10,str(j+1));b(354,515+j*10,2,10,'#fffced')
for j in range(3):
 x=64+156*j; y=199;b(x-2,y-2,151,212,'#427d64');b(x,y,147,208,'#e68d64');b(x+5,y+4,137,200,'#d66f56');
 d.rectangle((x+6,y+6,x+140,y+202),outline=warm);b(x+6,y+104,135,1,warm);d.ellipse((x+53,y+84,x+93,y+124),outline=warm)
 for yy in [y+6,y+160]:
  b(x+49,yy,48,42,'#3e9d9b');d.rectangle((x+49,yy,x+97,yy+42),outline=warm);d.ellipse((x+49,yy+(-24 if yy>300 else 18),x+97,yy+(24 if yy>300 else 66)),outline=warm)
  d.arc((x+16,yy-50 if yy<300 else yy-20,x+130,yy+63 if yy<300 else yy+94),0 if yy<300 else 180,180 if yy<300 else 360,fill=warm)
for j in range(3):
 xx=137+j*156;b(xx-2,170,5,43,ink);b(xx-16,170,33,21,ink);b(xx-15,171,31,19,'#fff9d1');d.rectangle((xx-7,178,xx+7,188),outline='#e35537');oval(xx,190,8,2,'#a93c33');oval(xx,189,7,1,'#ff704c')
 for i in range(-6,7,3):line(xx+i,191,xx+i//2,199,'#f9f0c1')
 wall(xx-3,198,6,16)
b(717,569,209,340,'#f5e7c5');b(721,573,201,332,'#6287a1');b(724,576,195,326,'#30b6cd');wall(721,573,201,332)
for i in range(1300):b(r(726,910),r(577,897),r(1,7),1,pick(['#78e5e5','#2da7cc','#51cfe5']))
for x in range(731,918,26):
 for j in range(576,901,4):b(x,j,2,4,'#f2dd8d' if j%16 else '#df704d')
 b(x+5,564,15,7,'#46659e');b(x+5,562,15,6,'#dff3ff')
for delta,c in [(6,'#697b50'),(3,'#ecd19a'),(0,'#316e78'),(-6,'#419b9b'),(-13,'#51b9ac')]:oval(1160,272,109+delta,64+delta,c)
for i in range(115):
 x=r(-93,93);y=r(-40,40);b(1160+x,272+y,r(3,10),1,'#94dbbd');
 if i%4==0:
  oval(1160+x,272+y,6,3,'#43845b');oval(1159+x,271+y,5,2,'#a1d45d');
  if i%12==0:oval(1159+x,269+y,2,2,'#ffad9b')
for dx in range(-106,106,4):
 a=int(65*M.sqrt(1-(dx/110)**2));wall(1158+dx,272-a,4,2*a)
# Foliage uses a five-step ramp and irregular clusters with leaf-scale highlights.
palettes=[['#174e4a','#236752','#34874d','#64a63d','#97c638','#cdde53'],['#1b504d','#246857','#318b5a','#52ab52','#90c942','#c5e75c'],['#17514e','#20665e','#22846a','#41a659','#78c454','#bbe86c'],['#3c4d4c','#80444a','#bb5143','#ea6c36','#ff9a39','#ffcf59']]
def tuft(x,y,sz,k,p):
 oval(x,y,sz,max(2,sz*3//5),p[k]);
 for i in range(19):
  u=x+r(-sz,sz);v=y+r(-sz//3,sz//2);a=r(1,max(2,sz//3));oval(u,v,a,max(1,a*2//3),p[k]);
  if k<5 and i%2:b(u-a,v-a//2,r(2,4),1,p[k+1]);b(u,v-a//2-1,1,1,p[k+1])
for j in range(16):
 p=palettes[3 if j>=13 else j%3];s=r(31,48);h=s*2+r(12,35);cx=s+10;begin('tree'+str(j),cx*2,h+1)
 for i in range(12):
  dx=r(-int(s*.77),int(s*.77)); yy=r(24,h//2);line(cx,h-13,cx+dx,yy,'#493c44',4);line(cx-1,h-11,cx+dx-1,yy,'#93583d',2)
 poly([(cx-12,h),(cx-6,h-5),(cx-4,h//2),(cx+5,h//2),(cx+4,h-9),(cx+10,h)],'#443b43');poly([(cx-9,h-1),(cx-5,h-6),(cx-4,h//2),(cx+1,h//2),(cx-2,h-5)],'#995d40');line(cx-3,h-20,cx-5,h-4,'#d2864d',2)
 for k in range(5):
  for i in range(28-k*3):
   a=R.random()*M.tau;t=M.sqrt(R.random());u=cx+int((s-5-k)*M.sin(a)*t)-k;v=int(s*(.99-.105*k)+s*.65*M.cos(a)*t)+9;tuft(u,v,r(5,12) if k<3 else r(4,8),k,p)
 for i in range(110):
  x=r(3,cx*2-4);y=r(5,s+22)
  if im.getpixel((x,y))[3] and r(0,1):b(x,y,3,1,p[4]);b(x+1,y-1,2,1,p[5])
 finish()
def tree(x,y,j=None):
 if j==None:j=r(0,12)
 if y>194:
  shade(x+12,y,36,10);shade(x+24,y+3,31,9)
  for i in range(38):b(x+r(7,60),y+r(-8,10),r(1,5),1,'#ae956e' if 1348<x<2080 else '#719946')
 sprite('tree'+str(j),x,y,12 if y>194 else 0,7)
def hedge(x,y,w,flowers=False):
 key='hedge'+str(len(layers));begin(key,w,24);p=pick(palettes[:3]);b(2,12,w-4,12,p[0]);
 for i in range(5,w-3,4):tuft(i,r(11,16),5,2,p);tuft(i,r(7,11),4,3,p)
 if flowers:
  for i in range(4,w-4,3):
   cy=r(7,17);c=pick(['#ff5360','#ffd858','#ff7350','#fffcba']);b(i,cy,3,2,c);b(i+1,cy-1,1,4,c);b(i+1,cy,1,1,'#fff7b6')
 finish();shade(x+w//2,y,w//2+4,4);sprite(key,x+w//2,y,w-4,10)
for x,y in [(i,188) for i in [12,39,68,191,345,374,490,517,930,957,1010,1050,1090,1132,1189,1244,1304,1350,1400,1442,1896,2094]]:tree(x,y)
for x in [1444,1513,1817,1884]:tree(x,230)
for x in [1394,1485,1849,1927]:tree(x,342)
for x in [1455,1525,1805,1877,1957,2027]:tree(x,410)
for x in [1420,1503,1780,1866,1980]:hedge(x,236,78,True)
for x in [1406,1477,1795,1870,1952]:hedge(x,348,69,True)
for x in [1390,1485,1776,1873,1970]:hedge(x,411,92)
for x in range(24,2110,42):
 tree(x,1016);tree(x+r(-9,9),991)
for y in range(240,988,42):
 if not 411<y<499:tree(20,y);tree(2106,y)
for x in [510,668,825,928,1018,1274,1332]:
 for y in [250,335,407]:tree(x,y)
for x in range(90,1720,48):
 if 580<x<720 or 922<x<1016 or 1117<x<1228:continue
 tree(x,536);hedge(x-22,538,45,r(0,1))
for x in [738,876,1146,1288,1432,1530,1650,1753,1842,2029]:tree(x,905)
for x in [1076,1382,1748,1830,2028]:tree(x,755,13 if x==1748 else None)
for x in [590,780,1212,1276,1335,1413,1542,1750,2056]:tree(x,320 if x<900 else 859)
for x in [80,176,282,520,661,751,842,897,1094,1257]:hedge(x,417,51,True)
for x in [1057,1253,1361,1489,1587,1703,1915]:hedge(x,892,92,True)
# The six characters on the three truths stone are rasterized from the existing calligraphy.
begin('stone',122,42);oval(60,36,60,5,'#5b7752');oval(59,35,56,4,'#91a83b')
poly([(3,35),(6,19),(16,11),(40,4),(75,1),(98,3),(109,11),(118,32),(108,36),(17,37)],'#854e39');poly([(4,32),(7,19),(18,11),(42,4),(75,2),(97,3),(109,12),(115,30),(73,32),(34,35)],'#dd873f');poly([(7,19),(17,12),(43,4),(80,2),(97,4),(103,10),(84,7),(66,11),(40,9),(23,17),(12,28)],'#ffcd75');poly([(6,32),(26,14),(46,10),(68,13),(92,7),(110,30),(35,32)],'#efa64e')
for i in range(130):
 x=r(12,107);y=r(6 if 42<x<87 else 16,32);b(x,y,r(1,3),1,pick(['#e49043','#f9bb61','#ca7941']))
text(60,21,'真实 扎实 朴实','#ffda82',brush);text(60,20,'真实 扎实 朴实','#a62b24',brush)
for i in range(22):b(r(12,107),r(36,39),2,1,'#d4db51')
finish();shade(1671,241,65,8);sprite('stone',1664,242,109,13)
# Props are separate from paths so the player can walk behind them.
begin('bench',42,21)
for i in [4,35]:b(i,3,3,18,ink)
for j in [1,6,11,14]:
 b(0,j,42,4,umber);b(1,j,40,2,'#ed9050');b(1,j,40,1,'#ffd07d');b(4,j+1,1,1,ink);b(36,j+1,1,1,ink)
finish()
begin('lamp',15,58);b(4,50,7,8,'#254152');b(6,14,3,39,'#2a3949');b(6,14,1,39,'#6b8996');b(2,5,11,13,ink);b(3,6,9,9,'#fabb6c');b(4,6,6,8,'#fffdd4');b(7,6,1,10,'#624e42');b(0,4,15,2,ink);b(2,2,11,2,ink);b(6,0,3,2,ink);finish()
begin('soda',30,46);b(0,0,30,45,'#633a41');b(1,1,28,42,'#ca3935');b(3,3,22,23,ink)
for j in range(3):
 b(4,4+j*7,20,6,'#c5f9ed')
 for i in range(5):b(5+i*4,5+j*7,3,5,pick(['#3387ab','#ee543c','#dba844']))
b(6,35,17,5,ink);b(21,28,5,3,'#fecc4b');b(3,28,10,1,'#fff292');b(26,2,2,25,'#ff8a61');finish()
begin('box',20,32);b(4,20,12,12,ink);b(6,20,8,11,'#108284');b(1,1,18,22,ink);b(2,2,16,19,'#149777');b(4,0,12,3,'#186256');b(0,3,20,2,'#1e6258');b(3,5,14,1,'#c5dd7a');b(4,8,12,3,ink);b(6,14,8,5,'#ffebb7');line(6,14,10,17,'#b27942');line(13,14,10,17,'#b27942');finish()
for key,places,w,h in [('lamp',[(1567,245),(1762,245),(1512,378),(1819,378),(2016,357),(965,346),(964,671),(667,715),(600,553),(1072,385),(1397,608),(1764,703),(2032,827),(508,396),(459,505),(1333,493),(993,522),(720,330)],7,6),('bench',[(1532,336),(1793,336),(1413,280),(1937,287),(1035,323),(1282,321),(1174,370),(881,369),(719,283),(580,579),(107,528),(1687,760),(1893,876),(745,935),(568,366)],40,10),('soda',[(1854,277),(902,244),(607,596),(1130,707),(2033,246)],28,13),('box',[(1716,292)],17,8)]:
 for x,y in places:shade(x+5,y,w//2+7,5);sprite(key,x,y,w,h)
for i,(title,x,y) in enumerate([('← 操场',1566,302),('图书馆 →',1785,268),('← 园中园',1440,310),('← 球场',962,423),('宿舍楼 ↑',654,405),('游泳池 ↓',864,498),('艺术楼 →',1362,722),('东门 →',1973,433)]):
 key='sign'+str(i);begin(key,60,33);b(26,12,7,21,umber);b(27,12,3,20,'#d58a48');b(0,0,60,20,umber);b(1,1,58,17,'#ffd183');b(2,2,56,15,'#925031');text(30,9,title);finish();shade(x+7,y,12,3);sprite(key,x,y,7,6)
# East gate, blue awning, bicycle stands and a school name tablet.
begin('gate',122,74)
for i in [2,102]:b(i,7,18,67,ink);b(i+1,9,15,64,'#e6aa77');b(i+2,11,9,60,'#ffe2a4');b(i-1,65,21,9,'#9a6250')
b(0,1,122,20,ink);b(0,0,122,3,'#ffe4ae');b(1,3,120,16,'#237885');text(61,11,'深圳市第二高级中学');finish();sprite('gate',2013,682);wall(1954,668,18,14);wall(2054,668,18,14)
begin('bike',35,24)
for x in [7,27]:
 d.ellipse((x-7,8,x+7,22),outline=ink,width=2);line(x-3,15,x+3,15,'#fdf3d4')
for x,y,u,v in [(7,15,14,6),(14,6,18,15),(7,15,18,15),(18,15,25,6),(25,6,14,6),(27,15,24,2)]:line(x,y,u,v,'#386194',2)
b(10,3,7,2,ink);b(19,1,7,2,ink);finish()
for x in [1368,1391,1414,1770,1795,1818,1841,1864,1887]:shade(x,476,19,3);sprite('bike',x,476,28,7)
# Stamp atlas packed in rows. Map preview doubles as a practical navigation surface.
positions={};x=y=height=0
atlas=Image.new('RGBA',(1024,1024))
for k,g in sorted(layers.items(),key=lambda kv:-kv[1].height):
 if x+g.width>1024:y+=height+1;x=height=0
 atlas.paste(g,(x,y));positions[k]=[x,y,*g.size];x+=g.width+1;height=max(height,g.height)
assert y+height<=1024
atlas.crop((0,0,1024,y+height)).save(out/'props.png',optimize=True)
world.save(out/'campus.png',optimize=True)
preview=world.copy()
for k,x,y in sorted(objects,key=lambda o:o[2]):
 g=layers[k];preview.paste(g,(x-g.width//2,y-g.height),g)
preview.resize((848,410),Image.Resampling.LANCZOS).save(out/'map.webp',quality=90)
(out/'layout.js').write_text('/* Generated by tools/paint_campus.py */\nconst campus = '+json.dumps(dict(w=W,h=H,props=positions,objects=objects,walls=walls,lights=lights),separators=(',',':'))+';\n')
# Classroom inset, drawn at the same scale as the outdoors.
room=Image.new('RGB',(408,306),'#344057');use(room)
for y in range(100,306,10):
 for x in range(-20 if y%20 else 0,409,40):
  b(x,y,39,9,pick(['#ce9560','#dfac72','#d79e62']));b(x+1,y,38,1,'#f4c281')
b(0,0,408,98,'#ffedbe');b(0,69,408,29,'#93bfac');b(0,93,408,7,'#44636b');b(5,6,398,3,'#c59270')
for x in [14,70,302,358]:
 b(x-3,18,42,65,'#744a41');b(x,20,36,60,'#85d4eb');b(x,50,36,29,'#568c5b')
 for i in range(24):oval(x+r(1,32),r(48,72),r(3,7),r(3,8),pick(palettes[1][2:]))
 b(x+16,19,3,61,warm);b(x,40,36,3,warm);b(x-6,79,49,5,'#fff8df');b(x-5,16,8,60,'#61b4ae');b(x-2,17,2,57,'#97e0cb')
for x in [130,207]:b(x,25,78,55,umber);b(x+2,27,74,51,'#26605d')
text(206,14,'深圳市第二高级中学','#923b37');text(208,43,'放 学 后 ， 老 地 方 见 ！');text(200,63,'六月  /  值日生：全班','#d2df9a');b(132,76,24,2,'#f9f2d1')
for x,y,w in [(161,101,88)]+[(x,y,40) for x in [33,86,163,216,292,345] for y in [146,192,238]]:
 for i in [x+3,x+w-7]:b(i,y+3,4,18,'#505264');b(i,y+9,1,10,'#8dc1b2')
 b(x,y+4,w,12,'#844639');b(x+1,y+4,w-2,10,'#b56039');b(x-1,y-2,w+2,11,'#874639');b(x,y-1,w,8,'#f3b866');b(x,y-2,w,2,warm)
 if r(0,3):b(x+4,y-2,13,8,'#b47555');b(x+4,y-3,13,8,'#fff5d9');b(x+10,y-3,1,8,'#cdcebb');b(x+5,y-2,4,1,'#a9c3c5')
 if y!=101:
  b(x+10,y+14,21,9,umber);b(x+11,y+14,19,5,'#eb9844');b(x+10,y+11,21,4,'#9b5441');b(x+10,y+10,21,3,'#ffc072')
for x in [0,400]:b(x,0,8,306,ink)
b(0,300,408,6,ink);b(177,300,54,6,'#e8bd76');text(204,288,'↓ 出门','#54332e');room.save(out/'room.png')
# Tiny two-tone enamel icons for the HUD and the graduation book.
navy='#26344c';gold='#ffae35';white='#fff7d4';red='#ea503d';aqua='#63c7be'
for name in ['badge','album','map','menu','music','mute','sun','moon','camera','ball','note','cat','shoe','paper']:
 img=Image.new('RGBA',(20,20));use(img)
 if name in ('badge','album'):
  b(3,2,14,17,navy);b(2,3,16,14,navy);b(4,3,12,14,'#bc4339');b(6,3,10,11,'#fa6740');b(4,15,12,2,white);b(6,4,1,10,'#ffb56a');b(9,6,5,4,white);b(10,7,3,1,'#a4744f');b(11,15,3,4,gold)
 elif name=='map':
  poly([(0,5),(7,2),(13,4),(19,2),(19,15),(13,18),(7,16),(0,18)],navy);poly([(2,6),(7,4),(12,6),(17,4),(17,14),(12,16),(7,14),(2,16)],'#95c970');b(7,5,1,10,'#57815a');b(12,5,1,11,'#57815a');line(2,13,15,8,white,2);oval(13,5,4,4,navy);oval(13,5,3,3,red);b(12,4,3,2,white);poly([(10,7),(16,7),(13,11)],red)
 elif name=='menu':
  for j in [4,9,14]:b(3,j,14,3,navy);b(4,j,11,1,'#684647')
 elif name in ('music','mute','note'):
  poly([(6,13),(6,4),(16,2),(16,14),(14,14),(14,6),(8,7),(8,15)],navy);oval(5,15,3,2,navy);oval(13,13,3,2,navy);b(4,14,2,1,'#819294');b(12,12,2,1,'#819294')
  if name=='mute':line(2,2,18,18,white,3);line(2,1,18,17,red,2)
 elif name=='sun':
  for j in range(8):
   x=round(M.sin(j*M.pi/4)*8);y=round(M.cos(j*M.pi/4)*8);b(9+x,9+y,2,2,'#d96717')
  oval(10,10,6,6,'#d76520');oval(10,10,4,4,'#ffc734');b(8,7,3,2,white)
 elif name=='moon':oval(10,10,8,8,navy);oval(9,10,6,6,gold);oval(13,6,6,6,navy);b(14,5,2,2,white)
 elif name=='camera':b(1,6,18,11,navy);b(5,4,9,3,navy);b(2,7,16,6,aqua);oval(10,11,5,5,navy);oval(10,11,3,3,'#449ad2');b(9,9,2,2,white);b(15,7,2,2,red)
 elif name=='ball':oval(10,10,9,9,navy);oval(10,10,8,8,'#ee7c37');line(4,4,16,16,navy);line(16,4,4,16,navy);d.arc((4,-4,22,11),70,170,fill=navy);d.arc((-3,9,15,25),240,350,fill=navy)
 elif name=='cat':poly([(2,16),(1,3),(7,7),(13,7),(18,2),(18,16),(14,18),(6,18)],navy);poly([(3,15),(3,6),(6,9),(14,9),(17,5),(17,15),(14,17),(6,17)],gold);b(5,11,2,3,navy);b(13,11,2,3,navy);b(8,14,4,2,white)
 elif name=='shoe':poly([(1,4),(5,6),(9,4),(13,10),(18,12),(18,17),(2,17)],navy);poly([(3,7),(9,6),(12,11),(16,12),(16,14),(3,14)],'#2586c0');b(3,14,14,2,white);b(9,9,2,1,white);b(10,11,3,1,white)
 elif name=='paper':b(3,2,14,17,navy);b(4,3,12,15,white);b(6,5,8,2,red);b(6,9,8,1,navy);b(6,12,7,1,navy);b(6,15,4,1,navy)
 img.save(out/(name+'.png'))
