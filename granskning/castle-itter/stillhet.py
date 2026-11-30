import sys, subprocess, numpy as np
f=sys.argv[1]; W,H=90,160; fps=10
raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'fps={fps},scale={W}:{H},format=gray','-f','rawvideo','-'],capture_output=True).stdout
a=np.frombuffer(raw,np.uint8).reshape(-1,H,W).astype(np.int16)
d=np.abs(np.diff(a,axis=0))
# fraction of pixels changing by >12 per 0.1 s step
m=(d>12).mean(axis=(1,2))
n=len(m)//fps
per=[float(np.median(m[i*fps:(i+1)*fps])) for i in range(n)]
still=[i for i,v in enumerate(per) if v<0.01]
print(f.split("/")[-1], "still s:",len(still),"of",n,"=",round(100*len(still)/n),"%", still)
