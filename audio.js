import { VOICES, clamp } from './data.js';

// An original, adaptive minor-key score and layered effects. No remote audio service.
export class Soundscape {
  constructor(settings,onLine){this.settings=settings;this.onLine=onLine;this.ctx=null;this.beat=0;this.nextBeat=0;this.queue=[];this.current=null;this.voiceCache=new Map();this.mode='menu';this.intensity=0;this.paused=false;}
  async unlock(){
    if(!this.ctx){
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      this.ctx=new AC();const c=this.ctx;
      this.master=c.createGain();this.master.connect(c.destination);
      this.music=c.createGain();this.sfx=c.createGain();this.voice=c.createGain();
      this.music.connect(this.master);this.sfx.connect(this.master);this.voice.connect(this.master);
      const compressor=c.createDynamicsCompressor();compressor.threshold.value=-22;compressor.ratio.value=5;
      this.master.disconnect();this.master.connect(compressor);compressor.connect(c.destination);
      this.noise=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const a=this.noise.getChannelData(0);let brown=0;
      for(let i=0;i<a.length;i++){brown=(brown+(Math.random()*2-1)*.03)/1.02;a[i]=brown*3;}
      this.reverb=c.createConvolver();const impulse=c.createBuffer(2,c.sampleRate*2.5,c.sampleRate);
      for(let ch=0;ch<2;ch++){const d=impulse.getChannelData(ch);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)*.3;}
      this.reverb.buffer=impulse;const wet=c.createGain();wet.gain.value=.24;this.reverb.connect(wet).connect(this.music);
      this.engine=c.createOscillator();this.engine.type='sawtooth';this.engine.frequency.value=34;
      this.engineGain=c.createGain();this.engineGain.gain.value=0;const ef=c.createBiquadFilter();ef.type='lowpass';ef.frequency.value=150;
      this.engine.connect(ef).connect(this.engineGain).connect(this.sfx);this.engine.start();
      this.wind=c.createBufferSource();this.wind.buffer=this.noise;this.wind.loop=true;
      this.windFilter=c.createBiquadFilter();this.windFilter.type='lowpass';this.windFilter.frequency.value=650;
      this.windGain=c.createGain();this.windGain.gain.value=.05;this.wind.connect(this.windFilter).connect(this.windGain).connect(this.sfx);this.wind.start();
      this.nextBeat=c.currentTime+.1;this.apply();
    }
    if(this.ctx.state==='suspended')await this.ctx.resume().catch(()=>{});
  }
  apply(){if(!this.ctx)return;const t=this.ctx.currentTime,s=this.settings;this.master.gain.setTargetAtTime(s.master,t,.08);this.music.gain.setTargetAtTime(s.music*.46*(this.current?.6:1),t,.2);this.sfx.gain.setTargetAtTime(s.sfx,t,.1);this.voice.gain.setTargetAtTime(s.voice,t,.08);}
  tone(freq,duration,type,volume,bus=this.sfx,when=0,endFreq=null,pan=0){
    if(!this.ctx)return;const c=this.ctx,t=when||c.currentTime;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(endFreq)o.frequency.exponentialRampToValueAtTime(endFreq,t+duration);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g);if(pan){const p=c.createStereoPanner();p.pan.value=clamp(pan,-1,1);g.connect(p).connect(bus);}else g.connect(bus);
    if(bus===this.music)g.connect(this.reverb);o.start(t);o.stop(t+duration+.04);o.onended=()=>{o.disconnect();g.disconnect();};
  }
  hiss(duration,volume,freq=700,pan=0,when=0){if(!this.ctx)return;const c=this.ctx,t=when||c.currentTime,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner();s.buffer=this.noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=.6;p.pan.value=clamp(pan,-1,1);g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);s.connect(f).connect(g).connect(p).connect(this.sfx);s.start(t,Math.random()*.4);s.stop(t+duration);s.onended=()=>{s.disconnect();f.disconnect();g.disconnect();p.disconnect();};}
  fire(heavy=false,pan=0){this.tone(heavy?110:155,heavy?.55:.32,'triangle',heavy?.6:.36,this.sfx,0,28,pan);this.hiss(heavy?.65:.34,heavy?.7:.5,1200,pan);this.tone(1400,.07,'square',.025,this.sfx,0,170,pan);}
  machine(pan=0){this.hiss(.1,.28,2100,pan);this.tone(180,.07,'triangle',.1,this.sfx,0,65,pan);}
  explosion(scale=1,pan=0){this.hiss(.95,.55*scale,380,pan);this.tone(70,.85,'sine',.5*scale,this.sfx,0,22,pan);this.tone(180,.23,'sawtooth',.08*scale,this.sfx,0,40,pan);}
  roar(kind='desert',pan=0){const f=kind==='ice'?95:kind==='city'?44:59;this.tone(f,1.8,'sawtooth',.13,this.sfx,0,f*.45,pan);this.tone(f*1.52,1.5,'triangle',.2,this.sfx,0,f*.7,pan);this.hiss(1.5,.42,kind==='city'?420:900,pan);}
  ping(){this.tone(740,.4,'sine',.1);if(this.ctx)this.tone(1110,.55,'sine',.06,this.sfx,this.ctx.currentTime+.13);}
  alarm(){this.tone(330,.25,'triangle',.07);if(this.ctx)this.tone(280,.3,'triangle',.06,this.sfx,this.ctx.currentTime+.27);}
  ability(){this.tone(80,.9,'sine',.23,this.sfx,0,1100);this.hiss(.7,.22,2200);}
  async prefetchVoices(){if(!this.ctx)return;await Promise.all(Object.keys(VOICES).map(id=>this.loadVoice(id)));}
  async loadVoice(id){if(this.voiceCache.has(id))return this.voiceCache.get(id);const promise=fetch(`assets/voice/${id}.wav`).then(r=>{if(!r.ok)throw Error('voice');return r.arrayBuffer();}).then(a=>this.ctx.decodeAudioData(a)).catch(()=>null);this.voiceCache.set(id,promise);return promise;}
  say(id,priority=false){if(!VOICES[id])return;if(priority){this.stopVoice();this.queue=[];}if(this.current?.id===id||this.queue.includes(id))return;this.queue.push(id);}
  stopVoice(){if(this.current?.source){try{this.current.source.stop();}catch{}}this.current=null;this.onLine(null);this.apply();}
  clear(){this.queue=[];this.stopVoice();}
  pause(p){this.paused=p;if(this.ctx){if(p)this.ctx.suspend().catch(()=>{});else this.ctx.resume().catch(()=>{});}}
  update(dt,danger=0,speed=0,kind='desert'){
    if(!this.ctx||this.paused)return;const c=this.ctx,t=c.currentTime;
    this.intensity+=(danger-this.intensity)*Math.min(1,dt*2);
    this.engine.frequency.setTargetAtTime(32+Math.abs(speed)*2.8,t,.15);this.engineGain.gain.setTargetAtTime(this.mode==='game'?.017+Math.abs(speed)*.002:0,t,.1);
    this.windGain.gain.setTargetAtTime(this.mode==='game'?(kind==='ice'?.14:.075):.012,t,.7);this.windFilter.frequency.setTargetAtTime(kind==='ice'?1500:kind==='city'?280:620,t,.5);
    if(t>this.nextBeat+.5)this.nextBeat=t+.04;
    if(t+.12>=this.nextBeat){
      const b=this.beat++,at=this.nextBeat;this.nextBeat+=this.intensity>.4?.28:.48;
      const root=kind==='ice'?55:kind==='city'?49:65.406;const chords=[0,5,3,7],semi=chords[Math.floor(b/16)%4];const base=root*2**(semi/12);
      if(b%8===0)for(const n of [0,7,12,15])this.tone(base*2**(n/12),4.5,'sine',.042,this.music,at);
      const melody=[12,19,22,19,15,19,24,22];if(b%2===0)this.tone(base*2**(melody[Math.floor(b/2)%8]/12),1.6,'triangle',.022+this.intensity*.015,this.music,at);
      if(this.intensity>.22){this.tone(base*(b%4===0?.5:1),.22,'triangle',.10*this.intensity,this.music,at);if(b%4===0)this.tone(95,.25,'sine',.21*this.intensity,this.music,at,30);if(b%4===2)this.tone(190,.09,'triangle',.04,this.music,at,70);}
    }
    if(!this.current&&this.queue.length){const id=this.queue.shift(),line=VOICES[id];this.current={id,left:Math.max(4,line[1].length*.22),loading:true};this.onLine(line);this.apply();const ref=this.current;
      this.loadVoice(id).then(buffer=>{if(this.current!==ref)return;ref.loading=false;if(buffer){const s=c.createBufferSource();s.buffer=buffer;s.connect(this.voice);ref.source=s;ref.left=buffer.duration+.45;s.start();}});
    }
    if(this.current){this.current.left-=dt;if(this.current.left<=0){this.stopVoice();}}
  }
}
