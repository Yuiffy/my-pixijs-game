"""Render original instrumental and ambience loops for the single-file game.
From the repository root, run python toy/extra-seat/echo/score/compose.py.
Requires numpy, scipy, soundfile and ffmpeg. Pass one or more track IDs to
rebuild just those tracks. No network access, samples or audio devices.
"""
from pathlib import Path
import sys
import subprocess
import numpy as np
import soundfile as sf
from scipy import signal as sig

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'music'
OUT.mkdir(exist_ok=True)
SR = 32000
TAU = np.pi*2
rng = np.random.default_rng(1095)
tuning = lambda n: 440*2**((n-69)/12)
times = lambda duration: np.arange(round(SR*duration))/SR
def limited(x, low, high, order=2):
    return sig.sosfilt(sig.butter(order, [low,high], btype='band',fs=SR,output='sos'),x)
def colored(t, lo, hi):
    n = limited(rng.normal(size=len(t)),lo,hi)
    return n / max(0.0001,np.std(n))
def env(t, a, d, r=.24):
    return np.minimum(t/a,1) * np.exp(-t/d) * np.minimum((t[-1]-t)/r,1)

class Song:
    def __init__(self,bpm,bars):
        self.beat=60/bpm
        self.n=int(np.round(SR*self.beat*4*bars))
        self.bus=np.zeros((2,self.n))
    def add(self,when,sample,gain=1,pan=0):
        start=round(when*self.beat*SR)%self.n
        for i in range(0, len(sample), self.n):
            buf=sample[i:i+self.n]
            mono=np.stack([buf*np.sqrt((1-pan)*.5),buf*np.sqrt((1+pan)*.5)])*gain
            cut=min(len(buf),self.n-start)
            self.bus[:,start:start+cut]+=mono[:,:cut]
            if cut<len(buf):
                self.bus[:,:len(buf)-cut]+=mono[:,cut:]
    def note(self,when,note,size,style="felt",gain=1,pan=0):
        """An inharmonic resonator bank with a separate excitation model per material."""
        sustain=size*self.beat
        f=tuning(note)
        tail={"felt":1.7,"silk":.62,"bowl":1.92,"pizz":.16,"metal":.88,"wire":.29}[style]
        t=times(sustain+tail)
        a={"felt":.012,"silk":.003,"bowl":.007,"pizz":.006,"metal":.0016,"wire":.008}[style]
        d={"felt":2.5,"silk":.69,"bowl":1.47,"pizz":.29,"metal":.33,"wire":.14}[style]
        weight={"felt":1.79,"silk":1.14,"bowl":1.24,"pizz":1.15,"metal":1.16,"wire":.82}[style]
        out=np.zeros_like(t)
        drift=.00044*rng.uniform(-1,1)
        for k in range(1,16):
            harmonic=k*np.sqrt(1+k*k*.000132)
            if style in ("metal","bowl"):
                harmonic=(1,1.48,2.01,2.72,3.546,4.798,6.18,7.72,9.58,11.57,13.31,15,16.6,18,20)[k-1]
            if f*harmonic>14500:break
            phase=TAU*f*harmonic*((1+drift)*t+.00013*(1-np.exp(-67*t)))
            fall=(1+(k-1)**1.27*.26)/d
            ringing=np.exp(-t*fall)
            partial=np.sin(phase+rng.uniform(-.6,.6))
            if style in ("felt","bowl"):
                partial+=.37*np.sin(phase*(1.0026-.00008*k))
                partial+=.22*np.sin(phase*.9988)
            if style=="silk":partial+=.32*np.sin(phase*1.0041+.54)
            out+=partial*ringing*(.64+.44*abs(np.sin(k*2.2)))/k**weight
        impact=colored(t,170,4600)*np.exp(-t*(133 if style!="felt" else 69))
        out+=impact*(.031 if style=="felt" else .129)
        out*=np.minimum(t/a,1)*np.exp(-np.maximum(0,t-sustain)*(5/tail))*np.minimum((t[-1]-t)/.07,1)
        self.add(when+rng.normal(0,.009),out,gain*rng.uniform(.89,1.06),pan)
    def line(self,when,note,length,style='bow',gain=1,pan=0,slide=0):
        t=times(length*self.beat+.29)
        f=tuning(note)
        vibrato=np.sin(TAU*(4.96+rng.uniform(-.34,.57))*t+rng.uniform(0,2))*np.minimum(1,t*2.25)
        drift=colored(t,.4,2.6)
        bend=slide*np.exp(-t*6.8)+vibrato*.089+drift*.026
        freq=f*np.exp(bend*(np.log(2)/12))
        phase=(TAU/SR)*np.cumsum(freq)
        out=np.zeros_like(t)
        if style=="bamboo":
            out=np.sin(phase)+.19*np.sin(phase*2+.33)+.13*np.sin(phase*3+.91)
            out+=.038*colored(t,1615,4976)
            out+=.12*np.exp(-t*27)*colored(t,1202,7281)
            contour=.096
        else:
            bow=colored(t,901,2861)*.033
            friction=colored(t,6,58)
            contour=.137 if style=="bow" else .37
            for k in range(1,18):
                if k*f>14200:break
                resonant=1+1.8*np.exp(-((k*f-820)/155)**2)+.92*np.exp(-((k*f-2150)/450)**2)
                amount=resonant/k**(1.32 if style=="bow" else 1.92)
                out+=(np.sin(phase*k+.052*friction)+.41*np.sin(phase*k*.9973+1.2)+.37*np.sin(phase*k*1.0028-.6))*amount
            out+=bow
        volume=1-.071*np.cos(t*3.8)-.03*drift
        volume*=np.minimum(1,t/min(t[-1]*.41,contour))**.83*np.minimum(1,(t[-1]-t)/.34)**1.62
        self.add(when,out*volume,gain,pan)
    def thud(self,when,loud=1,pan=0,wood=False):
        t=times(.89)
        f=(127 if wood else 49)+rng.normal(0,1.6)
        bend=.39*(1-np.exp(-45*t))
        phase=TAU*(f*t+2.9*bend)
        out=np.sin(phase)+np.sin(1.381*phase)*.45*np.exp(-10*t)
        out+=colored(t,211,2142)*np.exp(-47*t)*.39
        out+=colored(t,64,257)*.19
        self.add(when,out*env(t,.003,.087 if wood else .16),loud,pan)
    def swell(self,when,length,gain,lo,hi,pan=0):
        t=times(length*self.beat)
        wash=colored(t,lo,hi)
        self.add(when,wash*env(t,t[-1]*.86,t[-1]*4,min(.17,t[-1]*.2))**2,gain,pan)
    def save(self,title,wet=.21,decay=1.94,cutoff=13500):
        # Circular convolution keeps all voice tails intact across loop joins.
        t=times(decay)
        for i in range(2):
            taps=colored(t,180,6700)*np.exp(-6.77*t/decay)*np.clip((t-.019)*51,0,1)
            for k in [.043,.066,.072,.112]:
                taps[int(SR*(k+rng.uniform(-.004,.004)))]+=rng.uniform(-5,5)
            taps/=np.sqrt(np.sum(taps**2))
            send=self.bus[i]*.72+self.bus[1-i]*.28
            verb=np.fft.irfft(np.fft.rfft(taps,self.n)*np.fft.rfft(send),self.n)
            self.bus[i]+=verb*wet
        out=np.array([limited(np.r_[x[-8192:],x],31,cutoff)[8192:] for x in self.bus])
        rms=np.std(out)
        out=.84*np.tanh(out/rms*.184)
        out*=.122/np.std(out)
        out=np.clip(out,-.915,.915)
        print(title,'seconds',round(self.n/SR,3),'peak',round(20*np.log10(np.max(np.abs(out))),2),'dB',flush=True)
        subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y',
                        '-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:0',
                        '-codec:a','libmp3lame','-b:a','112k',str(OUT/(title+'.mp3'))],
                        input=out.T.astype('<f4').tobytes(),check=True)


