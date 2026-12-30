#!/bin/bash
# junta imagem e som e confere o arquivo
cd "$(dirname "$0")/.."; mkdir -p entrega
ffmpeg -y -v error -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i out/f.raw -i out/mix.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset veryfast -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -t 17 -movflags +faststart entrega/piloto_17s.mp4
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration -of compact entrega/piloto_17s.mp4; ls -la entrega
python3 - <<'P'
import subprocess,numpy as np
from PIL import Image
b=subprocess.run("ffmpeg -v error -i entrega/piloto_17s.mp4 -vf scale=270:480 -f rawvideo -pix_fmt rgb24 -".split(),capture_output=True).stdout
r=np.frombuffer(b,np.uint8).reshape(-1,480,270,3); d=np.array([np.abs(r[i+1].astype(np.int16)-r[i]).mean() for i in range(len(r)-1)])
print(len(r),'quadros; menor diferenca entre vizinhos',d.min().round(3),'parados(<0.15):',(np.where(d<.15)[0]+1).tolist(),'brilho min',min(x.mean() for x in r).round(1))
print('trocas bruscas',[round((i+1)/30,2) for i in np.where(d>25)[0]])
S=Image.new('RGB',(12*225,5*400))
for k in range(60): S.paste(Image.fromarray(r[int((k+.5)*len(r)/60)]).resize((225,400)),(k%12*225,k//12*400))
S.save('out/f.jpg',quality=90)
f=np.memmap('out/f.raw',np.uint8,'r').reshape(-1,1920,1080,3); S=Image.new('RGB',(5*540,960))
for k,i in enumerate([33,80,151,392,490]): S.paste(Image.fromarray(f[i]).resize((540,960),1),(k*540,0))
S.save('out/g.jpg',quality=90)
P
