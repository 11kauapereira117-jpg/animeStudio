import numpy as np,sys
from PIL import Image
r=np.memmap(sys.argv[1],np.uint8,'r').reshape(-1,1920,1080,3); c=int(sys.argv[3]); w=int(sys.argv[4]); i0,i1=(map(int,sys.argv[5].split(':')) if len(sys.argv)>5 else (0,len(r)))
r=r[i0:i1]; h=w*16//9; s=Image.new('RGB',(c*w,-(-len(r)//c)*h))
for i,f in enumerate(r): s.paste(Image.fromarray(f).resize((w,h),3),(i%c*w,i//c*h))
s.save(sys.argv[2],quality=88)