def roomScore():
    s=Song(64,8)
    motif=[(0,69,1.3),(1.43,72,.45),(2,67,2.6),(5.5,62,1.85),(8,57,2.8),
           (11.5,64,1),(12.9,65,.38),(13.5,64,1.66),(19.5,69,1.2),
           (21.04,72,.48),(21.56,67,2.22),(26.5,62,2.7)]
    for i,(start,n,length) in enumerate(motif):
        s.note(start,n,length,"felt",.275 if i>6 else .37,.18)
        if i in (2,8,10):
            s.note(start-.03,n+12,length,"bowl",.073,-.32)
    for k,bass in enumerate([38,34,41,33]):
        s.line(k*8,bass,8.7,"pad",.131,-.48)
        s.line(k*8+1,bass+19,6.91,"pad",.041,.67)
        s.swell(8*k+2,5.97,.067,103,310,-.45 if k%2==0 else .49)
        s.note(8*k+7.92,50,2,"bowl",.121,-.2)
        if k%2:
            s.line(k*8+5,58,2.91,"bow",.037,.19,-.92)
    s.save("roomScore",.66,4.3,6010)

def walkScore():
    s=Song(77,8)
    for i,(root,third) in enumerate([(50,53),(46,50),(48,52),(45,49)]):
        s.line(i*8,root-12,8.06,"pad",.182,.23)
        s.line(i*8+.42,root+7,7.68,"pad",.063,-.42)
        for j,interval in enumerate([0,7,third+12-root,19,14,12,7]):
            s.note(i*8+j*.76,root+interval,.79,"felt",.26-.019*j,-.41)
        s.swell(i*8,6.2,.092,312,740,.54)
    for t,n in [(2,81),(3.47,84),(4.04,79),(7.54,74),(14,72),(14.52,74),(22,72),(25.5,74),(27,73)]:
        s.note(t,n,2.2,"bowl",.1,.63)
    s.save("walkScore",.57,3.9,6600)

