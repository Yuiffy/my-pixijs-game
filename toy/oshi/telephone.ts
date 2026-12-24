import type { Game, Role } from './game';
import type { StreetAudio } from './audio';

declare const assets: Record<string, string>;
const substitutes: Partial<Record<Role, string>> = { otter: 'shiori', manqu: 'hazel' };
function voice(role: Role) {
  return role.startsWith('sui-') ? 'sui' : substitutes[role] || role;
}

// Pre-rendered local VoxCPM2 dialogue. Use a separate gain because the
// receiver pauses the street mixer, even when the contact cannot leave home.
export class Receiver {
  private token = 0;
  private clips = new Map<string, AudioBuffer>();
  private playing: AudioBufferSourceNode[] = [];
  private caller?: ActorRef;
  stop() {
    this.token++;
    this.playing.forEach((node) => node.stop());
    this.playing = [];
  }
  private async load(key: string, c: AudioContext) {
    const prev = this.clips.get(key);
    if (prev) return prev;
    const binary = atob(assets[`phone/${key}`]);
    const bytes = Uint8Array.from(binary, (s) => s.charCodeAt(0));
    const buffer = await c.decodeAudioData(bytes.buffer);
    this.clips.set(key, buffer);
    return buffer;
  }
  async talk(audio: StreetAudio, g: Game, role: Role | 'all', declined: boolean, local: boolean) {
    this.stop();
    const current = this.token;
    if (!g.save.volume) return;
    audio.start();
    const c = audio.ctx;
    if (!c) return;
    const key =
      role === 'all' ? `${['sui', 'shiori', 'nana'][g.seed % 3]}-van` : voice(role) + (local ? '-here' : declined ? '-stay' : '-bike');
    const ask = this.caller !== g.player;
    try {
      const [answer, request] = await Promise.all([this.load(key, c), ask ? this.load('sos', c) : null]);
      if (current !== this.token) return;
      const line = c.createGain();
      line.gain.value = g.save.volume * 0.94;
      line.connect(c.destination);
      const play = (clip: AudioBuffer, start: number) => {
        const src = c.createBufferSource();
        src.buffer = clip;
        src.connect(line);
        src.start(start);
        this.playing.push(src);
      };
      const now = c.currentTime;
      if (request) play(request, now);
      play(answer, now + (request ? request.duration + 0.17 : 0.04));
      this.caller = g.player;
    } catch {
      // Subtitles and dispatch stay available on browsers without MP3 decoding.
    }
  }
}
type ActorRef = Game['player'];