def umbrellaScore():
    s=Song(72,12)
    melody=[
        (0,69,1.3),(1.48,72,.43),(2,67,2.2),(4.55,62,2.51),(7.5,65,.4),
        (8,67,1.4),(9.5,69,.5),(10,72,2),(12,74,1.26),(13.52,72,.47),(14,69,1.9),
        (16,69,1.44),(17.5,72,.46),(18,67,2.4),(21,65,.98),(22,64,1.86),
        (24,62,1.41),(25.5,64,.43),(26,65,1.85),(28,67,2.4),
        (32,69,1.38),(33.5,72,.47),(34,74,2.52),(38,72,1.65),(40,69,3),(44,62,3)]
    for i,(m,n,length) in enumerate(melody):
        s.note(m,n,length,"felt",.54,.09)
        if m>=8 and m<34:s.line(m+.13,n-12,length*.82,"bow",.102,.39,-.324)
        if i in (0,2,8,15,20,24):s.note(m+.062,n+12,.42,"silk",.053,-.32)
    for i,(root,triad) in enumerate([
        (38,[57,64,65]),(34,[53,60,62]),(41,[60,65,69]),(36,[55,60,64]),
        (38,[57,64,65]),(33,[52,57,60]),(34,[53,60,62]),(36,[55,60,64]),
        (41,[60,65,69]),(36,[55,60,64]),(34,[53,60,62]),(38,[57,64,65])]):
        s.note(4*i,root,3.56,"felt",.37,-.25)
        for k,n in enumerate(triad):
            s.note(4*i+k*.48+.57,n,1.92,"felt",.181-.017*k,-.23)
            s.line(4*i+.3*k,n-12,4.22,"pad",.064,-.69 if k%2 else .54)
    s.save("umbrellaScore",.37,2.6,10500)

def feastScore():
    s=Song(112,12)
    motif=[(0,74,.87),(1,76,.36),(1.5,79,.39),(2,81,.92),(3,79,.91),
         (4,76,.38),(4.5,74,.32),(5,72,.91),(6,69,1.66),
         (8,72,.83),(9,74,.43),(9.5,76,.47),(10,79,1.43),(11.5,76,.37),
         (12,74,.83),(13,72,.62),(14,74,1.6)]
    for repeat in range(3):
        for i,(when,note,span) in enumerate(motif):
            t=when+16*repeat
            if repeat==1:note=[79,81,84,86,84,81,79,76,74,72,74,76,79,81,79,76,74][i]
            s.note(t,note,span,"silk",.36,-.25)
            s.note(t+.012,note-12,span,"silk",.29,-.31)
            if repeat!=2:s.line(t+.052,note,span*.81,"bamboo",.239,.24,-1.28 if span>.8 else .43)
            if repeat==2 or i%4==1:s.note(t+.024,note+12,span,"bowl",.09,.21)
    for bar,root in enumerate([50,48,45,50,43,45,48,50,50,45,48,50]):
        t=bar*4
        for i,n in enumerate([0,7,12,19,7,12]):
            s.note(t+[0,.5,1,1.5,2,3][i],root+n,.8,"pizz",.32,-.17)
        s.thud(t,.43);s.thud(t+2.51,.25)
        for i in [1,3]:
            s.thud(t+i,.18,.45,True)
            s.note(t+i+.04,99,.085,"wire",.13,.46)
        if bar%4==0:
            s.note(t,62,1,"bowl",.19,-.37)
            s.swell(t,1,.06,4500,9721,.37)
    s.save("feastScore",.21,1.6,9000)

def pursuitScore():
    s=Song(138,16)
    for i,n in enumerate([38,38,34,33,38,41,39,33,38,38,34,33,38,32,39,33]):
        start=4*i
        s.line(start,n-1 if i%4==3 else n-12,4.12,"pad",.317,.12)
        for j,k in enumerate([0,12,0,7,0,12,0,1 if i%4==3 else 7]):
            at=start+.5*j
            glint=j in (0,3,6)
            s.note(at,n+k,.32,"wire",.69 if glint else .34,-.25)
            s.note(at+.041,n+k+12,.24,"pizz",.37 if glint else .21,.43)
            if glint:
                s.thud(at,1.36 if j==0 else .85)
            else:s.thud(at,.38,-.54,True)
            if i>=4 or i%2==1:
                s.note(at+.23,96-(j%2)*7,.042,"metal",.051 if j==3 else .027,.69 if j%2==0 else -.7)
                s.swell(at-.24,.257,.13 if glint else .05,2630,6740,.46)
        if i%2==0:
            s.line(start+.5,69,5.1,"bow",.16,-.56,-3.4)
            s.line(start+.34,68,4.6,"bow",.135,.48,-2.3)
            s.swell(start+4,3.98,.22,140,1170,.23)
        if i%4==3:
            for j,k in enumerate([69,72,67,61]):
                s.note(start+j,k,.6,"bowl",.41,.07)
                s.note(start+j+.09,k+.21,.63,"silk",.23,-.29)
            s.line(start,57,3.94,"bow",.269,.62,3.7)
            s.thud(start+3.74,.61)
        if i>=8:
            for j,k in enumerate([74,73,74,69]):
                s.line(start+j,k,.48,"bow",.23 if j%2 else .16,.28,-.49)
    s.save("pursuitScore",.265,1.67,12900)


def wetBed():
    s=Song(60,6)
    t=times(24)
    for channel in [-1,1]:
        for lo,hi,loud in [(44,227,.045),(421,620,.047),(901,2519,.132),(3218,7724,.104),(9384,12830,.028)]:
            s.add(0,colored(t,lo,hi)*(1-.13*np.sin(t*np.pi/12*3)),loud,channel)
    for i in range(630):
        x=rng.uniform(-.92,.92)
        d=rng.uniform(.038,.25)
        u=times(d)
        base=rng.uniform(1330,3360)
        drop=colored(u,base*.5,base*1.22)
        drop+=.28*np.sin(TAU*base*u*(1-.419*np.exp(-u/.003)))
        s.add(rng.uniform(0,24),drop*env(u,.0016,d*.16,d*.2),rng.uniform(.046,.33),x)
    for i in (4,16):
        s.swell(i,5,.124,28,86,-.2)
    s.save("wetBed",.29,1.95)

def voicesBed():
    # Only the same fictional relatives already in the room recording,
    # heard out of focus over porcelain and the crowd at neighbouring tables.
    s=Song(60,6)
    for i,key in enumerate(['uncle','aunt','second','dad','cousin','toast','seat','hurry']):
        data=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',str(ROOT/'dialogue'/(key+'.mp3')),
            '-ac','1','-ar',str(SR),'-f','f32le','pipe:1'],capture_output=True,check=True).stdout
        x=np.frombuffer(data,dtype='<f4')
        pan=rng.uniform(-1,1)
        for j in range(17):
            start=rng.integers(0,len(x)//2)
            buf=x[start:start+int(rng.uniform(.37,1.43)*SR)]
            buf=sig.resample(buf,int(len(buf)*rng.uniform(.84,1.21)))
            s.add(j*1.55+rng.uniform(.0,1.22),buf*env(np.arange(len(buf))/SR,.037,2.83,.08),rng.uniform(.39,.91),pan)
    for i in range(66):
        at=rng.uniform(0,24)
        n=rng.choice([85,93,98,100,102])
        x=rng.uniform(-1,1)
        s.note(at,n,.13,'metal',rng.uniform(.071,.21),x)
        if i%2==1:s.note(at+.124,n-.025,.12,'metal',.169,x)
    s.save("voicesBed",.68,1.34,3180)

if __name__=='__main__':
    requested=sys.argv[1:]
    for i,render in enumerate([roomScore,feastScore,walkScore,pursuitScore,umbrellaScore,wetBed,voicesBed]):
        rng=np.random.default_rng(202019+i)
        if not requested or render.__name__ in requested: render()

